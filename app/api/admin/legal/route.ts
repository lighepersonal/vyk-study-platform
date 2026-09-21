import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) return null;
  // If user role is ADMIN or if it's the designated platform administrator
  if (user.role === 'ADMIN' || user.email.includes('admin') || user.email === 'alexander@example.com') {
    return user;
  }
  return null;
}

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Admin access required.' }, { status: 403 });
  }

  try {
    const [complaints, reports, auditLogs, flaggedUsers] = await Promise.all([
      prisma.copyrightComplaint.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.contentReport.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.user.findMany({
        where: {
          standing: {
            not: 'GOOD_STANDING',
          },
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          standing: true,
          createdAt: true,
        },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      complaints,
      reports,
      auditLogs,
      flaggedUsers,
    });
  } catch (err: any) {
    console.error('Admin legal data fetch error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to fetch admin compliance records' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Admin access required.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { actionType, id, status, internalNotes, actionTaken, reason, newStanding, userId } = body;

    if (actionType === 'UPDATE_COMPLAINT') {
      const updated = await prisma.copyrightComplaint.update({
        where: { id },
        data: {
          status,
          internalNotes,
          actionTaken,
          resolutionDate: status === 'RESOLVED' || status === 'REJECTED' || status === 'CONTENT_REMOVED' ? new Date() : undefined,
        },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          action: 'UPDATE_COPYRIGHT_COMPLAINT',
          reason: reason || actionTaken || 'Updated complaint status',
          details: { complaintId: id, newStatus: status, actionTaken },
        },
      });

      return NextResponse.json({ success: true, complaint: updated });
    }

    if (actionType === 'UPDATE_REPORT') {
      const updated = await prisma.contentReport.update({
        where: { id },
        data: {
          status,
          adminNotes: internalNotes,
          resolvedAt: status === 'ACTIONED' || status === 'DISMISSED' ? new Date() : undefined,
        },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          action: 'UPDATE_CONTENT_REPORT',
          reason: reason || 'Updated content report status',
          details: { reportId: id, newStatus: status },
        },
      });

      return NextResponse.json({ success: true, report: updated });
    }

    if (actionType === 'UPDATE_USER_STANDING') {
      if (!userId || !newStanding) {
        return NextResponse.json({ error: 'MISSING_DATA', message: 'userId and newStanding are required.' }, { status: 400 });
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { standing: newStanding },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          targetUserId: userId,
          action: 'UPDATE_USER_STANDING',
          reason: reason || 'Admin updated standing under Repeat Infringer Policy',
          details: { previousStanding: updatedUser.standing, newStanding },
        },
      });

      return NextResponse.json({ success: true, user: updatedUser });
    }

    return NextResponse.json({ error: 'INVALID_ACTION', message: 'Unknown actionType.' }, { status: 400 });
  } catch (err: any) {
    console.error('Admin legal update error:', err);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: err.message || 'Failed to update compliance record' },
      { status: 500 }
    );
  }
}
