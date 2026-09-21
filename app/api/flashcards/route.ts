import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  const flashcards = await prisma.flashcard.findMany({
    where: {
      userId: user.id,
      ...(status ? { status: status as any } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ flashcards });
}
