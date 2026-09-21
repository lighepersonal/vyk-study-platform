import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const progress = await prisma.userProgress.findUnique({
    where: { userId: user.id },
  });

  const lessonsCompleted = await prisma.lesson.count({
    where: { userId: user.id, completedAt: { not: null } },
  });

  const totalLessons = await prisma.lesson.count({
    where: { userId: user.id },
  });

  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { userId: user.id },
    select: { score: true, totalQuestions: true },
  });

  const totalQuizQuestions = quizAttempts.reduce((acc, curr) => acc + curr.totalQuestions, 0);
  const quizAvg =
    quizAttempts.length > 0
      ? quizAttempts.reduce((acc, curr) => acc + curr.score, 0) / quizAttempts.length
      : 0;

  const homeworkAttempts = await prisma.homeworkAttempt.findMany({
    where: { userId: user.id },
    select: { score: true, totalQuestions: true },
  });

  const totalHwQuestions = homeworkAttempts.reduce((acc, curr) => acc + curr.totalQuestions, 0);
  const homeworkAvg =
    homeworkAttempts.length > 0
      ? homeworkAttempts.reduce((acc, curr) => acc + curr.score, 0) / homeworkAttempts.length
      : 0;

  const masteredFlashcards = await prisma.flashcard.count({
    where: { userId: user.id, status: 'MASTERED' },
  });

  const totalFlashcards = await prisma.flashcard.count({
    where: { userId: user.id },
  });

  const studySessions = await prisma.studySession.findMany({
    where: { userId: user.id },
    select: { startTime: true, endTime: true },
  });

  let totalMinutes = 0;
  for (const s of studySessions) {
    const diff = (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / (1000 * 60);
    totalMinutes += Math.max(1, Math.round(diff));
  }

  return NextResponse.json({
    progress: {
      lessonsCompleted,
      totalLessons,
      questionsAnswered: totalQuizQuestions + totalHwQuestions,
      quizAvg: Math.round(quizAvg),
      homeworkAvg: Math.round(homeworkAvg),
      masteredFlashcards,
      totalFlashcards,
      studyStreak: progress?.studyStreak || 1,
      totalStudyTimeMinutes: Math.max(totalMinutes, progress?.totalStudyTimeMinutes || 0),
      weakTopics: progress?.weakTopics || [],
      strongTopics: progress?.strongTopics || [],
    },
  });
}
