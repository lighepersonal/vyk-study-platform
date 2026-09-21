import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      workDescription,
      infringingUrl,
      claimantName,
      claimantEmail,
      claimantOrganization,
      claimantAddress,
      electronicSignature,
      goodFaithStatement,
      accuracyStatement,
    } = body;

    if (
      !workDescription ||
      !infringingUrl ||
      !claimantName ||
      !claimantEmail ||
      !electronicSignature ||
      !goodFaithStatement ||
      !accuracyStatement
    ) {
      return NextResponse.json(
        {
          error: 'MISSING_REQUIRED_FIELDS',
          message:
            'A valid copyright notice requires a description of the copyrighted work, the infringing URL, claimant contact information, confirmation statements, and an electronic signature.',
        },
        { status: 400 }
      );
    }

    const complaint = await prisma.copyrightComplaint.create({
      data: {
        workDescription: String(workDescription).trim(),
        infringingUrl: String(infringingUrl).trim(),
        claimantName: String(claimantName).trim(),
        claimantEmail: String(claimantEmail).trim(),
        claimantOrganization: claimantOrganization ? String(claimantOrganization).trim() : null,
        claimantAddress: claimantAddress ? String(claimantAddress).trim() : null,
        electronicSignature: String(electronicSignature).trim(),
        goodFaithStatement: Boolean(goodFaithStatement),
        accuracyStatement: Boolean(accuracyStatement),
        status: 'COPYRIGHT_COMPLAINT_RECEIVED',
      },
    });

    console.log(`[DMCA NOTICE] Logged notice ID: ${complaint.id} from ${complaint.claimantEmail}`);

    return NextResponse.json(
      {
        success: true,
        complaintId: complaint.id,
        message: 'Your copyright notice has been submitted and queued for immediate compliance review.',
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Copyright complaint submission error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to submit copyright notice' },
      { status: 500 }
    );
  }
}
