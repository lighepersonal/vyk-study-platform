'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Layers,
  RotateCw,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Trophy,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function FlashcardsClient({
  initialCards,
  currentUserId,
  userRole,
}: {
  initialCards: any[];
  currentUserId?: string;
  userRole?: string;
}) {
  const router = useRouter();
  const [cards, setCards] = useState<any[]>(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isOwner =
    cards.length === 0 ||
    cards.some((c) => c.userId === currentUserId || !c.userId) ||
    userRole === 'ADMIN';

  const total = cards.length;
  // Derived strictly from actual card states - mathematically cannot exceed total!
  const masteredCount = cards.filter((c) => c.status === 'MASTERED').length;
  const learningCount = cards.filter((c) => c.status === 'LEARNING').length;
  const newCount = cards.filter((c) => c.status === 'NEW' || !c.status).length;
  const currentCard = cards[currentIndex];

  const handleReview = useCallback(
    async (result: 'KNOW' | 'LEARNING') => {
      if (!currentCard || isCompleted) return;

      const newStatus = result === 'KNOW' ? 'MASTERED' : 'LEARNING';
      setCards((prev) =>
        prev.map((c, idx) => (idx === currentIndex ? { ...c, status: newStatus } : c))
      );

      setIsFlipped(false);

      try {
        fetch('/api/flashcards/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cardId: currentCard.id, result }),
        }).catch(console.error);
      } catch (err) {
        console.error('Review error:', err);
      }

      if (currentIndex < total - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setIsCompleted(true);
      }
    },
    [currentCard, currentIndex, total, isCompleted]
  );

  const handleGenerateMore = async () => {
    setIsGeneratingMore(true);
    setToastMessage(null);

    try {
      const topicHint = currentCard?.topic || cards[0]?.topic || 'General';
      const documentId = currentCard?.documentId || cards[0]?.documentId || undefined;
      const lessonId = currentCard?.lessonId || cards[0]?.lessonId || undefined;

      const res = await fetch('/api/flashcards/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: 10,
          topic: topicHint,
          documentId,
          lessonId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to generate flashcards');

      const newCards = data.flashcards || [];
      if (newCards.length > 0) {
        setCards((prev) => [...prev, ...newCards]);
        setToastMessage(`✨ Added ${newCards.length} new flashcards to your deck!`);
        setIsCompleted(false);
        setTimeout(() => setToastMessage(null), 5000);
      } else {
        setToastMessage('AI generated new cards. Refreshing deck...');
        router.refresh();
      }
    } catch (err: any) {
      console.error('Generate more error:', err);
      setToastMessage(err.message || 'Failed to generate more flashcards.');
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setIsGeneratingMore(false);
    }
  };

  const handleRestartDeck = () => {
    setIsCompleted(false);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handlePracticeUnmastered = () => {
    const unmastered = cards.filter((c) => c.status !== 'MASTERED');
    if (unmastered.length > 0) {
      setCards(unmastered);
      setIsCompleted(false);
      setCurrentIndex(0);
      setIsFlipped(false);
    }
  };

  // Keyboard shortcut support: Space (flip), D (didn't know), K (knew it)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleReview('LEARNING');
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        handleReview('KNOW');
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        setIsFlipped(false);
        setCurrentIndex((prev) => prev - 1);
      } else if (e.key === 'ArrowRight' && currentIndex < total - 1) {
        e.preventDefault();
        setIsFlipped(false);
        setCurrentIndex((prev) => prev + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleReview, currentIndex, total]);

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Active Recall Flashcards</h1>
          <p className="text-sm text-slate-400">Test memory retention with spaced recall practice</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {isOwner && (
            <button
              onClick={handleGenerateMore}
              disabled={isGeneratingMore}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-bold transition-all"
              title="Ask AI to generate 10 more flashcards"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isGeneratingMore ? 'Generating...' : '+ Ask AI for 10 More'}
            </button>
          )}
          <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3.5 py-1.5 rounded-full text-xs font-bold">
            <Trophy className="w-4 h-4 text-emerald-400" />
            {masteredCount} of {total} Mastered
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold flex items-center justify-between shadow-lg">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-blue-400 hover:text-white font-bold ml-2">✕</button>
        </div>
      )}

      {cards.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-dashed border-white/10 bg-[#13141b]">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No flashcard decks yet</h3>
            <p className="text-xs text-slate-400 mt-1">
              Generate a flashcard deck from your uploaded material using the Create menu.
            </p>
          </div>
        </Card>
      ) : isCompleted ? (
        /* Deck Completed View */
        <Card className="p-8 sm:p-10 text-center space-y-6 bg-[#13141b] border-white/10 rounded-3xl text-white shadow-2xl">
          <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
            <Trophy className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Deck Completed! 🎉</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              You've reviewed all <span className="text-white font-bold">{total}</span> cards in this session.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#181924] border border-white/10 max-w-md mx-auto space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-400">Session Mastery</span>
              <span className="text-emerald-400 font-bold">{Math.round((masteredCount / (total || 1)) * 100)}%</span>
            </div>
            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.round((masteredCount / (total || 1)) * 100)}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-bold text-center">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                <span>{masteredCount} Mastered</span>
              </div>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/20">
                <span>{learningCount} Learning</span>
              </div>
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20">
                <span>{newCount} Unfamiliar</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={handleRestartDeck} variant="outline" size="sm" className="gap-2 border-white/10 text-slate-300 hover:text-white">
              <RotateCw className="w-4 h-4" />
              Restart Deck
            </Button>

            {masteredCount < total && (
              <Button onClick={handlePracticeUnmastered} size="sm" className="gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold">
                Review Unmastered ({total - masteredCount})
              </Button>
            )}

            {isOwner && (
              <Button
                onClick={handleGenerateMore}
                isLoading={isGeneratingMore}
                size="sm"
                className="gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg shadow-blue-600/25"
              >
                <Sparkles className="w-4 h-4" />
                + Ask AI for 10 More Cards
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* Progress Header */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
            <span>Card {currentIndex + 1} of {total}</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-[11px] font-mono">Use keys [Space], [D], [K]</span>
              <Badge variant="unfamiliar">{currentCard?.topic || 'Unfamiliar'}</Badge>
            </div>
          </div>

          {/* Stacked Obsidian Cards Component (Screen 5 matching screenshot) */}
          <div className="relative pt-3">
            {/* Background stack layer 2 */}
            <div className="absolute top-0 inset-x-6 h-full bg-[#0e0f16] border border-white/[0.04] rounded-3xl -z-20 transform scale-[0.96]" />
            {/* Background stack layer 1 */}
            <div className="absolute top-1.5 inset-x-3 h-full bg-[#13141d] border border-white/[0.06] rounded-3xl -z-10 transform scale-[0.98]" />

            {/* Foreground Main Card */}
            {currentCard && (
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="relative bg-[#181924] border border-white/10 rounded-3xl p-8 sm:p-12 min-h-[380px] flex flex-col justify-between items-center text-center shadow-2xl shadow-black/60 cursor-pointer hover:border-white/20 transition-all select-none group"
              >
                {/* Top card row */}
                <div className="w-full flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-400 uppercase tracking-wider text-[11px]">
                    {isFlipped ? 'Answer / Solution' : 'Question / Concept'}
                  </span>
                  <Badge variant={currentCard.status === 'MASTERED' ? 'mastered' : isFlipped ? 'familiar' : 'unfamiliar'}>
                    {currentCard.status === 'MASTERED' ? 'Mastered' : isFlipped ? 'Familiar' : 'Unfamiliar'}
                  </Badge>
                </div>

                {/* Center Content */}
                <div className="my-auto py-6 px-2">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight leading-relaxed max-w-xl">
                    {isFlipped ? currentCard.back : currentCard.front}
                  </h2>
                </div>

                {/* Bottom Card Prompt */}
                <div className="text-xs text-slate-400 font-medium tracking-wide flex items-center justify-center gap-1.5 group-hover:text-slate-200 transition-colors">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Click to flip <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300">space</kbd></span>
                </div>
              </div>
            )}
          </div>

          {/* Action Response Buttons (Screen 5 exact buttons) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              onClick={() => handleReview('LEARNING')}
              className="w-full py-4 px-6 rounded-2xl bg-rose-950/40 hover:bg-rose-900/50 active:bg-rose-900/70 border border-rose-500/30 text-rose-300 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-950/20 transition-all"
            >
              <span className="text-rose-400 font-black text-base">✕</span>
              <span>I didn't know it</span>
              <kbd className="ml-1 px-2 py-0.5 rounded bg-rose-900/60 border border-rose-500/30 text-xs font-mono text-rose-200">
                D
              </kbd>
            </button>

            <button
              onClick={() => handleReview('KNOW')}
              className="w-full py-4 px-6 rounded-2xl bg-emerald-950/40 hover:bg-emerald-900/50 active:bg-emerald-900/70 border border-emerald-500/30 text-emerald-300 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20 transition-all"
            >
              <span className="text-emerald-400 font-black text-base">✓</span>
              <span>I knew it</span>
              <kbd className="ml-1 px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-500/30 text-xs font-mono text-emerald-200">
                K
              </kbd>
            </button>
          </div>

          {/* Navigation Arrows */}
          <div className="flex items-center justify-between pt-2 border-t border-white/5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex((prev) => prev - 1);
              }}
              className="gap-2 border-white/10 text-slate-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Card
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={currentIndex === total - 1}
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex((prev) => prev + 1);
              }}
              className="gap-2 border-white/10 text-slate-300 hover:text-white"
            >
              Next Card
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
