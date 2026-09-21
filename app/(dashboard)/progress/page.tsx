import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import {
  BarChart3,
  BookOpen,
  FileQuestion,
  FileCheck2,
  Layers,
  Flame,
  Clock,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function ProgressPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Real database metrics calculation
  const progress = await prisma.userProgress.findUnique({
    where: { userId: user.id },
  });

  const lessonsCompleted = await prisma.lesson.count({
    where: { userId: user.id, completedAt: { not: null } },
  });
  const totalLessons = await prisma.lesson.count({
    where: { userId: user.id },
  });

  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { userId: user.id },
    select: { score: true, totalQuestions: true },
  });
  const totalQuizQuestions = quizAttempts.reduce((acc, curr) => acc + curr.totalQuestions, 0);
  const quizAvg =
    quizAttempts.length > 0
      ? quizAttempts.reduce((acc, curr) => acc + curr.score, 0) / quizAttempts.length
      : 0;

  const homeworkAttempts = await prisma.homeworkAttempt.findMany({
    where: { userId: user.id },
    select: { score: true, totalQuestions: true },
  });
  const totalHwQuestions = homeworkAttempts.reduce((acc, curr) => acc + curr.totalQuestions, 0);
  const homeworkAvg =
    homeworkAttempts.length > 0
      ? homeworkAttempts.reduce((acc, curr) => acc + curr.score, 0) / homeworkAttempts.length
      : 0;

  const masteredFlashcards = await prisma.flashcard.count({
    where: { userId: user.id, status: 'MASTERED' },
  });
  const totalFlashcards = await prisma.flashcard.count({
    where: { userId: user.id },
  });

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Progress & Analytics</h1>
        <p className="text-sm text-slate-400">Live database metrics for accuracy rates, study streak, and topic mastery</p>
      </div>

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 space-y-2 bg-[#13141b] border-white/10 text-white">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Lessons Completed</span>
            <BookOpen className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">
            {lessonsCompleted} <span className="text-sm font-normal text-slate-400">/ {totalLessons}</span>
          </p>
        </Card>

        <Card className="p-5 space-y-2 bg-[#13141b] border-white/10 text-white">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Questions Answered</span>
            <FileQuestion className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{totalQuizQuestions + totalHwQuestions}</p>
        </Card>

        <Card className="p-5 space-y-2 bg-[#13141b] border-white/10 text-white">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Quiz Accuracy</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{Math.round(quizAvg)}%</p>
        </Card>

        <Card className="p-5 space-y-2 bg-[#13141b] border-white/10 text-white">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Flashcards Mastered</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">
            {masteredFlashcards} <span className="text-sm font-normal text-slate-400">/ {totalFlashcards}</span>
          </p>
        </Card>
      </div>

      {/* Secondary Metrics & Topic Mastery Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-6 space-y-4 bg-[#13141b] border-white/10 text-white">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
            Study Streak & Time
          </h3>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-xs text-slate-400 font-semibold uppercase block">Current Streak</span>
              <span className="text-2xl font-black text-white">{progress?.studyStreak || 1} Days</span>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-xs text-slate-400 font-semibold uppercase block">Total Study Time</span>
              <span className="text-2xl font-black text-white">{progress?.totalStudyTimeMinutes || 0} Mins</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4 bg-[#13141b] border-white/10 text-white">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Identified Weak Topics
          </h3>

          {progress?.weakTopics && progress.weakTopics.length > 0 ? (
            <div className="space-y-2 pt-2">
              {progress.weakTopics.map((topic, i) => (
                <div key={i} className="p-3 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs font-semibold flex items-center justify-between">
                  <span>{topic}</span>
                  <Badge variant="amber">Focus Required</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic pt-2">No weak topics identified yet. Complete quizzes to discover target areas.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
