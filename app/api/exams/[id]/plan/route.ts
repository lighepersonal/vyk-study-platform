import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { itemId, isCompleted } = body;

    const item = await prisma.studyPlanItem.findFirst({
      where: {
        id: itemId,
        studyPlan: { userId: user.id },
      },
    });

    if (!item) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Study plan item not found' }, { status: 404 });
    }

    const updated = await prisma.studyPlanItem.update({
      where: { id: itemId },
      data: { isCompleted: Boolean(isCompleted) },
    });

    return NextResponse.json({ success: true, item: updated });
  } catch (err) {
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to update study plan item' }, { status: 500 });
  }
}
