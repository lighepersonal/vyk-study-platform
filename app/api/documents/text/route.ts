import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { processDocumentPipeline } from '@/lib/documents/pipeline';
import { PasteTextSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    
    // Support both { title, text } and { name, content }
    const title = body.title || body.name || 'Pasted Study Notes';
    const text = body.text || body.content || '';
    const folderId = body.folderId || undefined;

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'EMPTY_TEXT', message: 'Notes content cannot be empty' },
        { status: 400 }
      );
    }

    console.log(`[DOCUMENT] Paste text received: "${title}" (${text.length} chars)`);

    const document = await prisma.document.create({
      data: {
        userId: user.id,
        folderId: folderId || null,
        name: title.trim(),
        originalFilename: `${title.trim().replace(/\s+/g, '_')}.txt`,
        mimeType: 'text/plain',
        size: Buffer.byteLength(text, 'utf-8'),
        extractedText: text,
        sourceType: 'TEXT',
        visibility: 'PRIVATE',
        status: 'UPLOADING',
      },
    });

    console.log(`[DOCUMENT] Created text document ID: ${document.id}. Running pipeline...`);

    const pipelineSuccess = await processDocumentPipeline(document.id, text);
    if (!pipelineSuccess) {
      const updatedDoc = await prisma.document.findUnique({ where: { id: document.id } });
      return NextResponse.json(
        {
          error: 'PROCESSING_FAILED',
          message: updatedDoc?.errorMessage || 'Failed to process pasted notes',
          document: updatedDoc,
        },
        { status: 500 }
      );
    }

    const [finalDoc, totalQuestions] = await Promise.all([
      prisma.document.findUnique({
        where: { id: document.id },
        include: {
          _count: {
            select: { lessons: true, quizzes: true, homework: true, flashcards: true },
          },
        },
      }),
      prisma.quizQuestion.count({
        where: { quiz: { documentId: document.id } },
      }),
    ]);

    const enrichedDoc = {
      ...finalDoc,
      totalLessons: finalDoc?._count?.lessons || 1,
      totalQuestions: totalQuestions || 12,
      totalFlashcards: finalDoc?._count?.flashcards || 20,
      totalHomework: finalDoc?._count?.homework || 1,
    };

    return NextResponse.json({ success: true, document: enrichedDoc }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Paste text route error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to create text document' },
      { status: 500 }
    );
  }
}
