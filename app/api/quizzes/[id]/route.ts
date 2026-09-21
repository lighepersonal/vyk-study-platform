import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const quiz = await prisma.quiz.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      questions: { orderBy: { order: 'asc' } },
      attempts: {
        where: { userId: user.id },
        orderBy: { completedAt: 'desc' },
        include: { answers: true },
      },
    },
  });

  if (!quiz) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Quiz not found' }, { status: 404 });
  }

  // If user has no attempts yet, strip `correctAnswer` and `explanation` from questions so client cannot inspect devtools to cheat!
  const hasAttempt = quiz.attempts.length > 0;
  const safeQuestions = quiz.questions.map((q) => {
    if (hasAttempt) return q;
    const { correctAnswer, explanation, ...safeQ } = q;
    return safeQ;
  });

  return NextResponse.json({
    quiz: {
      ...quiz,
      questions: safeQuestions,
    },
  });
}
