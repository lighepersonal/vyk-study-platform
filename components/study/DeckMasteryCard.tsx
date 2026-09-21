'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Layers,
  Sparkles,
  FileQuestion,
  FileCheck2,
  CalendarCheck,
  ArrowLeft,
} from 'lucide-react';
import { Card } from '@/components/ui/card';

interface DeckMasteryCardProps {
  title?: string;
  creator?: string;
  totalTerms?: number;
  unfamiliar?: number;
  learning?: number;
  familiar?: number;
  mastered?: number;
  backHref?: string;
  backLabel?: string;
}

export function DeckMasteryCard({
  title = 'Psychopathology & Mental Disorders',
  creator = 'Student',
  totalTerms = 80,
  unfamiliar = 63,
  learning = 2,
  familiar = 6,
  mastered = 9,
  backHref = '/folders',
  backLabel = 'Psychopathology & Mental Disorders - General',
}: DeckMasteryCardProps) {
  const total = totalTerms || unfamiliar + learning + familiar + mastered || 1;
  const masteredPercent = Math.round((mastered / total) * 100);

  const unfamiliarPct = (unfamiliar / total) * 100;
  const learningPct = (learning / total) * 100;
  const familiarPct = (familiar / total) * 100;
  const masteredPct = (mastered / total) * 100;

  return (
    <Card className="p-6 sm:p-8 bg-[#13141b] border-white/10 rounded-3xl text-white space-y-8 shadow-2xl relative overflow-hidden">
      {/* Top Header & Breadcrumb */}
      <div className="space-y-3">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </Link>
        )}

        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {title}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            By {creator} • {total} terms
          </p>
        </div>
      </div>

      {/* 4 Colored Mastery Rows (Screen 3 matching screenshot) */}
      <div className="space-y-3">
        {/* Unfamiliar Row (Red) */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 hover:border-rose-500/40 transition-all">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
            <span className="text-sm font-bold text-rose-300">Unfamiliar</span>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/30">
            {unfamiliar}
          </span>
        </div>

        {/* Learning Row (Amber) */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 hover:border-amber-500/40 transition-all">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <span className="text-sm font-bold text-amber-300">Learning</span>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30">
            {learning}
          </span>
        </div>

        {/* Familiar Row (Blue) */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-blue-500/10 border border-blue-500/25 hover:border-blue-500/40 transition-all">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
            <span className="text-sm font-bold text-blue-300">Familiar</span>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-500/20 text-blue-300 border border-blue-500/30">
            {familiar}
          </span>
        </div>

        {/* Mastered Row (Green) */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 hover:border-emerald-500/40 transition-all">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <span className="text-sm font-bold text-emerald-300">Mastered</span>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            {mastered}
          </span>
        </div>
      </div>

      {/* Your Path to Mastery Progress Bar */}
      <div className="space-y-2.5 pt-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-400 uppercase tracking-wider">Your path to mastery</span>
          <span className="text-emerald-400 font-bold">{masteredPercent}% Mastered</span>
        </div>

        {/* Multi-segment segmented mastery progress bar */}
        <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden flex border border-white/5 p-0.5 gap-0.5">
          {masteredPct > 0 && (
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${masteredPct}%` }}
              title={`Mastered: ${mastered}`}
            />
          )}
          {familiarPct > 0 && (
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${familiarPct}%` }}
              title={`Familiar: ${familiar}`}
            />
          )}
          {learningPct > 0 && (
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${learningPct}%` }}
              title={`Learning: ${learning}`}
            />
          )}
          {unfamiliarPct > 0 && (
            <div
              className="h-full bg-rose-500/80 rounded-full transition-all duration-500"
              style={{ width: `${unfamiliarPct}%` }}
              title={`Unfamiliar: ${unfamiliar}`}
            />
          )}
        </div>
      </div>

      {/* Study Activity Icon Dock (Screen 3 matching screenshot dock) */}
      <div className="pt-4 border-t border-white/10">
        <span className="block text-center text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Study Modes
        </span>

        <div className="p-2.5 bg-[#181924]/90 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-around gap-1 sm:gap-2 max-w-xl mx-auto shadow-xl">
          <Link
            href="/lessons"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-all group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Lesson</span>
          </Link>

          <Link
            href="/flashcards"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-all group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Flashcards</span>
          </Link>

          <Link
            href="/study"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-all group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Practice</span>
          </Link>

          <Link
            href="/quizzes"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-all group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
              <FileQuestion className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Quiz</span>
          </Link>

          <Link
            href="/homework"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-all group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Homework</span>
          </Link>

          <Link
            href="/exams"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition-all group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">Exam</span>
          </Link>
        </div>
      </div>
    </Card>
  );
}
