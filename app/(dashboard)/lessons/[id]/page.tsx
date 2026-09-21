import React from 'react';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { LessonReaderClient } from './lesson-reader-client';

export default async function LessonDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const lesson = await prisma.lesson.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      sections: { orderBy: { order: 'asc' } },
      knowledgeChecks: true,
      quizzes: true,
      homework: true,
      flashcards: true,
      document: true,
    },
  });

  if (!lesson) {
    notFound();
  }

  return <LessonReaderClient lesson={lesson} />;
}
