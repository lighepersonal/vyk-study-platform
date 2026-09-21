'use client';

import React, { useState } from 'react';
import { Shield, AlertTriangle, Scale, CheckCircle2, History, UserX, FileText, ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface AdminLegalClientProps {
  initialComplaints: any[];
  initialReports: any[];
  initialAuditLogs: any[];
  initialFlaggedUsers: any[];
}

export function AdminLegalClient({
  initialComplaints,
  initialReports,
  initialAuditLogs,
  initialFlaggedUsers,
}: AdminLegalClientProps) {
  const [activeTab, setActiveTab] = useState<'complaints' | 'reports' | 'users' | 'audit'>('complaints');
  const [complaints, setComplaints] = useState(initialComplaints);
  const [reports, setReports] = useState(initialReports);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [flaggedUsers, setFlaggedUsers] = useState(initialFlaggedUsers);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleUpdateComplaint = async (id: string, status: string, actionTaken: string) => {
    try {
      const res = await fetch('/api/admin/legal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType: 'UPDATE_COMPLAINT',
          id,
          status,
          actionTaken,
          reason: `Admin updated complaint status to ${status}`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setComplaints(complaints.map((c) => (c.id === id ? data.complaint : c)));
        setStatusMessage(`Complaint ${id.substring(0, 8)} updated to ${status}`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateReport = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/admin/legal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType: 'UPDATE_REPORT',
          id,
          status,
          reason: `Admin updated report status to ${status}`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReports(reports.map((r) => (r.id === id ? data.report : r)));
        setStatusMessage(`Report ${id.substring(0, 8)} marked as ${status}`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUserStanding = async (userId: string, newStanding: string) => {
    try {
      const res = await fetch('/api/admin/legal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType: 'UPDATE_USER_STANDING',
          userId,
          newStanding,
          reason: `Admin set user standing to ${newStanding} per policy`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setFlaggedUsers(flaggedUsers.map((u) => (u.id === userId ? { ...u, standing: newStanding } : u)));
        setStatusMessage(`User standing updated to ${newStanding}`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
              <Scale className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-white">Legal, IP & Compliance Console</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Expedited DMCA takedown processing, academic integrity reports, repeat infringer tracking, and audit log.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="green" className="text-xs">
            DMCA Agent Active
          </Badge>
          <Badge variant="blue" className="text-xs">
            Admin Mode
          </Badge>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveTab('complaints')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'complaints'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          DMCA Takedowns ({complaints.length})
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'reports'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Abuse & Integrity Reports ({reports.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <UserX className="w-3.5 h-3.5" />
          Repeat Infringers ({flaggedUsers.length})
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Audit Trail ({auditLogs.length})
        </button>
      </div>

      {/* 1. DMCA Takedown Notices */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          {complaints.length === 0 ? (
            <Card className="p-8 text-center bg-[#13141b] border-white/10 text-slate-400 text-sm">
              No copyright complaints received. All systems nominal.
            </Card>
          ) : (
            complaints.map((c) => (
              <Card key={c.id} className="p-5 bg-[#13141b] border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
                  <div>
                    <span className="text-xs font-mono text-slate-400">Notice ID: {c.id}</span>
                    <h3 className="font-bold text-white text-sm mt-0.5">Claimant: {c.claimantName} ({c.claimantEmail})</h3>
                    {c.claimantOrganization && (
                      <p className="text-xs text-slate-400">Organization: {c.claimantOrganization}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                    <Badge variant="gray" className="text-xs font-mono">
                      {c.status}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1 bg-black/40 p-3 rounded-xl border border-white/5">
                    <span className="font-semibold text-slate-300">Target Infringing URL / Material:</span>
                    <p className="text-blue-400 break-all font-mono">{c.infringingUrl}</p>
                  </div>
                  <div className="space-y-1 bg-black/40 p-3 rounded-xl border border-white/5">
                    <span className="font-semibold text-slate-300">Protected Work Description:</span>
                    <p className="text-slate-300 whitespace-pre-wrap">{c.workDescription}</p>
                  </div>
                </div>

                <div className="text-xs text-slate-400 flex flex-wrap items-center gap-4">
                  <span>Signature: <strong className="text-white">{c.electronicSignature}</strong></span>
                  <span>Good Faith: {c.goodFaithStatement ? '✅ Yes' : '❌ No'}</span>
                  <span>Under Penalty of Perjury: {c.accuracyStatement ? '✅ Yes' : '❌ No'}</span>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateComplaint(c.id, 'CONTENT_RESTRICTED', 'Access restricted pending full investigation')}
                    className="text-amber-300 hover:text-white hover:bg-amber-600/30 text-xs border-amber-500/30"
                  >
                    Restrict Content
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateComplaint(c.id, 'CONTENT_REMOVED', 'Takedown executed under DMCA Section 512')}
                    className="text-rose-400 hover:text-white hover:bg-rose-600/30 text-xs border-rose-500/30"
                  >
                    Execute Takedown
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateComplaint(c.id, 'REJECTED', 'Deficient notice or legitimate fair use')}
                    className="text-slate-400 hover:text-white hover:bg-white/10 text-xs border-white/10"
                  >
                    Reject Notice
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleUpdateComplaint(c.id, 'RESOLVED', 'Resolution reached and confirmed')}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Resolve
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 2. Abuse & Integrity Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <Card className="p-8 text-center bg-[#13141b] border-white/10 text-slate-400 text-sm">
              No abuse or academic dishonesty reports submitted.
            </Card>
          ) : (
            reports.map((r) => (
              <Card key={r.id} className="p-5 bg-[#13141b] border-white/10 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="red" className="text-xs">
                      {r.reason}
                    </Badge>
                    <span className="text-xs text-slate-400 font-mono">
                      Target: {r.targetType} ({r.targetId})
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{r.status}</span>
                </div>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{r.details}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-white/5">
                  <span>Reporter: {r.reporterEmail || 'Anonymous'}</span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateReport(r.id, 'ACTIONED')}
                      className="text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/20"
                    >
                      Action & Enforce
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateReport(r.id, 'DISMISSED')}
                      className="text-xs border-white/10 text-slate-400 hover:bg-white/5"
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 3. Repeat Infringer Policy */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300">
            <strong>DMCA Section 512(i) Compliance:</strong> Platform policy requires the termination, in appropriate
            circumstances, of subscribers and account holders who are repeat copyright infringers.
          </div>

          {flaggedUsers.length === 0 ? (
            <Card className="p-8 text-center bg-[#13141b] border-white/10 text-slate-400 text-sm">
              All platform users currently maintain GOOD_STANDING. No repeat infringement flags active.
            </Card>
          ) : (
            flaggedUsers.map((u) => (
              <Card key={u.id} className="p-4 bg-[#13141b] border-white/10 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm">{u.name}</h4>
                    <span className="text-xs text-slate-400">({u.email})</span>
                  </div>
                  <span className="text-xs text-rose-400 font-mono mt-0.5 block">Current Standing: {u.standing}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateUserStanding(u.id, 'WARNING')}
                    className="text-xs border-amber-500/30 text-amber-400 hover:bg-amber-600/20"
                  >
                    Issue Warning
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateUserStanding(u.id, 'SUSPENDED')}
                    className="text-xs border-rose-500/30 text-rose-400 hover:bg-rose-600/20"
                  >
                    Suspend
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleUpdateUserStanding(u.id, 'TERMINATED')}
                    className="bg-red-700 hover:bg-red-600 text-white text-xs font-bold"
                  >
                    Terminate
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 4. Audit Log */}
      {activeTab === 'audit' && (
        <div className="space-y-2">
          {auditLogs.length === 0 ? (
            <Card className="p-8 text-center bg-[#13141b] border-white/10 text-slate-400 text-sm">
              No administrative compliance actions logged yet.
            </Card>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-[#13141b] border border-white/10 rounded-xl text-xs flex items-center justify-between"
              >
                <div>
                  <span className="font-mono font-bold text-blue-400">{log.action}</span>
                  <span className="text-slate-400 ml-2">Reason: {log.reason || 'N/A'}</span>
                </div>
                <span className="text-slate-500 font-mono text-[11px]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
