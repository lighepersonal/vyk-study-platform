import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { FoldersClient } from './folders-client';

export default async function FoldersPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const folders = await prisma.folder.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { documents: true, lessons: true, quizzes: true, homework: true, flashcards: true },
      },
    },
  });

  return <FoldersClient initialFolders={folders} />;
}
