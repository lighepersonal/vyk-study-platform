'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, LogOut, User as UserIcon, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreateModal } from '@/components/create/CreateModal';

export function TopNav({ user }: { user?: { name: string; email: string } | null }) {
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <>
      <header className="h-16 bg-[#0c0d12]/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-20 px-6 flex items-center justify-between ml-0 md:ml-64">
        {/* Left Welcome message */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline uppercase tracking-wider">
            Workspace
          </span>
          <span className="text-slate-700 hidden sm:inline">•</span>
          <span className="text-sm font-semibold text-slate-200">
            Welcome back, {user?.name || 'Student'}!
          </span>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsCreateOpen(true)}
            size="sm"
            className="gap-2 bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30"
          >
            <Plus className="w-4 h-4" />
            Create
          </Button>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-white/10">
            <div className="w-8 h-8 rounded-full bg-white/10 text-white border border-white/10 flex items-center justify-center font-bold text-xs">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              title="Sign Out"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Universal Create Modal */}
      <CreateModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </>
  );
}
