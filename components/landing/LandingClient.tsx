'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Upload, FileText, Youtube, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { CreateModal } from '@/components/create/CreateModal';

export function LandingClient({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultMode, setDefaultMode] = useState('upload');

  const openModal = (mode: string) => {
    setDefaultMode(mode);
    setIsOpen(true);
  };

  return (
    <>
      <div className="bg-[#13141b] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl shadow-black/50 space-y-6 text-left">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-400" />
              Try Ingestion Instant Preview
            </h3>
            <p className="text-xs text-slate-400">
              Drop files, paste notes, or add YouTube links to generate study materials with vyk.
            </p>
          </div>
          <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-bold border border-blue-500/20">
            Real Data Pipeline
          </span>
        </div>

        {/* Dropzone & Quick Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => openModal('upload')}
            className="p-5 rounded-2xl border border-white/10 hover:border-blue-500/50 bg-[#181924] hover:bg-[#202230] transition-all text-left space-y-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-sm block">Drop PDF / DOCX / TXT</span>
              <span className="text-xs text-slate-400">Real text extraction</span>
            </div>
          </button>

          <button
            onClick={() => openModal('paste')}
            className="p-5 rounded-2xl border border-white/10 hover:border-emerald-500/50 bg-[#181924] hover:bg-[#202230] transition-all text-left space-y-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-sm block">Paste Study Notes</span>
              <span className="text-xs text-slate-400">Instant AI lesson builder</span>
            </div>
          </button>

          <button
            onClick={() => openModal('youtube')}
            className="p-5 rounded-2xl border border-white/10 hover:border-rose-500/50 bg-[#181924] hover:bg-[#202230] transition-all text-left space-y-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Youtube className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-sm block">YouTube Video Link</span>
              <span className="text-xs text-slate-400">Real transcript extraction</span>
            </div>
          </button>
        </div>

        {/* Real Output Indicators */}
        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
            <span>Generates 📖 Lessons • 📝 Quizzes • 🧠 Flashcards • ✍️ Homework</span>
          </div>

          <Link
            href={user ? '/dashboard' : '/login'}
            className="font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 hover:underline"
          >
            Open Full Dashboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <CreateModal isOpen={isOpen} onClose={() => setIsOpen(false)} defaultMode={defaultMode} />
    </>
  );
}
