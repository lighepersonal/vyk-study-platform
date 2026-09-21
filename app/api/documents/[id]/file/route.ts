import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { readPrivateFile } from '@/lib/storage';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const document = await prisma.document.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        userId: true,
        storageUrl: true,
        originalFilename: true,
        mimeType: true,
        visibility: true,
      },
    });

    if (!document) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
    }

    // Strict ownership enforcement: only document owner or system admin can access private files
    const isOwner = document.userId === user.id;
    const isAdmin = (user as any).role === 'ADMIN';
    const isPublic = document.visibility === 'PUBLIC';

    if (!isOwner && !isAdmin && !isPublic) {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'You do not have permission to access this private document.' },
        { status: 403 }
      );
    }

    if (!document.storageUrl) {
      return NextResponse.json({ error: 'NO_FILE', message: 'No stored file found for this document' }, { status: 404 });
    }

    const fileBuffer = await readPrivateFile(document.storageUrl);
    if (!fileBuffer) {
      return NextResponse.json({ error: 'FILE_NOT_FOUND', message: 'Physical file not found in storage' }, { status: 404 });
    }

    const safeMime = document.mimeType || 'application/octet-stream';
    const safeFilename = encodeURIComponent(document.originalFilename || 'document');

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': safeMime,
        'Content-Disposition': `inline; filename="${safeFilename}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-transform, max-age=3600',
      },
    });
  } catch (err: any) {
    console.error('File delivery error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Error retrieving file' }, { status: 500 });
  }
}
