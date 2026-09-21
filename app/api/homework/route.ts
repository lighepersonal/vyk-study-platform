import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const homework = await prisma.homework.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      lesson: { select: { title: true } },
      document: { select: { name: true } },
      _count: { select: { questions: true, attempts: true } },
      attempts: {
        where: { userId: user.id },
        orderBy: { completedAt: 'desc' },
        take: 1,
      },
    },
  });

  return NextResponse.json({ homework });
}
