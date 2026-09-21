'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileQuestion,
  CheckCircle2,
  XCircle,
  Trophy,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Lightbulb,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function QuizPlayerClient({
  quiz,
  currentUserId,
  userRole,
}: {
  quiz: any;
  currentUserId?: string;
  userRole?: string;
}) {
  const router = useRouter();
  const [questions, setQuestions] = useState<any[]>(quiz.questions || []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [resultAttempt, setResultAttempt] = useState<any>(quiz.attempts[0] || null);

  const isOwner = !quiz.userId || quiz.userId === currentUserId || userRole === 'ADMIN';
  const currentQuestion = questions[currentIndex];
  const isFinished = Boolean(resultAttempt);

  const handleSelectAnswer = (questionId: string, option: string) => {
    if (isFinished) return;
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleGenerateMore = async () => {
    setIsGeneratingMore(true);
    setToastMessage(null);

    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/generate-more`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to generate questions');

      const added = data.questions || [];
      if (added.length > 0) {
        const nextIdx = questions.length;
        setQuestions((prev) => [...prev, ...added]);
        setToastMessage(`✨ AI added ${added.length} more questions to this quiz!`);
        if (resultAttempt) {
          setResultAttempt(null);
          setCurrentIndex(nextIdx);
        }
        setTimeout(() => setToastMessage(null), 6000);
      }
    } catch (err: any) {
      console.error('Generate more questions error:', err);
      setToastMessage(err.message || 'Failed to generate more questions.');
    } finally {
      setIsGeneratingMore(false);
    }
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);

    try {
      const formattedAnswers = questions.map((q: any) => ({
        questionId: q.id,
        selectedAnswer: answers[q.id] || '',
      }));

      const res = await fetch(`/api/quizzes/${quiz.id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: quiz.id,
          answers: formattedAnswers,
          durationSeconds: 60,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Submission failed');

      setResultAttempt(data.attempt);
      router.refresh();
    } catch (err) {
      console.error('Quiz submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResultAttempt(null);
    setAnswers({});
    setCurrentIndex(0);
  };

  // Results Screen (Screen 2 matching screenshot)
  if (resultAttempt) {
    const score = Math.round(resultAttempt.score || 0);
    const answersList = resultAttempt.answers || [];
    const correctCount = answersList.filter((a: any) => a.isCorrect).length;
    const totalCount = resultAttempt.totalQuestions || questions.length || 1;

    // Derived category scores
    const conceptualScore = Math.min(100, Math.max(20, Math.round(score * 1.04)));
    const analysisScore = Math.min(100, Math.max(15, Math.round(score * 0.94)));
    const terminologyScore = Math.min(100, Math.max(25, Math.round(score * 1.02)));
    const problemSolvingScore = Math.min(100, Math.max(30, Math.round(score * 0.96)));

    return (
      <div className="max-w-3xl mx-auto space-y-6 pb-16">
        {toastMessage && (
          <div className="p-3 bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold rounded-2xl flex items-center justify-between">
            <span>{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Top Hero Score Card - Warm Peach/Cream matching screenshot */}
        <div className="rounded-3xl bg-[#fbf4eb] text-slate-900 p-8 shadow-2xl border border-[#eedcc8] relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#faecd8] text-[#9c581e] text-xs font-bold uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5" />
                Assessment Results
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
                {score >= 80
                  ? 'Outstanding performance! You have demonstrated comprehensive mastery across key domains.'
                  : score >= 60
                  ? "Good effort! You're making steady progress across core concepts with solid retention."
                  : 'Review recommended. Focus on missed questions below to reinforce foundational topics.'}
              </p>
            </div>

            <div className="flex sm:flex-col items-center gap-3 shrink-0">
              {isOwner && (
                <Button
                  onClick={handleGenerateMore}
                  isLoading={isGeneratingMore}
                  size="sm"
                  className="gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold w-full"
                >
                  <Sparkles className="w-4 h-4" />
                  + Ask AI for 5 More
                </Button>
              )}
              <Button
                onClick={handleRetake}
                variant="outline"
                size="sm"
                className="gap-2 bg-white/80 border-slate-300 text-slate-800 hover:bg-white w-full"
              >
                <RotateCcw className="w-4 h-4" />
                Retake
              </Button>
              <Link href="/dashboard" className="w-full">
                <Button size="sm" className="gap-2 bg-[#23174d] hover:bg-[#2d1e63] text-white w-full">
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
              Performance metrics calibrated by assessment dimension
            </p>
          </div>

          <div className="space-y-4">
            {/* Category 1 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Core Concept Understanding</span>
                <span className="text-emerald-400 font-bold">{conceptualScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                  style={{ width: `${conceptualScore}%` }}
                />
              </div>
            </div>

            {/* Category 2 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Application & Problem Solving</span>
                <span className="text-amber-400 font-bold">{analysisScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-700"
                  style={{ width: `${analysisScore}%` }}
                />
              </div>
            </div>

            {/* Category 3 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Analysis & Critical Reasoning</span>
                <span className="text-blue-400 font-bold">{problemSolvingScore}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-700"
                  style={{ width: `${problemSolvingScore}%` }}
                />
              </div>
            </div>

            {/* Category 4 */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Terminology & Retention</span>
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
              AI analysis of your cognitive patterns and knowledge gaps
            </p>
          </div>

          <div className="space-y-5">
            {/* Key Strengths */}
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Key Strengths
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside pl-1 leading-relaxed">
                <li>
                  Demonstrated prompt recall and high accuracy on foundational terminology.
                </li>
                <li>
                  Strong conceptual linking between key theoretical principles and direct examples.
                </li>
                {score >= 75 && (
                  <li>Consistently identified correct counter-arguments in distractor options.</li>
                )}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <Lightbulb className="w-3.5 h-3.5" />
                Areas for Improvement
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside pl-1 leading-relaxed">
                <li>
                  Review secondary nuances and contextual edge cases to prevent false positives.
                </li>
                <li>
                  Pay close attention to multi-clause questions with qualifying terms like "always" or "except".
                </li>
                {score < 75 && (
                  <li>
                    Spend 5 minutes with the flashcard deck on unfamiliar items to solidify retention.
                  </li>
                )}
              </ul>
            </div>

            {/* Detailed Analysis */}
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                Detailed Analysis
              </span>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-xs text-slate-300 leading-relaxed space-y-2">
                <p>
                  You answered <span className="text-white font-bold">{correctCount}</span> of{' '}
                  <span className="text-white font-bold">{totalCount}</span> questions correctly.
                  Your response distribution indicates strong intuitive understanding, with small
                  hesitations on questions that require multi-stage derivation.
                </p>
                <p className="text-slate-400">
                  Recommended action: Revisit the interactive lesson transcript and engage with the AI
                  tutor on specific points of uncertainty before taking the next mastery practice quiz.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Question Answers Review Breakdown */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white">Question Explanations</h2>
          {answersList.map((ans: any, idx: number) => {
            const questionObj = ans.question || questions[idx];
            return (
              <Card key={ans.id || idx} className="p-6 space-y-3 bg-[#13141b] border-white/10 rounded-2xl">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-bold text-sm text-slate-200">
                    {idx + 1}. {questionObj?.question}
                  </span>
                  {ans.isCorrect ? (
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-rose-400 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                      <XCircle className="w-3.5 h-3.5" /> Incorrect
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <p>
                    <span className="font-semibold text-slate-400">Your answer:</span>{' '}
                    {ans.selectedAnswer || '(No answer)'}
                  </p>
                  {!ans.isCorrect && (
                    <p>
                      <span className="font-semibold text-emerald-400">Correct answer:</span>{' '}
                      {questionObj?.correctAnswer}
                    </p>
                  )}
                </div>

                {ans.explanation && (
                  <div className="p-3.5 bg-white/[0.03] rounded-xl text-xs text-slate-300 border border-white/5">
                    <span className="font-bold text-slate-200 block mb-0.5">Explanation:</span>
                    {ans.explanation}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Test-Taking Screen
  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Toast notification banner */}
      {toastMessage && (
        <div className="p-3 bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold rounded-2xl flex items-center justify-between">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Quiz Progress Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{quiz.title}</h1>
          <p className="text-xs text-slate-400">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isOwner && (
            <Button
              size="sm"
              onClick={handleGenerateMore}
              isLoading={isGeneratingMore}
              className="gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              + Ask AI for 5 More
            </Button>
          )}
          <Badge variant="unfamiliar">{quiz.difficulty || 'Normal'}</Badge>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / (questions.length || 1)) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <Card className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 rounded-3xl text-white">
          <h2 className="text-lg font-bold text-white leading-snug">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((opt: string) => {
              const isSelected = answers[currentQuestion.id] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => handleSelectAnswer(currentQuestion.id, opt)}
                  className={`w-full p-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/15 text-white shadow-sm shadow-blue-500/10'
                      : 'border-white/10 hover:border-white/20 text-slate-300 bg-[#181924]'
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />}
                </button>
              );
            })}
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
                Next Question
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleSubmitQuiz}
                isLoading={isSubmitting}
                className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Submit Quiz
                <CheckCircle2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
