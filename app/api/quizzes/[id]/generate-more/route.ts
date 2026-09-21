import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { generateQuizFromText } from '@/lib/ai/quiz-generator';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id: params.id },
      include: {
        document: true,
        lesson: { include: { sections: true } },
        questions: { orderBy: { order: 'asc' } },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Quiz not found' }, { status: 404 });
    }

    if (quiz.userId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Only the creator of this quiz can generate additional questions.' },
        { status: 403 }
      );
    }

    // Determine source text for the AI generator
    let sourceText = quiz.document?.extractedText || '';
    if (!sourceText && quiz.lesson?.sections?.length) {
      sourceText = `${quiz.lesson.title}\n${quiz.lesson.sections.map((s) => s.content).join('\n')}`;
    }
    if (!sourceText) {
      // Use existing questions as topic hints
      sourceText = `Topic: ${quiz.title}\nExisting questions:\n` + quiz.questions.map((q) => q.question).join('\n');
    }

    const countToGenerate = 5;
    const generated = await generateQuizFromText(
      sourceText,
      quiz.difficulty as any,
      countToGenerate,
      `${quiz.title} Extension`
    );

    const maxOrder = quiz.questions.reduce((max, q) => Math.max(max, q.order), 0);

    const createdQuestions = await Promise.all(
      generated.questions.map((q, idx) =>
        prisma.quizQuestion.create({
          data: {
            quizId: quiz.id,
            order: maxOrder + 1 + idx,
            question: q.question,
            questionType: q.questionType,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          },
        })
      )
    );

    return NextResponse.json(
      {
        success: true,
        count: createdQuestions.length,
        questions: createdQuestions,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Generate more quiz questions error:', err);
    return NextResponse.json(
      {
        error: 'GENERATION_FAILED',
        message: err.message || 'Failed to generate additional questions',
      },
      { status: 500 }
    );
  }
}
