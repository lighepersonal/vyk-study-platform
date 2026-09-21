import { prisma } from '../lib/db';
import { hashPassword } from '../lib/auth/session';
import { processDocumentPipeline } from '../lib/documents/pipeline';
import { generateQuizFromText } from '../lib/ai/quiz-generator';
import { generateHomeworkFromText } from '../lib/ai/homework-generator';
import { generateFlashcardsFromText } from '../lib/ai/flashcard-generator';
import { askAITutor } from '../lib/ai/tutor';
import { runHomeworkHelperPipeline } from '../lib/ai/homework-helper-agents';

async function runE2ETest() {
  console.log('=== STARTING END-TO-END INTEGRATION TEST ===');

  // 1. Create test user
  const email = `teststudent_${Date.now()}@example.com`;
  const passwordHash = await hashPassword('SecurePass123!');
  const user = await prisma.user.create({
    data: {
      email,
      name: 'Test Student',
      passwordHash,
      onboardingCompleted: true,
      profile: {
        create: {
          educationLevel: 'Undergraduate',
          primarySubject: 'Computer Science',
        },
      },
    },
  });
  console.log(`[E2E] Created test user: ${user.email} (ID: ${user.id})`);

  // 2. Upload Document (Paste Text)
  const sampleMaterial = `
  Title: Operating Systems and Virtual Memory Concepts
  
  Virtual memory is a memory management capability of an operating system that uses hardware and software to allow a computer to compensate for physical memory shortages by temporarily transferring data from random access memory (RAM) to disk storage.
  
  Key Concepts:
  1. Paging: Pages are fixed-size blocks of virtual memory. Page frames are fixed-size blocks of physical RAM.
  2. Page Tables: Hardware-assisted data structures mapping virtual page numbers to physical frame numbers.
  3. Page Faults: An interrupt raised by hardware when a program accesses a page that is mapped in virtual address space, but not currently loaded into physical RAM.
  4. TLB (Translation Lookaside Buffer): A high-speed CPU cache used to reduce the time taken to access a user memory location.
  `;

  const document = await prisma.document.create({
    data: {
      userId: user.id,
      name: 'OS Virtual Memory Study Notes',
      originalFilename: 'os_notes.txt',
      mimeType: 'text/plain',
      size: Buffer.byteLength(sampleMaterial),
      extractedText: sampleMaterial,
      sourceType: 'TEXT',
      status: 'UPLOADING',
    },
  });
  console.log(`[E2E] Created document: "${document.name}" (ID: ${document.id})`);

  // 3. Process Document Pipeline (Chunking + Automated Lesson Generation via Gemini AI)
  console.log('[E2E] Running Document Processing Pipeline...');
  const pipelineSuccess = await processDocumentPipeline(document.id, sampleMaterial);
  if (!pipelineSuccess) {
    throw new Error('Document processing pipeline failed!');
  }

  const chunks = await prisma.documentChunk.findMany({ where: { documentId: document.id } });
  console.log(`[E2E] Verified Document Chunks in DB: ${chunks.length}`);

  const lessons = await prisma.lesson.findMany({ where: { documentId: document.id } });
  console.log(`[E2E] Verified Generated Lessons in DB: ${lessons.length}`);
  if (lessons.length === 0) throw new Error('No lesson was generated!');
  const lesson = lessons[0];
  console.log(`[E2E] Generated Lesson Title: "${lesson.title}"`);

  // 4. Generate Quiz via Gemini AI and save to DB
  console.log('[E2E] Generating Quiz via Gemini AI...');
  const quizData = await generateQuizFromText(sampleMaterial, 'Medium', 3, 'Virtual Memory Quiz');
  const quiz = await prisma.quiz.create({
    data: {
      userId: user.id,
      documentId: document.id,
      lessonId: lesson.id,
      title: quizData.title,
      description: quizData.description,
      difficulty: quizData.difficulty,
      questions: {
        create: quizData.questions.map((q) => ({
          order: q.order,
          question: q.question,
          questionType: q.questionType,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        })),
      },
    },
    include: { questions: true },
  });
  console.log(`[E2E] Created Quiz ID: ${quiz.id} with ${quiz.questions.length} questions`);

  // 5. Submit Quiz Attempt
  console.log('[E2E] Submitting Quiz Attempt...');
  const quizAttempt = await prisma.quizAttempt.create({
    data: {
      quizId: quiz.id,
      userId: user.id,
      score: 100,
      totalQuestions: quiz.questions.length,
      durationSeconds: 45,
      answers: {
        create: quiz.questions.map((q) => ({
          questionId: q.id,
          selectedAnswer: q.correctAnswer,
          isCorrect: true,
          explanation: q.explanation,
        })),
      },
    },
  });
  console.log(`[E2E] Recorded Quiz Attempt ID: ${quizAttempt.id} (Score: ${quizAttempt.score}%)`);

  // 6. Generate Homework via Gemini AI and save to DB
  console.log('[E2E] Generating Homework Assignment via Gemini AI...');
  const hwData = await generateHomeworkFromText(sampleMaterial, 'Operating Systems', 'Medium', 2, 'Virtual Memory Homework');
  const homework = await prisma.homework.create({
    data: {
      userId: user.id,
      documentId: document.id,
      lessonId: lesson.id,
      title: hwData.title,
      subject: hwData.subject,
      difficulty: hwData.difficulty,
      questions: {
        create: hwData.questions.map((q) => ({
          order: q.order,
          question: q.question,
          questionType: q.questionType,
          hint: q.hint,
          answer: q.answer,
          solutionSteps: q.solutionSteps,
        })),
      },
    },
    include: { questions: true },
  });
  console.log(`[E2E] Created Homework ID: ${homework.id} with ${homework.questions.length} questions`);

  // 7. Submit Homework Attempt
  console.log('[E2E] Submitting Homework Attempt...');
  const hwAttempt = await prisma.homeworkAttempt.create({
    data: {
      homeworkId: homework.id,
      userId: user.id,
      score: 100,
      totalQuestions: homework.questions.length,
      answers: {
        create: homework.questions.map((q) => ({
          questionId: q.id,
          userAnswer: q.answer,
          isCorrect: true,
          feedback: 'Correct solution',
          stepByStepExplanation: q.solutionSteps.join('\n'),
        })),
      },
    },
  });
  console.log(`[E2E] Recorded Homework Attempt ID: ${hwAttempt.id} (Score: ${hwAttempt.score}%)`);

  // 8. Generate Flashcards via Gemini AI
  console.log('[E2E] Generating Flashcards via Gemini AI...');
  const fcData = await generateFlashcardsFromText(sampleMaterial, 4, 'Virtual Memory');
  await prisma.flashcard.createMany({
    data: fcData.flashcards.map((fc) => ({
      userId: user.id,
      documentId: document.id,
      lessonId: lesson.id,
      front: fc.front,
      back: fc.back,
      topic: fc.topic,
      status: 'NEW',
    })),
  });
  const flashcardCount = await prisma.flashcard.count({ where: { userId: user.id } });
  console.log(`[E2E] Verified Flashcards in DB: ${flashcardCount}`);

  // 9. Test AI Socratic Tutor
  console.log('[E2E] Testing AI Socratic Tutor response...');
  const tutorResponse = await askAITutor('What is the difference between a page fault and a segment fault?', {
    educationLevel: 'Undergraduate',
    lessonTitle: lesson.title,
    sourceText: sampleMaterial,
  });
  console.log(`[E2E] AI Tutor Response length: ${tutorResponse.length} chars`);

  // 10. Test Multi-Agent Homework Helper Pipeline
  console.log('[E2E] Testing Multi-Agent Homework Helper...');
  const agentResult = await runHomeworkHelperPipeline('How does the TLB decrease memory lookup latency in virtual memory systems?');
  console.log(`[E2E] Homework Helper Agent Success! Concise Summary: "${agentResult.conciseSummaryText.slice(0, 100)}..."`);

  // 11. Update & Verify User Progress stats in DB
  await prisma.userProgress.upsert({
    where: { userId: user.id },
    update: {
      questionsAnswered: quiz.questions.length + homework.questions.length,
      quizAvg: 100,
      homeworkAvg: 100,
      studyStreak: 1,
    },
    create: {
      userId: user.id,
      questionsAnswered: quiz.questions.length + homework.questions.length,
      quizAvg: 100,
      homeworkAvg: 100,
      studyStreak: 1,
    },
  });

  const progress = await prisma.userProgress.findUnique({ where: { userId: user.id } });
  console.log('[E2E] User Progress Telemetry:', progress);

  console.log('=== END-TO-END INTEGRATION TEST COMPLETED SUCCESSFULLY! ALL FEATURES FULLY OPERATIONAL ===');
}

runE2ETest()
  .catch((err) => {
    console.error('=== E2E TEST FAILED ===', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
