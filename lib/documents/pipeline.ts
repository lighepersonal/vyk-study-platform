import { prisma } from '@/lib/db';
import { chunkText } from './text-extractor';
import { generateLessonFromText } from '@/lib/ai/lesson-generator';
import { generateQuizFromText } from '@/lib/ai/quiz-generator';
import { generateFlashcardsFromText } from '@/lib/ai/flashcard-generator';

import { generateHomeworkFromText } from '@/lib/ai/homework-generator';

export async function processDocumentPipeline(documentId: string, extractedText: string) {
  console.log(`[DOCUMENT] Upload received & pipeline started for ID: ${documentId}`);
  console.log(`[DOCUMENT] Extracted ${extractedText.length} characters`);

  try {
    // 1. Update Document status to PROCESSING
    const document = await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'PROCESSING',
        extractedText,
        errorMessage: null,
      },
    });

    console.log(`[DOCUMENT] Authenticated user: ${document.userId}`);
    console.log(`[DOCUMENT] Creating database chunks`);

    // 2. Create or update AIJob log
    let aiJob = await prisma.aIJob.findFirst({
      where: { documentId, jobType: 'DOCUMENT_PROCESSING' },
    });

    if (!aiJob) {
      aiJob = await prisma.aIJob.create({
        data: {
          userId: document.userId,
          documentId,
          jobType: 'DOCUMENT_PROCESSING',
          status: 'PROCESSING',
          progress: 20,
        },
      });
    }

    // 3. Chunk text and save DocumentChunks
    const chunks = chunkText(extractedText);
    await prisma.documentChunk.deleteMany({ where: { documentId } });

    await prisma.documentChunk.createMany({
      data: chunks.map((content, idx) => ({
        documentId,
        chunkIndex: idx,
        content,
        tokenCount: Math.ceil(content.length / 4),
      })),
    });
    console.log(`[DOCUMENT] Created ${chunks.length} DocumentChunks for document ID ${documentId}`);

    await prisma.aIJob.update({
      where: { id: aiJob.id },
      data: { progress: 40 },
    });

    // 4. Generate Lessons (Multi-part for comprehensive documents)
    console.log(`[AI] Generating lessons from material (${extractedText.length} chars)...`);
    let primaryLessonId: string | undefined;

    const lessonPlans =
      extractedText.length >= 5000
        ? [
            {
              title: `${document.name} — Part 1: Core Fundamentals`,
              text: extractedText.slice(0, Math.floor(extractedText.length * 0.55)),
            },
            {
              title: `${document.name} — Part 2: Applications & Deep Dive`,
              text: extractedText.slice(Math.floor(extractedText.length * 0.45)),
            },
          ]
        : extractedText.length >= 2500
        ? [
            {
              title: `${document.name} — Part 1: Foundations & Principles`,
              text: extractedText.slice(0, Math.floor(extractedText.length * 0.65)),
            },
            {
              title: `${document.name} — Part 2: Practical Analysis & Key Takeaways`,
              text: extractedText.slice(Math.floor(extractedText.length * 0.35)),
            },
          ]
        : [
            {
              title: `${document.name} — Comprehensive Study Guide`,
              text: extractedText,
            },
          ];

    for (const plan of lessonPlans) {
      try {
        const generatedLesson = await generateLessonFromText(plan.text, plan.title);

        const lesson = await prisma.lesson.create({
          data: {
            userId: document.userId,
            documentId: document.id,
            folderId: document.folderId,
            title: generatedLesson.title || plan.title,
            description: generatedLesson.description,
            summary: generatedLesson.summary,
            objectives: generatedLesson.objectives,
            estimatedMinutes: generatedLesson.estimatedMinutes || 12,
            sections: {
              create: generatedLesson.sections.map((sec) => ({
                order: sec.order,
                title: sec.title,
                content: sec.content,
                concept: sec.concept,
                example: sec.example,
                keyTerms: sec.keyTerms,
              })),
            },
            knowledgeChecks: {
              create: generatedLesson.knowledgeChecks.map((kc) => ({
                question: kc.question,
                options: kc.options,
                answer: kc.answer,
                explanation: kc.explanation,
              })),
            },
          },
        });

        if (!primaryLessonId) primaryLessonId = lesson.id;
        console.log(`[DOCUMENT] Lesson generated: ${lesson.title}`);
      } catch (lessonErr: any) {
        console.warn(`[AI] Lesson generation error for "${plan.title}":`, lessonErr.message || lessonErr);
      }
    }

    // 5. Generate High-Volume Quiz (12-15 questions)
    console.log(`[AI] Generating comprehensive quiz (12-15 questions)...`);
    const quizQuestionCount = extractedText.length > 3000 ? 15 : 12;
    try {
      const generatedQuiz = await generateQuizFromText(
        extractedText,
        'Medium',
        quizQuestionCount,
        `${document.name} Assessment Quiz`
      );

      await prisma.quiz.create({
        data: {
          userId: document.userId,
          documentId: document.id,
          lessonId: primaryLessonId || null,
          folderId: document.folderId,
          title: generatedQuiz.title || `${document.name} Practice Quiz`,
          description: generatedQuiz.description,
          difficulty: generatedQuiz.difficulty || 'Medium',
          questions: {
            create: generatedQuiz.questions.map((q) => ({
              order: q.order,
              question: q.question,
              questionType: q.questionType,
              options: q.options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
            })),
          },
        },
      });
      console.log(`[DOCUMENT] Quiz generated with ${generatedQuiz.questions.length} questions`);
    } catch (quizErr: any) {
      console.warn(`[AI] Quiz generation error:`, quizErr.message || quizErr);
    }

    // 6. Generate High-Volume Flashcards (20-25 cards)
    console.log(`[AI] Generating active recall flashcard deck (20-25 cards)...`);
    const flashcardCount = extractedText.length > 3000 ? 25 : 20;
    try {
      const generatedFc = await generateFlashcardsFromText(extractedText, flashcardCount, document.name);
      await prisma.flashcard.createMany({
        data: generatedFc.flashcards.map((fc) => ({
          userId: document.userId,
          documentId: document.id,
          lessonId: primaryLessonId || null,
          folderId: document.folderId,
          front: fc.front,
          back: fc.back,
          topic: fc.topic || document.name,
          status: 'NEW',
        })),
      });
      console.log(`[DOCUMENT] Flashcards generated (${generatedFc.flashcards.length} cards)`);
    } catch (fcErr: any) {
      console.warn(`[AI] Flashcards generation error:`, fcErr.message || fcErr);
    }

    // 7. Generate Homework Assignment & Problem Sets
    console.log(`[AI] Generating homework problem sets...`);
    try {
      const generatedHw = await generateHomeworkFromText(
        extractedText,
        'General',
        'Medium',
        5,
        `${document.name} Problem Set`
      );

      await prisma.homework.create({
        data: {
          userId: document.userId,
          documentId: document.id,
          lessonId: primaryLessonId || null,
          folderId: document.folderId,
          title: generatedHw.title || `${document.name} Homework Problems`,
          subject: generatedHw.subject || 'General',
          difficulty: generatedHw.difficulty || 'Medium',
          questions: {
            create: generatedHw.questions.map((q) => ({
              order: q.order,
              question: q.question,
              questionType: q.questionType === 'MULTIPLE_CHOICE' ? 'MULTIPLE_CHOICE' : 'SHORT_ANSWER',
              hint: q.hint,
              answer: q.answer,
              solutionSteps: q.solutionSteps || [],
            })),
          },
        },
      });
      console.log(`[DOCUMENT] Homework problem set generated`);
    } catch (hwErr: any) {
      console.warn(`[AI] Homework generation error:`, hwErr.message || hwErr);
    }

    // 8. Update Document status to READY
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'READY' },
    });

    await prisma.aIJob.update({
      where: { id: aiJob.id },
      data: {
        status: 'COMPLETED',
        progress: 100,
      },
    });

    console.log(`[DOCUMENT] Processing complete for document ID: ${documentId}`);
    return true;
  } catch (err: any) {
    const errorMsg = err.message || 'Processing failed';
    console.error(`[DOCUMENT] Pipeline failed for ID ${documentId}:`, errorMsg);
    await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'FAILED',
        errorMessage: errorMsg,
      },
    });
    return false;
  }
}
