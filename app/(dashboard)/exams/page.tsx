import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { ExamsClient } from './exams-client';

export default async function ExamsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const exams = await prisma.exam.findMany({
    where: { userId: user.id },
    orderBy: { examDate: 'asc' },
    include: {
      studyPlans: {
        include: {
          items: { orderBy: { dayNumber: 'asc' } },
        },
      },
    },
  });

  return <ExamsClient initialExams={exams} />;
}
