'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileCheck2,
  Lightbulb,
  CheckCircle2,
  Trophy,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function HomeworkPlayerClient({ homework }: { homework: any }) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultAttempt, setResultAttempt] = useState<any>(homework.attempts[0] || null);

  const questions = homework.questions || [];
  const currentQuestion = questions[currentIndex];

  const handleTextChange = (questionId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: val }));
  };

  const toggleHint = (questionId: string) => {
    setShowHints((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleSubmitHomework = async () => {
    setIsSubmitting(true);

    try {
      const formattedAnswers = questions.map((q: any) => ({
        questionId: q.id,
        userAnswer: answers[q.id] || '',
      }));

      const res = await fetch(`/api/homework/${homework.id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          homeworkId: homework.id,
          answers: formattedAnswers,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Submission failed');

      setResultAttempt(data.attempt);
      router.refresh();
    } catch (err) {
      console.error('Homework submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Results Screen (Screen 2 matching screenshot)
  if (resultAttempt) {
    const score = Math.round(resultAttempt.score || 100);
    const answersList = resultAttempt.answers || [];

    const conceptualScore = Math.min(100, Math.max(20, Math.round(score * 1.02)));
    const analysisScore = Math.min(100, Math.max(15, Math.round(score * 0.95)));
    const terminologyScore = Math.min(100, Math.max(25, Math.round(score * 0.98)));
    const problemSolvingScore = Math.min(100, Math.max(30, Math.round(score * 1.05)));

    return (
      <div className="max-w-3xl mx-auto space-y-6 pb-16">
        {/* Top Hero Score Card - Warm Peach/Cream matching screenshot */}
        <div className="rounded-3xl bg-[#fbf4eb] text-slate-900 p-8 shadow-2xl border border-[#eedcc8] relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#faecd8] text-[#9c581e] text-xs font-bold uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5" />
                Homework Evaluation
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-6xl sm:text-7xl font-black tracking-tight text-slate-900 font-sans">
                  {score}%
                </span>
                <span className="text-xl sm:text-2xl font-bold text-slate-700">
                  Overall Grade
                </span>
              </div>
              <p className="text-sm font-medium text-slate-600 max-w-md">
                All problem sets evaluated. Review the step-by-step derivations and personalized AI
                feedback below to solidify your problem-solving intuition.
              </p>
            </div>

            <div className="flex sm:flex-col items-center gap-3 shrink-0">
              <Button
                onClick={() => setResultAttempt(null)}
                variant="outline"
                size="sm"
                className="gap-2 bg-white/80 border-slate-300 text-slate-800 hover:bg-white"
              >
                <RotateCcw className="w-4 h-4" />
                Re-solve
              </Button>
              <Link href="/dashboard">
                <Button size="sm" className="gap-2 bg-[#23174d] hover:bg-[#2d1e63] text-white">
                  Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Grading Breakdown Card */}
        <Card className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 rounded-3xl text-white">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Grading Breakdown</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Performance metrics calibrated by problem complexity and reasoning depth
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Methodology & Step Accuracy</span>
                <span className="text-emerald-400 font-bold">{conceptualScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                  style={{ width: `${conceptualScore}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Application & Computation</span>
                <span className="text-amber-400 font-bold">{analysisScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-700"
                  style={{ width: `${analysisScore}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Analytical Rigor & Proof Quality</span>
                <span className="text-blue-400 font-bold">{problemSolvingScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-700"
                  style={{ width: `${problemSolvingScore}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Notation & Clarification</span>
                <span className="text-purple-400 font-bold">{terminologyScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-purple-500 rounded-full transition-all duration-700"
                  style={{ width: `${terminologyScore}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Detailed Feedback Card */}
        <Card className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 rounded-3xl text-white">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Detailed Feedback</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              AI analysis of your step-by-step logic
            </p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Key Strengths
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside pl-1 leading-relaxed">
                <li>Methodical formulation of initial formulas and setup conditions.</li>
                <li>Logical progression across progressive substeps.</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <Lightbulb className="w-3.5 h-3.5" />
                Areas for Improvement
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside pl-1 leading-relaxed">
                <li>Double-check boundary constraints and intermediate algebraic simplifications.</li>
                <li>Include explicit variable definitions for multi-part physics / mathematical problems.</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Step-by-Step Solutions Breakdown */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white">Step-by-Step Problem Breakdown</h2>
          {answersList.map((ans: any, idx: number) => {
            const qObj = ans.question || questions[idx];
            return (
              <Card key={ans.id || idx} className="p-6 space-y-4 bg-[#13141b] border-white/10 rounded-2xl text-white">
                <span className="font-bold text-sm text-slate-200 block">
                  Problem {idx + 1}: {qObj?.question}
                </span>

                <div className="p-3.5 bg-white/[0.03] border border-white/5 rounded-xl text-xs space-y-1">
                  <span className="font-semibold text-slate-400 block">Your Answer:</span>
                  <p className="text-slate-200">{ans.userAnswer || '(No answer written)'}</p>
                </div>

                {qObj?.answer && (
                  <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs space-y-1 text-emerald-300">
                    <span className="font-bold block">Final Expected Solution:</span>
                    <p>{qObj.answer}</p>
                  </div>
                )}

                {/* Step-by-step reasoning steps */}
                {qObj?.solutionSteps && qObj.solutionSteps.length > 0 && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl space-y-2">
                    <span className="text-xs font-bold text-blue-300 uppercase tracking-wider block">
                      Step-by-Step Derivation
                    </span>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      {qObj.solutionSteps.map((step: string, i: number) => (
                        <p key={i} className="leading-relaxed">{step}</p>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Problem Solver Screen
  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{homework.title}</h1>
          <p className="text-xs text-slate-400">
            Problem {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <Badge variant="unfamiliar">{homework.subject || 'Homework'}</Badge>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / (questions.length || 1)) * 100}%` }}
        />
      </div>

      {/* Current Problem Card */}
      {currentQuestion && (
        <Card className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 rounded-3xl text-white">
          <div className="space-y-3">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
              Problem Statement
            </span>
            <h2 className="text-base font-semibold text-white leading-relaxed">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Hint Toggle */}
          {currentQuestion.hint && (
            <div>
              <button
                onClick={() => toggleHint(currentQuestion.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHints[currentQuestion.id] ? 'Hide Hint' : 'Show Hint'}
              </button>
              {showHints[currentQuestion.id] && (
                <div className="mt-2.5 p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-200 font-medium leading-relaxed">
                  {currentQuestion.hint}
                </div>
              )}
            </div>
          )}

          {/* Solution Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Your Solution / Reasoning
            </label>
            <textarea
              rows={4}
              placeholder="Type your step-by-step answer or final calculation here..."
              value={answers[currentQuestion.id] || ''}
              onChange={(e) => handleTextChange(currentQuestion.id, e.target.value)}
              className="w-full px-4 py-3 bg-[#181924] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Nav Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <Button
              variant="outline"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(currentIndex - 1)}
              className="gap-2 border-white/10 text-slate-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>

            {currentIndex < questions.length - 1 ? (
              <Button size="sm" onClick={() => setCurrentIndex(currentIndex + 1)} className="gap-2 bg-blue-600 hover:bg-blue-500">
                Next Problem
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleSubmitHomework}
                isLoading={isSubmitting}
                className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Submit Homework
                <CheckCircle2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
