'use client';

import React, { useState } from 'react';
import { Upload, FileText, Youtube, BookOpen, FileQuestion, FileCheck2, Layers } from 'lucide-react';
import { CreateModal } from '@/components/create/CreateModal';

export function DashboardClient() {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultMode, setDefaultMode] = useState('menu');

  const openModal = (mode: string) => {
    setDefaultMode(mode);
    setIsOpen(true);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => openModal('upload')}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/25 transition-all"
        >
          <Upload className="w-4 h-4" />
          Upload Notes
        </button>
        <button
          onClick={() => openModal('paste')}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#181924] hover:bg-[#202230] text-slate-200 font-semibold text-xs rounded-xl border border-white/10 transition-all"
        >
          <FileText className="w-4 h-4 text-blue-400" />
          Paste Text
        </button>
        <button
          onClick={() => openModal('youtube')}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#181924] hover:bg-[#202230] text-slate-200 font-semibold text-xs rounded-xl border border-white/10 transition-all"
        >
          <Youtube className="w-4 h-4 text-rose-400" />
          YouTube Link
        </button>
      </div>

      <CreateModal isOpen={isOpen} onClose={() => setIsOpen(false)} defaultMode={defaultMode} />
    </>
  );
}
