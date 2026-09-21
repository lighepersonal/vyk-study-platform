import { describe, it, expect } from 'vitest';
import { prisma } from '../lib/db';
import { processDocumentPipeline } from '../lib/documents/pipeline';

const userPdfText = `1. Jasmine wants to play on the varsity basketball team. The coach has told her that she needs to score more points each game.
Purpose: She wants to make the varsity basketball team.
Hypothesis: If (action): If Jasmine scores more points each game, then she will be more likely to make the varsity basketball team.
Then (purpose): More likely to make the varsity basketball team.
Because (explanation): Scoring more points shows that she is improving and helping her team which makes her a better candidate for varsity.

2. Amaan wants to have a party. His parents told him that he’s not going to have a party as long as he lives in their house.
Purpose: Aaman wants to have a party
Hypothesis: If (action): If Amaan moves out of his parents house he can have a party.
Then (purpose): He would be able to have a party.
Because (explanation): His parents said he cannot have a party while he lives in the house so moving out fixes that.

3. When cigarette smoke is inhaled, it introduces thousands of chemicals into the lungs. It is known that smoking cigarettes will increase a person’s chances of developing lung cancer.
Purpose: To understand how smoking cigarettes affects persons chances of lung cancer.
Hypothesis: If (action): A person smokes cigarettes and inhales smoke there chance of lung cancer increases.
Then (purpose): Their chances of developing lung cancer are increasing.
Because (explanation): Cigarette smoke brings thousands of harmful chemicals into the lungs and some of them can damage the lungs and increase cancer chance.`;

describe('User Sample PDF End-to-End Processing', () => {
  it('should process user PDF text and generate real study materials', async () => {
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'student@example.com',
          name: 'Student User',
          passwordHash: 'dummy',
          onboardingCompleted: true,
        },
      });
    }

    // Create Document record
    const doc = await prisma.document.create({
      data: {
        userId: user.id,
        name: 'Scientific Hypotheses & Problem Solving (Jasmine, Amaan, Health)',
        originalFilename: 'Hypothesis_Practice.pdf',
        mimeType: 'application/pdf',
        size: Buffer.byteLength(userPdfText, 'utf-8'),
        extractedText: userPdfText,
        sourceType: 'FILE',
        status: 'UPLOADING',
      },
    });

    console.log(`Created Document: ${doc.id}`);

    // Process through real AI pipeline
    const success = await processDocumentPipeline(doc.id, userPdfText);
    expect(success).toBe(true);

    const lessons = await prisma.lesson.findMany({ where: { documentId: doc.id } });
    const quizzes = await prisma.quiz.findMany({
      where: { documentId: doc.id },
      include: { questions: true },
    });
    const flashcards = await prisma.flashcard.findMany({ where: { documentId: doc.id } });

    console.log('\n--- VERIFICATION RESULTS ---');
    console.log(`Lessons count: ${lessons.length}`);
    lessons.forEach(l => console.log(`Lesson: "${l.title}"`));
    console.log(`Quizzes count: ${quizzes.length}`);
    quizzes.forEach(q => console.log(`Quiz: "${q.title}" with ${q.questions.length} questions`));
    console.log(`Flashcards count: ${flashcards.length}`);
    flashcards.forEach((f, i) => console.log(`Flashcard ${i + 1}: ${f.front} -> ${f.back}`));

    expect(lessons.length).toBeGreaterThanOrEqual(1);
    expect(quizzes.length).toBeGreaterThanOrEqual(1);
    expect(flashcards.length).toBeGreaterThanOrEqual(1);

    // Verify content relevance
    const lessonContent = lessons.map(l => (l.summary || '') + ' ' + l.title).join(' ').toLowerCase();
    const isRelevant = lessonContent.includes('hypothesis') || lessonContent.includes('jasmine') || lessonContent.includes('smoking') || lessonContent.includes('experiment') || lessonContent.includes('formulation');
    expect(isRelevant).toBe(true);
  }, 90000);
});
