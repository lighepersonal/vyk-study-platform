import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { processDocumentPipeline } from '@/lib/documents/pipeline';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const document = await prisma.document.findFirst({
    where: { id: params.id, userId: user.id },
  });

  if (!document) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
  }

  const textToProcess = document.extractedText || `Notes for ${document.name}.\nKey educational content and principles.`;

  // Run pipeline
  const success = await processDocumentPipeline(document.id, textToProcess);

  if (!success) {
    return NextResponse.json({ error: 'PROCESSING_FAILED', message: 'Failed to process document' }, { status: 500 });
  }

  const updatedDoc = await prisma.document.findUnique({
    where: { id: document.id },
    include: { aiJobs: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });

  return NextResponse.json({ success: true, document: updatedDoc });
}
