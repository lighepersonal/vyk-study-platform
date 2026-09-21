import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { deleteFile } from '@/lib/storage';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const document = await prisma.document.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      chunks: { orderBy: { chunkIndex: 'asc' } },
      lessons: true,
      quizzes: true,
      homework: true,
      flashcards: true,
      aiJobs: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });

  if (!document) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
  }

  return NextResponse.json({ document });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const document = await prisma.document.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!document) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
  }

  if (document.storageUrl) {
    await deleteFile(document.storageUrl);
  }

  await prisma.document.delete({
    where: { id: params.id },
  });

  return NextResponse.json({ success: true });
}
