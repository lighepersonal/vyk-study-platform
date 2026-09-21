import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { generateFlashcardsFromText } from '@/lib/ai/flashcard-generator';
import { GenerateFlashcardsSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = GenerateFlashcardsSchema.parse(body);

    let textContent = '';
    let topicHint = 'General';
    let folderId = validated.folderId;

    if (validated.lessonId) {
      const lesson = await prisma.lesson.findUnique({
        where: { id: validated.lessonId },
        include: { sections: true },
      });
      if (!lesson) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Lesson not found' }, { status: 404 });
      }
      if (lesson.userId !== user.id && user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Only the creator of this lesson can generate additional flashcards.' }, { status: 403 });
      }
      textContent = `${lesson.title}\n${lesson.sections.map((s) => s.content).join('\n')}`;
      topicHint = lesson.title;
      folderId = folderId || lesson.folderId || undefined;
    } else if (validated.documentId) {
      const doc = await prisma.document.findUnique({
        where: { id: validated.documentId },
      });
      if (!doc) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
      }
      if (doc.userId !== user.id && user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Only the creator of this document can generate additional flashcards.' }, { status: 403 });
      }
      textContent = doc.extractedText || `Notes for ${doc.name}`;
      topicHint = doc.name;
      folderId = folderId || doc.folderId || undefined;
    } else {
      textContent = `Study notes for active recall flashcard generation.`;
    }

    const generated = await generateFlashcardsFromText(textContent, validated.count, topicHint);

    const cards = await prisma.flashcard.createMany({
      data: generated.flashcards.map((c) => ({
        userId: user.id,
        lessonId: validated.lessonId || null,
        documentId: validated.documentId || null,
        folderId: folderId || null,
        front: c.front,
        back: c.back,
        topic: c.topic || topicHint,
        status: 'NEW',
      })),
    });

    const createdCards = await prisma.flashcard.findMany({
      where: { userId: user.id, topic: topicHint },
      orderBy: { createdAt: 'desc' },
      take: generated.flashcards.length,
    });

    return NextResponse.json({ success: true, count: cards.count, flashcards: createdCards }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Flashcard generation error:', err);
    return NextResponse.json({ error: 'GENERATION_FAILED', message: 'Failed to generate flashcards' }, { status: 500 });
  }
}
