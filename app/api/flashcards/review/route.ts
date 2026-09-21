import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { cardId, result } = body; // result: 'KNOW' | 'LEARNING'

    const card = await prisma.flashcard.findFirst({
      where: { id: cardId, userId: user.id },
    });

    if (!card) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Flashcard not found' }, { status: 404 });
    }

    const newStatus = result === 'KNOW' ? 'MASTERED' : 'LEARNING';
    const nextReviewDays = result === 'KNOW' ? 3 : 1;
    const nextReviewAt = new Date(Date.now() + nextReviewDays * 24 * 60 * 60 * 1000);

    const updated = await prisma.flashcard.update({
      where: { id: cardId },
      data: {
        status: newStatus,
        reviewCount: { increment: 1 },
        nextReviewAt,
      },
    });

    return NextResponse.json({ success: true, flashcard: updated });
  } catch (err) {
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to update flashcard review' }, { status: 500 });
  }
}
