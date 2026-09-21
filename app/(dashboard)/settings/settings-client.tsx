'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, Save, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function SettingsClient({ user }: { user: any }) {
  const router = useRouter();
  const [name, setName] = useState(user.name || '');
  const [educationLevel, setEducationLevel] = useState(user.profile?.educationLevel || 'Undergrad');
  const [primarySubject, setPrimarySubject] = useState(user.profile?.primarySubject || 'General Study');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') return;
    if (!window.confirm('Are you ABSOLUTELY certain? This will immediately delete all your documents, study guides, and quiz attempts.')) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch('/api/user/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmationText: 'DELETE' }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to delete account');
      }

      // Redirect to home/login page after account deletion
      window.location.href = '/login?deleted=true';
    } catch (err: any) {
      setDeleteError(err.message || 'An error occurred while deleting account.');
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccess(false);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, educationLevel, primarySubject }),
      });

      if (!res.ok) throw new Error('Save failed');

      setSuccess(true);
      router.refresh();
    } catch (err) {
      console.error('Settings save error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Account & Profile Settings</h1>
        <p className="text-sm text-slate-400">Manage your profile information and learning preferences</p>
      </div>

      <Card className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 text-white">
        {success && (
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Settings updated successfully!
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email Address" value={user.email} disabled className="bg-white/5 text-slate-400 border-white/10" />

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-purple-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="Undergrad">Undergrad</option>
              <option value="High School">High School</option>
              <option value="Middle School">Middle School</option>
              <option value="Grad Student">Grad Student</option>
              <option value="Professional">Professional</option>
              <option value="Educator">Educator</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <Input label="Primary Subject" value={primarySubject} onChange={(e) => setPrimarySubject(e.target.value)} />

          <div className="pt-2 flex justify-end">
            <Button type="submit" isLoading={isLoading} size="sm" className="gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone: Data & Account Deletion */}
      <Card className="p-6 sm:p-8 space-y-4 bg-red-950/20 border-red-500/20 text-white rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-red-400">Danger Zone: Account & Data Deletion</h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            In accordance with your privacy rights (including GDPR and CCPA), you may permanently delete your account
            and purge all associated study materials, uploaded documents, generated flashcards, and quiz records from
            our systems. This action is permanent and cannot be undone.
          </p>
        </div>

        {deleteError && (
          <div className="p-3 bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-semibold rounded-xl">
            {deleteError}
          </div>
        )}

        <div className="pt-2 space-y-3">
          <p className="text-xs text-slate-300">
            To proceed, type <span className="font-mono font-bold text-red-300">DELETE</span> below:
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder='Type "DELETE"'
              className="bg-white/5 border-red-500/30 text-white placeholder-slate-500 max-w-xs focus:border-red-500"
            />
            <Button
              type="button"
              variant="outline"
              disabled={confirmText !== 'DELETE' || isDeleting}
              onClick={handleDeleteAccount}
              className="bg-red-600/20 hover:bg-red-600 text-red-200 hover:text-white border-red-500/40 font-semibold transition"
            >
              {isDeleting ? 'Deleting...' : 'Permanently Delete Account'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
