import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { AdminLegalClient } from './admin-legal-client';

export const metadata = {
  title: 'Legal & IP Compliance Console | vyk',
};

export default async function AdminLegalPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  // Allow ADMIN role or designated administrators
  const isAdmin = user.role === 'ADMIN' || user.email.includes('admin') || user.email === 'alexander@example.com';
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4 text-white">
        <h1 className="text-2xl font-bold text-rose-400">Access Restricted</h1>
        <p className="text-sm text-slate-400">
          The Legal & IP Compliance Console is restricted to authorized platform compliance administrators.
        </p>
      </div>
    );
  }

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

  return (
    <AdminLegalClient
      initialComplaints={complaints}
      initialReports={reports}
      initialAuditLogs={auditLogs}
      initialFlaggedUsers={flaggedUsers}
    />
  );
}
