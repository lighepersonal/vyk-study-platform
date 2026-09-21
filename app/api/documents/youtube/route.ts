import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { extractYoutubeVideoId, fetchYoutubeTranscript } from '@/lib/documents/youtube-extractor';
import { processDocumentPipeline } from '@/lib/documents/pipeline';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const url = body.url || body.youtubeUrl || '';
    const titleHint = body.title || body.name;
    const folderId = body.folderId || undefined;

    if (!url || typeof url !== 'string' || url.trim().length === 0) {
      return NextResponse.json(
        { error: 'INVALID_URL', message: 'Please provide a valid YouTube URL' },
        { status: 400 }
      );
    }

    const videoId = extractYoutubeVideoId(url);
    if (!videoId) {
      return NextResponse.json(
        { error: 'INVALID_YOUTUBE_URL', message: 'Could not parse YouTube video ID from URL' },
        { status: 400 }
      );
    }

    console.log(`[DOCUMENT] Processing YouTube video ID: ${videoId}...`);

    let transcript = '';
    try {
      transcript = await fetchYoutubeTranscript(videoId);
    } catch (transcriptErr: any) {
      console.warn(`[DOCUMENT] YouTube transcript error for ${videoId}:`, transcriptErr.message);
      return NextResponse.json(
        {
          error: 'TRANSCRIPT_UNAVAILABLE',
          message: transcriptErr.message || 'Transcript unavailable for this video.',
        },
        { status: 400 }
      );
    }

    const docName = titleHint || `YouTube Video (${videoId})`;

    const document = await prisma.document.create({
      data: {
        userId: user.id,
        folderId: folderId || null,
        name: docName,
        originalFilename: `youtube_${videoId}.txt`,
        mimeType: 'text/plain',
        size: Buffer.byteLength(transcript, 'utf-8'),
        sourceUrl: url,
        extractedText: transcript,
        sourceType: 'YOUTUBE',
        status: 'UPLOADING',
        visibility: 'PRIVATE',
      },
    });

    console.log(`[DOCUMENT] Created YouTube document ID: ${document.id}. Running pipeline...`);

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
    console.error('YouTube route error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to process YouTube link' },
      { status: 500 }
    );
  }
}
