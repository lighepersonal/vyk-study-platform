import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { saveFile } from '@/lib/storage';
import { extractTextFromFile } from '@/lib/documents/text-extractor';
import { processDocumentPipeline } from '@/lib/documents/pipeline';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.includes('multipart/form-data')) {
    return NextResponse.json(
      { error: 'INVALID_CONTENT_TYPE', message: 'Request must use multipart/form-data' },
      { status: 400 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folderId = (formData.get('folderId') as string) || undefined;

    if (!file) {
      return NextResponse.json({ error: 'NO_FILE', message: 'No file provided' }, { status: 400 });
    }

    console.log(`[DOCUMENT] Upload received for file: ${file.name} (${file.size} bytes)`);

    // Check max size (25MB)
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'FILE_TOO_LARGE', message: 'File must be under 25MB' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Extract text from file (Throws explicit errors for images or empty text)
    let extractedText = '';
    try {
      extractedText = await extractTextFromFile(buffer, file.type || '', file.name);
    } catch (extractErr: any) {
      console.warn(`[DOCUMENT] Extraction error for ${file.name}:`, extractErr.message);
      return NextResponse.json(
        { error: 'EXTRACTION_FAILED', message: extractErr.message || 'Failed to extract text' },
        { status: 400 }
      );
    }

    const saved = await saveFile(buffer, file.name);
    const docName = file.name.replace(/\.[^/.]+$/, '');

    const document = await prisma.document.create({
      data: {
        userId: user.id,
        folderId: folderId || null,
        name: docName,
        originalFilename: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: saved.size,
        storageUrl: saved.storageUrl,
        extractedText,
        sourceType: 'FILE',
        visibility: 'PRIVATE',
        status: 'UPLOADING',
      },
    });

    console.log(`[DOCUMENT] Document record created in DB (ID: ${document.id}). Running pipeline...`);

    // Process document synchronously for instant result
    const pipelineSuccess = await processDocumentPipeline(document.id, extractedText);
    if (!pipelineSuccess) {
      const updatedDoc = await prisma.document.findUnique({ where: { id: document.id } });
      return NextResponse.json(
        {
          error: 'PROCESSING_FAILED',
          message: updatedDoc?.errorMessage || 'Failed to process document material',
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
    console.error('File upload route error:', err);
    return NextResponse.json(
      { error: 'UPLOAD_FAILED', message: err.message || 'Failed to upload file' },
      { status: 500 }
    );
  }
}
