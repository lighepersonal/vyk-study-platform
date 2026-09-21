import React from 'react';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { HomeworkPlayerClient } from './homework-player-client';

export default async function HomeworkDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const homework = await prisma.homework.findFirst({
    where: { id: params.id, userId: user.id },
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

  if (!homework) {
    notFound();
  }

  return <HomeworkPlayerClient homework={homework} />;
}
