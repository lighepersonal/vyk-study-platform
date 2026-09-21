import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get('folderId');

  const lessons = await prisma.lesson.findMany({
    where: {
      userId: user.id,
      ...(folderId ? { folderId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      document: { select: { name: true } },
      _count: { select: { sections: true, knowledgeChecks: true, quizzes: true, homework: true } },
    },
  });

  return NextResponse.json({ lessons });
}
