'use client';

import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function CopyrightNoticeClient() {
  const [workDescription, setWorkDescription] = useState('');
  const [infringingUrl, setInfringingUrl] = useState('');
  const [claimantName, setClaimantName] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [claimantOrganization, setClaimantOrganization] = useState('');
  const [claimantAddress, setClaimantAddress] = useState('');
  const [electronicSignature, setElectronicSignature] = useState('');
  const [goodFaithStatement, setGoodFaithStatement] = useState(false);
  const [accuracyStatement, setAccuracyStatement] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!goodFaithStatement || !accuracyStatement) {
      return setError('You must confirm both legal statements before submitting a DMCA notice.');
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/copyright', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workDescription,
          infringingUrl,
          claimantName,
          claimantEmail,
          claimantOrganization,
          claimantAddress,
          electronicSignature,
          goodFaithStatement,
          accuracyStatement,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Submission failed');

      setSuccessMessage(data.message);
      setWorkDescription('');
      setInfringingUrl('');
      setClaimantName('');
      setClaimantEmail('');
      setClaimantOrganization('');
      setClaimantAddress('');
      setElectronicSignature('');
      setGoodFaithStatement(false);
      setAccuracyStatement(false);
    } catch (err: any) {
      setError(err.message || 'Failed to submit notice.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 bg-[#13141b] border-white/10 text-white space-y-6">
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-blue-400" />
          Submit DMCA Takedown Notice
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Compliant with 17 U.S.C. § 512(c). Complete all required fields to submit an expedited copyright complaint.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Description of Copyrighted Work *</label>
          <textarea
            rows={3}
            required
            value={workDescription}
            onChange={(e) => setWorkDescription(e.target.value)}
            placeholder="Describe the copyrighted work that you claim has been infringed..."
            className="w-full px-3.5 py-2.5 bg-[#181924] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1">Location / URL of Alleged Infringing Material *</label>
          <Input
            required
            value={infringingUrl}
            onChange={(e) => setInfringingUrl(e.target.value)}
            placeholder="e.g. Document ID or URL where material appears"
            className="bg-[#181924] border-white/10"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Legal Name of Copyright Owner / Agent *"
            required
            value={claimantName}
            onChange={(e) => setClaimantName(e.target.value)}
            placeholder="John Doe"
            className="bg-[#181924] border-white/10"
          />
          <Input
            label="Contact Email Address *"
            type="email"
            required
            value={claimantEmail}
            onChange={(e) => setClaimantEmail(e.target.value)}
            placeholder="copyright@company.com"
            className="bg-[#181924] border-white/10"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Organization / Firm (Optional)"
            value={claimantOrganization}
            onChange={(e) => setClaimantOrganization(e.target.value)}
            placeholder="Acme Copyright Protection LLC"
            className="bg-[#181924] border-white/10"
          />
          <Input
            label="Mailing Address (Optional)"
            value={claimantAddress}
            onChange={(e) => setClaimantAddress(e.target.value)}
            placeholder="123 Legal Way, Suite 400..."
            className="bg-[#181924] border-white/10"
          />
        </div>

        {/* Legal Statements */}
        <div className="space-y-3 bg-[#181924] p-4 rounded-xl border border-white/10 text-[11px] leading-relaxed">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={goodFaithStatement}
              onChange={(e) => setGoodFaithStatement(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500 shrink-0"
            />
            <span className="text-slate-300">
              I state in good faith that the use of the copyrighted material identified above is not authorized by the copyright owner, its agent, or the law.
            </span>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={accuracyStatement}
              onChange={(e) => setAccuracyStatement(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500 shrink-0"
            />
            <span className="text-slate-300">
              I state, under penalty of perjury, that the information in this notification is accurate and that I am the copyright owner or authorized to act on behalf of the owner.
            </span>
          </label>
        </div>

        <div>
          <Input
            label="Electronic Signature (Type Your Full Legal Name) *"
            required
            value={electronicSignature}
            onChange={(e) => setElectronicSignature(e.target.value)}
            placeholder="/John Doe/"
            className="bg-[#181924] border-white/10 font-mono text-xs"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button type="submit" isLoading={isLoading} className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6">
            Submit Copyright Notice
          </Button>
        </div>
      </form>
    </Card>
  );
}
