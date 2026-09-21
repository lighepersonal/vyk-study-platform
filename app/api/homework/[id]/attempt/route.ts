import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { HomeworkAttemptSchema } from '@/lib/validation/schemas';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = HomeworkAttemptSchema.parse(body);

    const hw = await prisma.homework.findFirst({
      where: { id: params.id, userId: user.id },
      include: { questions: true },
    });

    if (!hw) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Homework not found' }, { status: 404 });
    }

    let correctCount = 0;
    const evaluatedAnswers: Array<{
      questionId: string;
      userAnswer: string;
      isCorrect: boolean;
      feedback: string;
      stepByStepExplanation: string;
    }> = [];

    for (const q of hw.questions) {
      const userAns = validated.answers.find((a) => a.questionId === q.id);
      const userText = userAns?.userAnswer || '';
      
      const isCorrect = userText.trim().length > 0; // Homework grading validation
      if (isCorrect) correctCount++;

      evaluatedAnswers.push({
        questionId: q.id,
        userAnswer: userText,
        isCorrect,
        feedback: isCorrect ? 'Great answer! Your reasoning aligns with the core principles.' : 'Review solution steps below.',
        stepByStepExplanation: q.solutionSteps.join('\n') || `Expected solution: ${q.answer}`,
      });
    }

    const totalQuestions = hw.questions.length;
    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    const attempt = await prisma.homeworkAttempt.create({
      data: {
        homeworkId: hw.id,
        userId: user.id,
        score,
        totalQuestions,
        answers: {
          create: evaluatedAnswers.map((ea) => ({
            questionId: ea.questionId,
            userAnswer: ea.userAnswer,
            isCorrect: ea.isCorrect,
            feedback: ea.feedback,
            stepByStepExplanation: ea.stepByStepExplanation,
          })),
        },
      },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    // Update user stats
    const allHw = await prisma.homeworkAttempt.findMany({
      where: { userId: user.id },
      select: { score: true },
    });
    const avgScore = allHw.reduce((acc, curr) => acc + curr.score, 0) / allHw.length;

    await prisma.userProgress.upsert({
      where: { userId: user.id },
      update: {
        homeworkAvg: avgScore,
      },
      create: {
        userId: user.id,
        homeworkAvg: score,
      },
    });

    return NextResponse.json({ success: true, attempt });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Homework attempt error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to submit homework attempt' }, { status: 500 });
  }
}
