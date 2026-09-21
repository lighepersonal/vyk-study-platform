import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { FolderSchema } from '@/lib/validation/schemas';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const folders = await prisma.folder.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { documents: true, lessons: true, quizzes: true, homework: true, flashcards: true },
      },
    },
  });

  return NextResponse.json({ folders });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = FolderSchema.parse(body);

    const folder = await prisma.folder.create({
      data: {
        userId: user.id,
        name: validated.name,
        description: validated.description,
        color: validated.color || '#3b82f6',
        parentId: validated.parentId || null,
      },
    });

    return NextResponse.json({ success: true, folder }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to create folder' }, { status: 500 });
  }
}
