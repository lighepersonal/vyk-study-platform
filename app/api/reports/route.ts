import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const { targetType, targetId, reason, details, reporterEmail } = body;

    if (!targetType || !targetId || !reason || !details) {
      return NextResponse.json(
        {
          error: 'MISSING_FIELDS',
          message: 'Target type, target ID, reason category, and report details are required.',
        },
        { status: 400 }
      );
    }

    const report = await prisma.contentReport.create({
      data: {
        reporterUserId: user?.id || null,
        reporterEmail: user?.email || reporterEmail || null,
        targetType: String(targetType).trim(),
        targetId: String(targetId).trim(),
        reason: String(reason).trim(),
        details: String(details).trim(),
        status: 'UNDER_REVIEW',
      },
    });

    console.log(`[CONTENT REPORT] Created report ID: ${report.id} on ${targetType}:${targetId}`);

    return NextResponse.json(
      {
        success: true,
        reportId: report.id,
        message: 'Report submitted successfully. Our safety and moderation team will review this item.',
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Content report submission error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to submit report' },
      { status: 500 }
    );
  }
}
