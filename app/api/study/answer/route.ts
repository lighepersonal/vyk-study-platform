import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { sessionId, questionId, selectedAnswer, correctAnswer } = body;

    const isCorrect = selectedAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();

    if (sessionId) {
      await prisma.studySession.update({
        where: { id: sessionId },
        data: {
          totalAnswered: { increment: 1 },
          ...(isCorrect ? { correctCount: { increment: 1 } } : {}),
          endTime: new Date(),
        },
      });
    }

    // Increment user stats & streak
    await prisma.userProgress.upsert({
      where: { userId: user.id },
      update: {
        questionsAnswered: { increment: 1 },
        totalStudyTimeMinutes: { increment: 1 },
      },
      create: {
        userId: user.id,
        questionsAnswered: 1,
        totalStudyTimeMinutes: 1,
      },
    });

    return NextResponse.json({
      success: true,
      isCorrect,
      explanation: isCorrect ? 'Correct! Excellent recall.' : `The correct answer was: ${correctAnswer}`,
    });
  } catch (err) {
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to evaluate answer' }, { status: 500 });
  }
}
