import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { QuizAttemptSchema } from '@/lib/validation/schemas';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = QuizAttemptSchema.parse(body);

    const quiz = await prisma.quiz.findFirst({
      where: { id: params.id, userId: user.id },
      include: { questions: true },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Quiz not found' }, { status: 404 });
    }

    let correctCount = 0;
    const evaluatedAnswers: Array<{
      questionId: string;
      selectedAnswer: string;
      isCorrect: boolean;
      explanation: string;
    }> = [];

    const weakTopicsSet = new Set<string>();

    for (const q of quiz.questions) {
      const userAns = validated.answers.find((a) => a.questionId === q.id);
      const selected = userAns?.selectedAnswer || '';
      
      const isCorrect = selected.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
      if (isCorrect) {
        correctCount++;
      } else {
        weakTopicsSet.add(quiz.title);
      }

      evaluatedAnswers.push({
        questionId: q.id,
        selectedAnswer: selected,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const totalQuestions = quiz.questions.length;
    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    // Create attempt & answers
    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId: quiz.id,
        userId: user.id,
        score,
        totalQuestions,
        durationSeconds: validated.durationSeconds || 0,
        answers: {
          create: evaluatedAnswers.map((ea) => ({
            questionId: ea.questionId,
            selectedAnswer: ea.selectedAnswer,
            isCorrect: ea.isCorrect,
            explanation: ea.explanation,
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
    const allAttempts = await prisma.quizAttempt.findMany({
      where: { userId: user.id },
      select: { score: true },
    });
    const avgScore = allAttempts.reduce((acc, curr) => acc + curr.score, 0) / allAttempts.length;

    await prisma.userProgress.upsert({
      where: { userId: user.id },
      update: {
        questionsAnswered: { increment: totalQuestions },
        quizAvg: avgScore,
        weakTopics: Array.from(weakTopicsSet),
      },
      create: {
        userId: user.id,
        questionsAnswered: totalQuestions,
        quizAvg: score,
        weakTopics: Array.from(weakTopicsSet),
      },
    });

    return NextResponse.json({ success: true, attempt });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Quiz attempt evaluation error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to submit quiz attempt' }, { status: 500 });
  }
}
