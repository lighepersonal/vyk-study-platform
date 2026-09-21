import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const lesson = await prisma.lesson.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      sections: { orderBy: { order: 'asc' } },
      knowledgeChecks: true,
      quizzes: true,
      homework: true,
      flashcards: true,
      document: true,
    },
  });

  if (!lesson) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Lesson not found' }, { status: 404 });
  }

  return NextResponse.json({ lesson });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const body = await req.json();
  const { completed } = body;

  const lesson = await prisma.lesson.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!lesson) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Lesson not found' }, { status: 404 });
  }

  const updated = await prisma.lesson.update({
    where: { id: params.id },
    data: {
      completedAt: completed ? new Date() : null,
    },
  });

  // Update user progress metrics
  if (completed && !lesson.completedAt) {
    await prisma.userProgress.upsert({
      where: { userId: user.id },
      update: {
        lessonsCompleted: { increment: 1 },
        totalStudyTimeMinutes: { increment: lesson.estimatedMinutes || 10 },
      },
      create: {
        userId: user.id,
        lessonsCompleted: 1,
        totalStudyTimeMinutes: lesson.estimatedMinutes || 10,
      },
    });
  }

  return NextResponse.json({ success: true, lesson: updated });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const lesson = await prisma.lesson.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!lesson) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Lesson not found' }, { status: 404 });
  }

  await prisma.lesson.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
