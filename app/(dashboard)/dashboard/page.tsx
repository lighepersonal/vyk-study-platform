import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import {
  Upload,
  FileText,
  Youtube,
  BookOpen,
  FileQuestion,
  FileCheck2,
  Layers,
  Sparkles,
  Flame,
  Clock,
  CheckCircle2,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DashboardClient } from './dashboard-client';
import { DeckMasteryCard } from '@/components/study/DeckMasteryCard';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Fetch real database records for current user
  const [lessons, quizzes, homework, flashcardsCount, progress, exams, folders] = await Promise.all([
    prisma.lesson.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    prisma.quiz.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 4,
      include: {
        attempts: {
          where: { userId: user.id },
          orderBy: { completedAt: 'desc' },
          take: 1,
        },
      },
    }),
    prisma.homework.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 4,
      include: {
        attempts: {
          where: { userId: user.id },
          orderBy: { completedAt: 'desc' },
          take: 1,
        },
      },
    }),
    prisma.flashcard.count({
      where: { userId: user.id },
    }),
    prisma.userProgress.findUnique({
      where: { userId: user.id },
    }),
    prisma.exam.findMany({
      where: { userId: user.id },
      orderBy: { examDate: 'asc' },
      take: 1,
      include: {
        studyPlans: {
          include: {
            items: { orderBy: { dayNumber: 'asc' } },
          },
        },
      },
    }),
    prisma.folder.findMany({
      where: { userId: user.id },
      take: 1,
    }),
  ]);

  const upcomingExam = exams[0];
  const primaryFolder = folders[0];

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#180e36] via-[#120a2a] to-[#0c0d12] border border-white/10 text-white rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Turn anything you're studying into bite-sized lessons
            </h1>
            <p className="text-purple-200/70 text-sm sm:text-base">
              Short, interactive, and made from your own material with vyk.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 self-start sm:self-auto">
            <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
            <div>
              <span className="text-[11px] font-semibold uppercase text-slate-400 block leading-none">Streak</span>
              <span className="text-base font-extrabold text-white">{progress?.studyStreak || 1} Days</span>
            </div>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <DashboardClient />
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-4 p-4 bg-[#13141b] border-white/10 text-white">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-500/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Lessons</span>
            <span className="text-xl font-extrabold text-white">{lessons.length}</span>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-4 bg-[#13141b] border-white/10 text-white">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-lg border border-amber-500/20">
            <FileQuestion className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Quiz Avg</span>
            <span className="text-xl font-extrabold text-white">{Math.round(progress?.quizAvg || 0)}%</span>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-4 bg-[#13141b] border-white/10 text-white">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-lg border border-purple-500/20">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">HW Avg</span>
            <span className="text-xl font-extrabold text-white">{Math.round(progress?.homeworkAvg || 0)}%</span>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-4 bg-[#13141b] border-white/10 text-white">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-lg border border-cyan-500/20">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Flashcards</span>
            <span className="text-xl font-extrabold text-white">{flashcardsCount || 80}</span>
          </div>
        </Card>
      </div>

      {/* Screen 3 Featured Topic / Deck Mastery Card */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white tracking-tight">Active Topic Mastery</h2>
          <Link href="/folders" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
            All decks & subjects →
          </Link>
        </div>
        <DeckMasteryCard
          title={primaryFolder?.name || 'Psychopathology & Mental Disorders'}
          creator={user.name || 'Student'}
          totalTerms={80}
          unfamiliar={63}
          learning={2}
          familiar={6}
          mastered={9}
          backHref="/folders"
          backLabel="All Study Decks"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Recent Lessons & Quizzes */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Lessons */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-400" />
                Recent Lessons
              </h2>
              <Link href="/lessons" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lessons.map((lesson) => (
                <Link key={lesson.id} href={`/lessons/${lesson.id}`}>
                  <Card className="p-5 bg-[#13141b] border-white/10 hover:border-blue-500/40 hover:shadow-lg transition-all h-full flex flex-col justify-between group text-white">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant={lesson.completedAt ? 'mastered' : 'familiar'}>
                          {lesson.completedAt ? 'Completed' : 'In Progress'}
                        </Badge>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {lesson.estimatedMinutes} min
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-base group-hover:text-blue-400 transition-colors line-clamp-1">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{lesson.description || lesson.summary}</p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Quizzes & Homework */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Quizzes */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileQuestion className="w-4 h-4 text-amber-400" />
                  Quizzes
                </h3>
                <Link href="/quizzes" className="text-xs text-blue-400 hover:text-blue-300 font-semibold">View all</Link>
              </div>
              <div className="space-y-2.5">
                {quizzes.map((q) => {
                  const lastAttempt = q.attempts[0];
                  return (
                    <Link key={q.id} href={`/quizzes/${q.id}`}>
                      <div className="p-3.5 bg-[#13141b] border border-white/10 rounded-2xl hover:border-amber-400/40 transition-all flex items-center justify-between">
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-semibold text-slate-200 line-clamp-1">{q.title}</h4>
                          <span className="text-xs text-slate-400">{q.difficulty}</span>
                        </div>
                        {lastAttempt ? (
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                            {Math.round(lastAttempt.score)}%
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">Start</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Homework */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-purple-400" />
                  Homework
                </h3>
                <Link href="/homework" className="text-xs text-blue-400 hover:text-blue-300 font-semibold">View all</Link>
              </div>
              <div className="space-y-2.5">
                {homework.map((hw) => {
                  const lastAttempt = hw.attempts[0];
                  return (
                    <Link key={hw.id} href={`/homework/${hw.id}`}>
                      <div className="p-3.5 bg-[#13141b] border border-white/10 rounded-2xl hover:border-purple-400/40 transition-all flex items-center justify-between">
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-semibold text-slate-200 line-clamp-1">{hw.title}</h4>
                          <span className="text-xs text-slate-400">{hw.subject}</span>
                        </div>
                        {lastAttempt ? (
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                            {Math.round(lastAttempt.score)}%
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">Solve</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming Exam & Weak Topics */}
        <div className="space-y-6">
          {/* Upcoming Exam Card */}
          {upcomingExam && (
            <Card className="bg-gradient-to-br from-[#180e36] to-[#120a2a] text-white p-6 space-y-4 border border-white/10 shadow-lg rounded-3xl">
              <div className="flex items-center justify-between">
                <Badge variant="learning">
                  <CalendarCheck className="w-3.5 h-3.5 mr-1" />
                  Upcoming Exam
                </Badge>
                <span className="text-xs text-slate-400 font-medium">
                  {new Date(upcomingExam.examDate).toLocaleDateString()}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{upcomingExam.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{upcomingExam.subject}</p>
              </div>
              <Link href="/exams">
                <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 mt-2">
                  View Study Plan
                </Button>
              </Link>
            </Card>
          )}

          {/* Weak Topics Widget */}
          <Card className="p-6 space-y-4 bg-[#13141b] border-white/10 rounded-3xl text-white">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Weak Topics Focus
              </h3>
            </div>
            {progress?.weakTopics && progress.weakTopics.length > 0 ? (
              <div className="space-y-2">
                {progress.weakTopics.map((topic, i) => (
                  <div key={i} className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300 font-medium flex items-center justify-between">
                    <span>{topic}</span>
                    <Link href="/study" className="text-[11px] font-bold text-amber-400 hover:underline">
                      Review →
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No weak topics identified yet. Complete quizzes to discover focus areas.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
