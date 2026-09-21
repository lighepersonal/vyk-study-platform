import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const hw = await prisma.homework.findFirst({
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

  if (!hw) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Homework not found' }, { status: 404 });
  }

  // If user has no attempts yet, hide full answers and solution steps initially
  const hasAttempt = hw.attempts.length > 0;
  const safeQuestions = hw.questions.map((q) => {
    if (hasAttempt) return q;
    const { answer, solutionSteps, ...safeQ } = q;
    return { ...safeQ, hint: q.hint };
  });

  return NextResponse.json({
    homework: {
      ...hw,
      questions: safeQuestions,
    },
  });
}
