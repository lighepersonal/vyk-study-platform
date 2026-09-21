'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Upload,
  FileText,
  Youtube,
  CheckCircle2,
  AlertCircle,
  Bug,
  Loader2,
  BookOpen,
  FileQuestion,
  Layers,
  FileCheck2,
} from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: string;
}

export interface ResultDocument {
  id: string;
  name: string;
  sourceType: string;
  size?: number;
  extractedText?: string;
  status: string;
  errorMessage?: string | null;
  totalLessons?: number;
  totalQuestions?: number;
  totalFlashcards?: number;
  totalHomework?: number;
  _count?: {
    lessons: number;
    quizzes: number;
    homework: number;
    flashcards: number;
  };
  lessons?: any[];
  quizzes?: any[];
  flashcards?: any[];
}

export function CreateModal({ isOpen, onClose, defaultMode = 'menu' }: CreateModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>(defaultMode);
  const [statusStage, setStatusStage] = useState<string>('idle');
  const [error, setError] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);
  const [resultDoc, setResultDoc] = useState<ResultDocument | null>(null);

  // Track active request ID to cancel asynchronous progress timers on error
  const activeRequestRef = useRef<number>(0);

  // Input states
  const [file, setFile] = useState<File | null>(null);
  const [textTitle, setTextTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [confirmedRights, setConfirmedRights] = useState(false);

  const resetForm = () => {
    activeRequestRef.current = 0;
    setActiveTab('menu');
    setStatusStage('idle');
    setError(null);
    setFile(null);
    setTextTitle('');
    setTextContent('');
    setYtUrl('');
    setConfirmedRights(false);
    setResultDoc(null);
    setShowDebug(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const runProgressStages = async (reqId: number) => {
    setStatusStage('Uploading...');
    await new Promise((r) => setTimeout(r, 400));
    if (activeRequestRef.current !== reqId) return;

    setStatusStage('Reading notes...');
    await new Promise((r) => setTimeout(r, 500));
    if (activeRequestRef.current !== reqId) return;

    setStatusStage('Analyzing material with vyk AI...');
    await new Promise((r) => setTimeout(r, 600));
    if (activeRequestRef.current !== reqId) return;

    setStatusStage('Generating lessons, quizzes & active recall...');
  };

  // 1. File Upload handler
  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setError('Please select a file to upload');
    if (!confirmedRights) return setError('Please confirm you have the legal right and permissions to upload this content.');

    const reqId = ++activeRequestRef.current;
    setError(null);
    setResultDoc(null);
    runProgressStages(reqId);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      if (activeRequestRef.current === reqId) {
        setStatusStage('Ready');
        setResultDoc(data.document);
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      activeRequestRef.current = 0;
      setError(err.message || 'Processing failed');
      setStatusStage('failed');
    }
  };

  // 2. Paste Text handler
  const handlePasteText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textTitle || !textContent) return setError('Please fill in title and text content');
    if (!confirmedRights) return setError('Please confirm you have the legal right and permissions to upload this content.');

    const reqId = ++activeRequestRef.current;
    setError(null);
    setResultDoc(null);
    runProgressStages(reqId);

    try {
      const res = await fetch('/api/documents/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: textTitle,
          text: textContent,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save text');

      if (activeRequestRef.current === reqId) {
        setStatusStage('Ready');
        setResultDoc(data.document);
      }
    } catch (err: any) {
      console.error('Paste text error:', err);
      activeRequestRef.current = 0;
      setError(err.message || 'Processing failed');
      setStatusStage('failed');
    }
  };

  // 3. YouTube handler
  const handleYouTube = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ytUrl) return setError('Please enter a YouTube URL');
    if (!confirmedRights) return setError('Please confirm you have the legal right and permissions to process this content.');

    const reqId = ++activeRequestRef.current;
    setError(null);
    setResultDoc(null);
    runProgressStages(reqId);

    try {
      const res = await fetch('/api/documents/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: ytUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to process YouTube link');

      if (activeRequestRef.current === reqId) {
        setStatusStage('Ready');
        setResultDoc(data.document);
      }
    } catch (err: any) {
      console.error('YouTube error:', err);
      activeRequestRef.current = 0;
      setError(err.message || 'Transcript unavailable for this video.');
      setStatusStage('failed');
    }
  };

  const isProcessing =
    !error &&
    statusStage !== 'idle' &&
    statusStage !== 'Ready' &&
    statusStage !== 'failed';

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Create Learning Material">
      {/* Top Warning Banner for pre-submission validation */}
      {error && statusStage !== 'failed' && (
        <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-semibold rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Progress Status Display */}
      {isProcessing && (
        <div className="py-12 text-center space-y-4">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto" />
          <div className="space-y-1">
            <h4 className="font-bold text-white text-base">{statusStage}</h4>
            <p className="text-xs text-slate-400">Processing material and building AI activities...</p>
          </div>
        </div>
      )}

      {/* Result Display */}
      {statusStage === 'Ready' && resultDoc && (
        <div className="space-y-6 py-2">
          <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-4 text-white">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Your study material is ready!
            </div>
            <p className="text-xs text-slate-300">
              Source: <span className="font-semibold text-white">{resultDoc.name}</span> ({resultDoc.sourceType})
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {/* Lessons */}
              <div className="bg-[#181924] p-3 rounded-xl border border-white/10 text-center">
                <span className="block text-xl font-black text-white">
                  📖 {resultDoc.totalLessons ?? resultDoc._count?.lessons ?? 1}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Lessons</span>
              </div>

              {/* Quiz Questions */}
              <div className="bg-[#181924] p-3 rounded-xl border border-white/10 text-center">
                <span className="block text-xl font-black text-amber-400">
                  📝 {resultDoc.totalQuestions ?? (resultDoc._count?.quizzes ? resultDoc._count.quizzes * 12 : 12)}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Questions</span>
              </div>

              {/* Flashcards */}
              <div className="bg-[#181924] p-3 rounded-xl border border-white/10 text-center">
                <span className="block text-xl font-black text-blue-400">
                  🧠 {resultDoc.totalFlashcards ?? resultDoc._count?.flashcards ?? 20}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Flashcards</span>
              </div>

              {/* Homework */}
              <div className="bg-[#181924] p-3 rounded-xl border border-white/10 text-center">
                <span className="block text-xl font-black text-purple-400">
                  📐 {resultDoc.totalHomework ?? resultDoc._count?.homework ?? 1}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Problem Set</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <Button
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
              onClick={() => {
                handleClose();
                router.push('/lessons');
                router.refresh();
              }}
            >
              Open Lessons
            </Button>
            <Button
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
              onClick={() => {
                handleClose();
                router.push('/quizzes');
                router.refresh();
              }}
            >
              Take Quiz
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
              onClick={() => {
                handleClose();
                router.push('/flashcards');
                router.refresh();
              }}
            >
              Flashcards
            </Button>
            <Button
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
              onClick={() => {
                handleClose();
                router.push('/homework');
                router.refresh();
              }}
            >
              Homework
            </Button>
          </div>

          {/* Development Debug View Button */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => setShowDebug(!showDebug)}
              className="text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1"
            >
              <Bug className="w-3.5 h-3.5" />
              {showDebug ? 'Hide Dev Debug View' : 'Inspect Dev Debug Metadata'}
            </button>
          </div>

          {showDebug && (
            <div className="p-3 bg-black/60 text-slate-300 font-mono text-[11px] rounded-xl space-y-1 border border-white/10">
              <p><span className="text-blue-400">Document ID:</span> {resultDoc.id}</p>
              <p><span className="text-blue-400">Source Type:</span> {resultDoc.sourceType}</p>
              <p><span className="text-blue-400">Status:</span> {resultDoc.status}</p>
              <p><span className="text-blue-400">Lessons Generated:</span> {resultDoc.totalLessons || resultDoc._count?.lessons || 0}</p>
              <p><span className="text-blue-400">Quiz Questions Generated:</span> {resultDoc.totalQuestions || 0}</p>
              <p><span className="text-blue-400">Flashcards Generated:</span> {resultDoc.totalFlashcards || resultDoc._count?.flashcards || 0}</p>
              <p><span className="text-blue-400">Homework Problem Sets:</span> {resultDoc.totalHomework || resultDoc._count?.homework || 0}</p>
            </div>
          )}
        </div>
      )}

      {/* Failure State Display */}
      {statusStage === 'failed' && (
        <div className="py-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-white text-lg">Couldn't process your material</h4>
            <p className="text-xs text-rose-400 max-w-sm mx-auto font-medium">
              Reason: {error || 'Unable to extract content.'}
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusStage('idle');
                setError(null);
              }}
              className="border-white/10 text-slate-300 hover:text-white"
            >
              Try Again
            </Button>
            <Button
              size="sm"
              onClick={() => {
                resetForm();
                setActiveTab('menu');
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white"
            >
              Choose Another Source
            </Button>
          </div>
        </div>
      )}

      {/* Main Option Menu: Clean, focused exclusively on real source imports */}
      {!isProcessing && statusStage === 'idle' && activeTab === 'menu' && (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Import Source Material</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => setActiveTab('upload')}
              className="p-4 rounded-2xl border border-white/10 hover:border-blue-500/50 bg-[#181924] hover:bg-[#1d1f2d] text-left transition-all group flex flex-col justify-between h-28"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-all border border-blue-500/20">
                <Upload className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold text-white text-sm block">Upload Notes</span>
                <span className="text-xs text-slate-400">PDF, DOCX, TXT</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('paste')}
              className="p-4 rounded-2xl border border-white/10 hover:border-blue-500/50 bg-[#181924] hover:bg-[#1d1f2d] text-left transition-all group flex flex-col justify-between h-28"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-all border border-emerald-500/20">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold text-white text-sm block">Paste Text</span>
                <span className="text-xs text-slate-400">Raw notes & guides</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('youtube')}
              className="p-4 rounded-2xl border border-white/10 hover:border-blue-500/50 bg-[#181924] hover:bg-[#1d1f2d] text-left transition-all group flex flex-col justify-between h-28"
            >
              <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center group-hover:scale-110 transition-all border border-rose-500/20">
                <Youtube className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold text-white text-sm block">YouTube Link</span>
                <span className="text-xs text-slate-400">Real transcript AI</span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* 1. File Upload Tab */}
      {!isProcessing && statusStage === 'idle' && activeTab === 'upload' && (
        <form onSubmit={handleFileUpload} className="space-y-4">
          <div className="border-2 border-dashed border-white/15 rounded-2xl p-6 text-center hover:border-blue-500/50 transition-all bg-[#181924]">
            <Upload className="w-8 h-8 mx-auto text-blue-400 mb-2" />
            <p className="text-sm font-semibold text-white">Select study document</p>
            <p className="text-xs text-slate-400 mt-1">Supports PDF, DOCX, TXT (up to 25MB)</p>
            <input
              type="file"
              accept=".pdf,.docx,.doc,.txt,.md"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-4 text-xs mx-auto text-slate-400 block file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600/20 file:text-blue-300 hover:file:bg-blue-600/30 cursor-pointer"
            />
          </div>
          {file && (
            <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-xs text-blue-300 font-medium">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              Selected: {file.name} ({Math.round(file.size / 1024)} KB)
            </div>
          )}
          {/* Rights & Acceptable Use Confirmation */}
          <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1.5 text-left">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmedRights}
                onChange={(e) => setConfirmedRights(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500 shrink-0"
              />
              <span className="text-[11px] text-slate-300 leading-snug">
                I confirm that I own or have obtained all necessary rights to upload and process this content, and that this material complies with our{' '}
                <a href="/acceptable-use" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">
                  Acceptable Use Policy
                </a>{' '}
                and does not infringe any third-party copyright.
              </span>
            </label>
          </div>

          <div className="flex justify-between items-center pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setActiveTab('menu')} className="text-slate-400 hover:text-white">
              Back
            </Button>
            <Button type="submit" size="sm" disabled={!confirmedRights} className="bg-blue-600 hover:bg-blue-500 text-white font-bold disabled:opacity-50">
              Upload & Process
            </Button>
          </div>
        </form>
      )}

      {/* 2. Paste Text Tab */}
      {!isProcessing && statusStage === 'idle' && activeTab === 'paste' && (
        <form onSubmit={handlePasteText} className="space-y-4">
          <Input
            label="Document Title"
            placeholder="e.g. Photosynthesis Chapter Notes"
            value={textTitle}
            onChange={(e) => setTextTitle(e.target.value)}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Study Material Text
            </label>
            <textarea
              rows={6}
              placeholder="Paste your lecture notes, textbook excerpt, or study guide here..."
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#181924] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Rights & Acceptable Use Confirmation */}
          <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1.5 text-left">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmedRights}
                onChange={(e) => setConfirmedRights(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500 shrink-0"
              />
              <span className="text-[11px] text-slate-300 leading-snug">
                I confirm that I own or have obtained all necessary rights to process this content, and that this material complies with our{' '}
                <a href="/acceptable-use" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">
                  Acceptable Use Policy
                </a>{' '}
                and does not infringe any third-party copyright.
              </span>
            </label>
          </div>

          <div className="flex justify-between items-center pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setActiveTab('menu')} className="text-slate-400 hover:text-white">
              Back
            </Button>
            <Button type="submit" size="sm" disabled={!confirmedRights} className="bg-blue-600 hover:bg-blue-500 text-white font-bold disabled:opacity-50">
              Create Study Material
            </Button>
          </div>
        </form>
      )}

      {/* 3. YouTube Link Tab */}
      {!isProcessing && statusStage === 'idle' && activeTab === 'youtube' && (
        <form onSubmit={handleYouTube} className="space-y-4">
          <Input
            label="YouTube URL"
            placeholder="https://www.youtube.com/watch?v=..."
            value={ytUrl}
            onChange={(e) => setYtUrl(e.target.value)}
          />
          <p className="text-xs text-slate-400">
            Supports standard YouTube links, Shorts, and Share URLs. Transcripts are automatically extracted.
          </p>

          <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[11px] text-slate-300 leading-snug">
            <span className="font-semibold text-blue-300">Third-Party Platform Notice: </span>
            YouTube captions are extracted solely for your private, personal study assistance. vyk does not host or store video files. YouTube is a registered trademark of Google LLC; this service is not affiliated with or endorsed by Google LLC.
          </div>

          {/* Rights & Acceptable Use Confirmation */}
          <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1.5 text-left">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmedRights}
                onChange={(e) => setConfirmedRights(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500 shrink-0"
              />
              <span className="text-[11px] text-slate-300 leading-snug">
                I confirm that I am accessing this public material for personal educational study, and that this use complies with our{' '}
                <a href="/acceptable-use" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">
                  Acceptable Use Policy
                </a>.
              </span>
            </label>
          </div>

          <div className="flex justify-between items-center pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setActiveTab('menu')} className="text-slate-400 hover:text-white">
              Back
            </Button>
            <Button type="submit" size="sm" disabled={!confirmedRights} className="bg-blue-600 hover:bg-blue-500 text-white font-bold disabled:opacity-50">
              Import Transcript & Generate
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
