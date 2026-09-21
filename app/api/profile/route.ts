import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { name, educationLevel, primarySubject } = body;

    if (name) {
      await prisma.user.update({
        where: { id: user.id },
        data: { name },
      });
    }

    if (educationLevel || primarySubject) {
      await prisma.profile.upsert({
        where: { userId: user.id },
        update: { educationLevel, primarySubject },
        create: { userId: user.id, educationLevel, primarySubject },
      });
    }

    const updatedUser = await getCurrentUser();
    return NextResponse.json({ success: true, user: updatedUser });
  } catch (err) {
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to update profile' }, { status: 500 });
  }
}
