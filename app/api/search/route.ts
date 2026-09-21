import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';

  if (!q.trim()) {
    return NextResponse.json({
      lessons: [],
      documents: [],
      quizzes: [],
      homework: [],
      flashcards: [],
      folders: [],
    });
  }

  const query = q.trim();

  const [lessons, documents, quizzes, homework, flashcards, folders] = await Promise.all([
    prisma.lesson.findMany({
      where: {
        userId: user.id,
        OR: [{ title: { contains: query, mode: 'insensitive' } }, { description: { contains: query, mode: 'insensitive' } }],
      },
      take: 5,
    }),
    prisma.document.findMany({
      where: {
        userId: user.id,
        OR: [{ name: { contains: query, mode: 'insensitive' } }, { extractedText: { contains: query, mode: 'insensitive' } }],
      },
      take: 5,
    }),
    prisma.quiz.findMany({
      where: {
        userId: user.id,
        OR: [{ title: { contains: query, mode: 'insensitive' } }, { description: { contains: query, mode: 'insensitive' } }],
      },
      take: 5,
    }),
    prisma.homework.findMany({
      where: {
        userId: user.id,
        OR: [{ title: { contains: query, mode: 'insensitive' } }, { subject: { contains: query, mode: 'insensitive' } }],
      },
      take: 5,
    }),
    prisma.flashcard.findMany({
      where: {
        userId: user.id,
        OR: [{ front: { contains: query, mode: 'insensitive' } }, { back: { contains: query, mode: 'insensitive' } }],
      },
      take: 5,
    }),
    prisma.folder.findMany({
      where: {
        userId: user.id,
        name: { contains: query, mode: 'insensitive' },
      },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    lessons,
    documents,
    quizzes,
    homework,
    flashcards,
    folders,
  });
}
