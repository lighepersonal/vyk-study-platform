import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { saveFile } from '@/lib/storage';
import { extractTextFromFile } from '@/lib/documents/text-extractor';
import { processDocumentPipeline } from '@/lib/documents/pipeline';
import { extractYoutubeVideoId, fetchYoutubeTranscript } from '@/lib/documents/youtube-extractor';
import { PasteTextSchema, YoutubeInputSchema } from '@/lib/validation/schemas';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get('folderId');

  const documents = await prisma.document.findMany({
    where: {
      userId: user.id,
      ...(folderId ? { folderId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { lessons: true, quizzes: true, homework: true, flashcards: true },
      },
    },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const contentType = req.headers.get('content-type') || '';

  // 1. Handle Multipart Form Data (File Upload)
  if (contentType.includes('multipart/form-data')) {
    try {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      const folderId = (formData.get('folderId') as string) || undefined;

      if (!file) {
        return NextResponse.json({ error: 'NO_FILE', message: 'No file provided' }, { status: 400 });
      }

      if (file.size > 25 * 1024 * 1024) {
        return NextResponse.json({ error: 'FILE_TOO_LARGE', message: 'File must be under 25MB' }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      let extractedText = '';
      try {
        extractedText = await extractTextFromFile(buffer, file.type || '', file.name);
      } catch (extractErr: any) {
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
          status: 'UPLOADING',
        },
      });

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

      const finalDoc = await prisma.document.findUnique({
        where: { id: document.id },
        include: {
          _count: {
            select: { lessons: true, quizzes: true, homework: true, flashcards: true },
          },
        },
      });

      return NextResponse.json({ success: true, document: finalDoc }, { status: 201 });
    } catch (err: any) {
      console.error('File upload route error:', err);
      return NextResponse.json({ error: 'UPLOAD_FAILED', message: err.message || 'Failed to upload file' }, { status: 500 });
    }
  }

  // 2. Handle JSON Body (Paste Text or YouTube Link)
  try {
    const body = await req.json();

    // Paste Text
    if (body.type === 'TEXT') {
      const validated = PasteTextSchema.parse(body);
      if (!validated.content || validated.content.trim().length === 0) {
        return NextResponse.json({ error: 'EMPTY_TEXT', message: 'Notes content cannot be empty' }, { status: 400 });
      }

      const document = await prisma.document.create({
        data: {
          userId: user.id,
          folderId: validated.folderId || null,
          name: validated.name,
          originalFilename: `${validated.name}.txt`,
          mimeType: 'text/plain',
          size: Buffer.byteLength(validated.content, 'utf-8'),
          extractedText: validated.content,
          sourceType: 'TEXT',
          status: 'UPLOADING',
        },
      });

      const pipelineSuccess = await processDocumentPipeline(document.id, validated.content);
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

      const finalDoc = await prisma.document.findUnique({
        where: { id: document.id },
        include: {
          _count: {
            select: { lessons: true, quizzes: true, homework: true, flashcards: true },
          },
        },
      });

      return NextResponse.json({ success: true, document: finalDoc }, { status: 201 });
    }

    // YouTube Link
    if (body.type === 'YOUTUBE') {
      const validated = YoutubeInputSchema.parse(body);
      const videoId = extractYoutubeVideoId(validated.url);
      if (!videoId) {
        return NextResponse.json({ error: 'INVALID_YOUTUBE_URL', message: 'Could not parse YouTube video ID' }, { status: 400 });
      }

      let transcript = '';
      try {
        transcript = await fetchYoutubeTranscript(videoId);
      } catch (transcriptErr: any) {
        return NextResponse.json(
          { error: 'TRANSCRIPT_UNAVAILABLE', message: transcriptErr.message || 'Transcript unavailable for this video.' },
          { status: 400 }
        );
      }

      const document = await prisma.document.create({
        data: {
          userId: user.id,
          folderId: validated.folderId || null,
          name: validated.name || `YouTube Video (${videoId})`,
          originalFilename: `youtube_${videoId}.txt`,
          mimeType: 'text/plain',
          size: Buffer.byteLength(transcript, 'utf-8'),
          sourceUrl: validated.url,
          extractedText: transcript,
          sourceType: 'YOUTUBE',
          status: 'UPLOADING',
        },
      });

      const pipelineSuccess = await processDocumentPipeline(document.id, transcript);
      if (!pipelineSuccess) {
        const updatedDoc = await prisma.document.findUnique({ where: { id: document.id } });
        return NextResponse.json(
          {
            error: 'PROCESSING_FAILED',
            message: updatedDoc?.errorMessage || 'Failed to process YouTube transcript',
            document: updatedDoc,
          },
          { status: 500 }
        );
      }

      const finalDoc = await prisma.document.findUnique({
        where: { id: document.id },
        include: {
          _count: {
            select: { lessons: true, quizzes: true, homework: true, flashcards: true },
          },
        },
      });

      return NextResponse.json({ success: true, document: finalDoc }, { status: 201 });
    }

    return NextResponse.json({ error: 'INVALID_TYPE', message: 'Unsupported document source type' }, { status: 400 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Document creation error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: err.message || 'Failed to create document' }, { status: 500 });
  }
}
