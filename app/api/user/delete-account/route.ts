import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse, clearSessionCookie, comparePassword } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { deleteFile } from '@/lib/storage';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { confirmationText, password } = body;

    if (confirmationText !== 'DELETE') {
      return NextResponse.json(
        { error: 'INVALID_CONFIRMATION', message: 'You must type "DELETE" to confirm account deletion.' },
        { status: 400 }
      );
    }

    // Retrieve user password hash to verify identity if password is provided
    const userRecord = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, passwordHash: true, email: true },
    });

    if (!userRecord) {
      return NextResponse.json({ error: 'USER_NOT_FOUND', message: 'User not found.' }, { status: 404 });
    }

    // If password provided, verify it
    if (password) {
      const isValid = await comparePassword(password, userRecord.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { error: 'INVALID_PASSWORD', message: 'The password you entered is incorrect.' },
          { status: 400 }
        );
      }
    }

    // 1. Fetch user's stored files to delete from private storage
    const userDocs = await prisma.document.findMany({
      where: { userId: user.id },
      select: { storageUrl: true },
    });

    for (const doc of userDocs) {
      if (doc.storageUrl) {
        try {
          await deleteFile(doc.storageUrl);
        } catch (fileErr) {
          console.error(`[STORAGE DELETION] Failed to remove file ${doc.storageUrl}:`, fileErr);
        }
      }
    }

    // 2. Cascade delete user and all user-associated records from DB
    await prisma.user.delete({
      where: { id: user.id },
    });

    // 3. Clear session cookie
    await clearSessionCookie();

    console.log(`[USER PRIVACY] Successfully purged account and user data for user ID: ${user.id}`);

    return NextResponse.json({
      success: true,
      message: 'Your account and all associated personal and study data have been permanently deleted.',
    });
  } catch (err: any) {
    console.error('Account deletion error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to delete account' },
      { status: 500 }
    );
  }
}
