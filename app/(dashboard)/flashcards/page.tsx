import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { FlashcardsClient } from './flashcards-client';

export default async function FlashcardsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const flashcards = await prisma.flashcard.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  return <FlashcardsClient initialCards={flashcards} currentUserId={user.id} userRole={user.role} />;
}
