import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/session';
import { LandingClient } from '@/components/landing/LandingClient';
import { Footer } from '@/components/layout/Footer';
import {
  Sparkles,
  Zap,
  BookOpen,
  FileQuestion,
  Layers,
  FileText,
  Youtube,
  Upload,
  ArrowRight,
  ShieldCheck,
  Download,
  GraduationCap,
  Globe2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-[#0c0d12] text-slate-100 selection:bg-blue-600 selection:text-white flex flex-col justify-between font-sans">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#0c0d12]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-blue-600/30">
              v
            </div>
            <span className="font-black text-xl tracking-tight text-white">
              vyk
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/dashboard">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-400 hover:text-white transition-colors hidden sm:block"
                >
                  Sign In
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25">
                    Start for Free
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 text-center space-y-8">
          {/* Accent Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-wide shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>AI Note Taker & Study Platform</span>
          </div>

          {/* Oversized Bold Headline */}
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white leading-[1.08] max-w-4xl mx-auto">
            Fastest way to <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              learn anything
            </span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Turn your study notes, textbook PDFs, Word docs, and YouTube lectures into interactive lessons, practice quizzes, flashcards, and step-by-step activities with vyk.
          </p>

          {/* Action Callouts */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href={user ? '/dashboard' : '/signup'}>
              <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white gap-2 text-base px-8 py-6 rounded-2xl shadow-xl shadow-blue-600/30 font-bold">
                Start for Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>

            <Link href={user ? '/dashboard' : '/login'}>
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-white/10 text-slate-200 hover:text-white hover:bg-white/5 gap-2 text-base px-6 py-6 rounded-2xl font-semibold">
                <Globe2 className="w-5 h-5 text-blue-400" />
                Continue on Web
              </Button>
            </Link>
          </div>

          {/* Interactive Ingestion Hero Card */}
          <div className="pt-8 max-w-4xl mx-auto">
            <LandingClient user={user} />
          </div>
        </section>

        {/* Feature Grid */}
        <section className="max-w-6xl mx-auto px-6 py-20 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Everything you need to master your subjects
            </h2>
            <p className="text-slate-400 text-base max-w-xl mx-auto">
              Real content extraction and instant AI generation designed for peak retention.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-8 rounded-3xl bg-[#13141b] border border-white/10 shadow-2xl shadow-black/40 space-y-4 hover:border-blue-500/40 transition-all text-left">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-white">Upload Notes & Docs</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Drop in PDFs, DOCX documents, or raw text. Real text extraction creates structured study guides automatically.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#13141b] border border-white/10 shadow-2xl shadow-black/40 space-y-4 hover:border-blue-500/40 transition-all text-left">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center">
                <Youtube className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-white">YouTube Transcripts</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Paste any captioned YouTube lecture URL. vyk extracts the transcript and generates quizzes and flashcards.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#13141b] border border-white/10 shadow-2xl shadow-black/40 space-y-4 hover:border-blue-500/40 transition-all text-left">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-white">Interactive Activities</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Study with Socratic tutoring, practice multiple-choice quizzes, step-by-step homework sets, and active recall decks.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

