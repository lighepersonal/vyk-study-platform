'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, CheckCircle2, XCircle, ArrowRight, Play, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function StudyClient({ weakTopics }: { weakTopics: string[] }) {
  const router = useRouter();
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [sessionScore, setSessionScore] = useState({ correct: 0, total: 0 });

  const startSession = async () => {
    setIsLoading(true);

    try {
      const res = await fetch('/api/study/session', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to start session');

      setSessionId(data.sessionId);
      setQuestions(data.questions || []);
      setCurrentIndex(0);
      setIsSessionActive(true);
    } catch (err) {
      console.error('Session start error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const currentQuestion = questions[currentIndex];

  const handleAnswerSubmit = async (ans: string) => {
    if (feedback || !currentQuestion) return;
    setSelectedAnswer(ans);

    try {
      const res = await fetch('/api/study/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          selectedAnswer: ans,
          correctAnswer: currentQuestion.correctAnswer,
        }),
      });

      const data = await res.json();
      const isCorrect = Boolean(data.isCorrect);

      setFeedback({
        isCorrect,
        explanation: data.explanation || currentQuestion.explanation,
      });

      setSessionScore((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));
    } catch (err) {
      console.error('Answer evaluation error:', err);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setFeedback(null);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsSessionActive(false);
      router.refresh();
    }
  };

  // Start Screen
  if (!isSessionActive) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 pb-16">
        <div className="rounded-3xl p-8 sm:p-10 text-center space-y-6 bg-gradient-to-b from-[#180e36] via-[#100a26] to-[#0c0d12] border border-purple-900/40 text-white shadow-2xl shadow-purple-950/50">
          <div className="w-16 h-16 rounded-3xl bg-purple-500/20 border border-purple-500/30 text-purple-300 flex items-center justify-center mx-auto shadow-inner">
            <Sparkles className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Adaptive Practice Mode</h1>
            <p className="text-purple-200/70 text-sm max-w-md mx-auto leading-relaxed">
              Targeted active recall calibrated to your unfamiliar topics, missed quiz questions, and spaced retention gaps.
            </p>
          </div>

          {weakTopics.length > 0 && (
            <div className="p-4 bg-purple-950/40 border border-purple-500/20 rounded-2xl text-xs space-y-1 text-left max-w-md mx-auto">
              <span className="font-bold text-purple-300 uppercase tracking-wider block text-[11px]">Target Focus Areas</span>
              <p className="text-slate-200 font-medium">{weakTopics.join(', ')}</p>
            </div>
          )}

          {sessionScore.total > 0 && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-400">
              Last Session Result: {sessionScore.correct} / {sessionScore.total} Correct ({Math.round((sessionScore.correct / sessionScore.total) * 100)}%)
            </div>
          )}

          <Button
            onClick={startSession}
            isLoading={isLoading}
            size="lg"
            className="w-full sm:w-auto px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 text-base shadow-xl shadow-blue-600/30"
          >
            <Play className="w-5 h-5 fill-current" />
            Start Practice Session
          </Button>
        </div>
      </div>
    );
  }

  // Active Practice Question Screen (Screen 4 matching screenshot)
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Rich Violet Gradient Canvas */}
      <div className="bg-gradient-to-b from-[#180e36] via-[#100a26] to-[#0c0d12] border border-purple-900/30 rounded-3xl p-6 sm:p-10 text-white min-h-[540px] flex flex-col justify-between shadow-2xl shadow-purple-950/40 relative">
        {/* Top Header Row */}
        <div className="flex items-center justify-between pb-6 border-b border-purple-500/15">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300/60 block">
              Active Practice Mode
            </span>
            <span className="text-sm font-semibold text-slate-300">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <Badge variant="unfamiliar">Unfamiliar</Badge>
        </div>

        {/* Question Prompt */}
        <div className="py-8 space-y-3">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight leading-snug">
            {currentQuestion?.question}
          </h2>
          <p className="text-xs text-purple-200/50">
            {currentQuestion?.options ? 'Select the most accurate option below.' : 'Type your answer below.'}
          </p>
        </div>

        {/* Dark Purple Answer Container */}
        <div className="bg-[#23174d] border border-purple-500/25 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
          {currentQuestion?.options ? (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt: string) => {
                const isSelected = selectedAnswer === opt;
                let optionStyle = 'bg-[#1a113b] border-purple-500/20 text-slate-200 hover:border-purple-400/40 hover:bg-[#241752]';

                if (isSelected && !feedback) {
                  optionStyle = 'border-blue-500 bg-blue-500/20 text-white shadow-md shadow-blue-500/10';
                } else if (feedback && isSelected) {
                  optionStyle = feedback.isCorrect
                    ? 'border-emerald-500 bg-emerald-500/25 text-emerald-200'
                    : 'border-rose-500 bg-rose-500/25 text-rose-200';
                }

                return (
                  <button
                    key={opt}
                    onClick={() => {
                      if (!feedback) setSelectedAnswer(opt);
                    }}
                    disabled={Boolean(feedback)}
                    className={`w-full p-4 rounded-xl border text-left font-medium text-sm transition-all flex items-center justify-between ${optionStyle}`}
                  >
                    <span>{opt}</span>
                    {isSelected && !feedback && (
                      <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                    )}
                    {feedback && isSelected && (
                      feedback.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Type your structured answer..."
                value={selectedAnswer || ''}
                onChange={(e) => setSelectedAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && selectedAnswer && !feedback) {
                    handleAnswerSubmit(selectedAnswer);
                  }
                }}
                disabled={Boolean(feedback)}
                className="w-full px-4 py-3.5 bg-[#191038] border border-purple-500/30 rounded-xl text-sm text-white placeholder:text-purple-300/40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Instant Feedback Banner */}
          {feedback && (
            <div
              className={`p-4 rounded-xl text-xs space-y-1.5 border ${
                feedback.isCorrect
                  ? 'bg-emerald-950/40 text-emerald-200 border-emerald-500/30'
                  : 'bg-rose-950/40 text-rose-200 border-rose-500/30'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span>{feedback.isCorrect ? 'Correct! Strong recall.' : 'Needs review.'}</span>
              </div>
              <p className="leading-relaxed text-slate-300">{feedback.explanation}</p>
            </div>
          )}

          {/* Action Row with Glowing Submit Button */}
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-purple-300/40 font-medium">
              {feedback ? 'Review the explanation above' : 'Select an answer and click Submit'}
            </span>

            {!feedback ? (
              <Button
                onClick={() => {
                  if (selectedAnswer) handleAnswerSubmit(selectedAnswer);
                }}
                disabled={!selectedAnswer}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-7 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 gap-2 transition-all"
              >
                Submit
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleNextQuestion}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-7 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 gap-2 transition-all"
              >
                {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Practice'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
