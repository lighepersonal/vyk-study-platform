import React from 'react';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { QuizPlayerClient } from './quiz-player-client';

export default async function QuizDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const quiz = await prisma.quiz.findUnique({
    where: { id: params.id },
    include: {
      questions: { orderBy: { order: 'asc' } },
      attempts: {
        where: { userId: user.id },
        orderBy: { completedAt: 'desc' },
        take: 1,
        include: {
          answers: {
            include: { question: true },
          },
        },
      },
    },
  });

  if (!quiz) {
    notFound();
  }

  return <QuizPlayerClient quiz={quiz} currentUserId={user.id} userRole={user.role} />;
}
