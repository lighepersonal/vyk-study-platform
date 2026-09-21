import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { StudyClient } from './study-client';

export default async function StudyPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const progress = await prisma.userProgress.findUnique({
    where: { userId: user.id },
  });

  return <StudyClient weakTopics={progress?.weakTopics || []} />;
}
