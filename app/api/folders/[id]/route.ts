import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const folder = await prisma.folder.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      documents: true,
      lessons: true,
      quizzes: true,
      homework: true,
      flashcards: true,
      children: true,
    },
  });

  if (!folder) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Folder not found' }, { status: 404 });
  }

  return NextResponse.json({ folder });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const body = await req.json();
  const { name, description, color } = body;

  const folder = await prisma.folder.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!folder) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Folder not found' }, { status: 404 });
  }

  const updated = await prisma.folder.update({
    where: { id: params.id },
    data: { name, description, color },
  });

  return NextResponse.json({ success: true, folder: updated });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const folder = await prisma.folder.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!folder) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Folder not found' }, { status: 404 });
  }

  await prisma.folder.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
