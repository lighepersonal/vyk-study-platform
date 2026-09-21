import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { FileQuestion, CheckCircle2, Trophy, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default async function QuizzesListPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const quizzes = await prisma.quiz.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      lesson: { select: { title: true } },
      document: { select: { name: true } },
      _count: { select: { questions: true } },
      attempts: {
        where: { userId: user.id },
        orderBy: { completedAt: 'desc' },
        take: 1,
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Practice Quizzes</h1>
          <p className="text-sm text-slate-400">Test your recall and track topic accuracy</p>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-dashed border-2 border-white/10 bg-[#13141b] text-white">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
            <FileQuestion className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No quizzes generated yet</h3>
            <p className="text-xs text-slate-400 mt-1">Generate a quiz from any lesson or uploaded document using the Create menu.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => {
            const lastAttempt = quiz.attempts[0];
            return (
              <Link key={quiz.id} href={`/quizzes/${quiz.id}`}>
                <Card className="bg-[#13141b] border-white/10 hover:border-amber-500/40 hover:shadow-xl transition-all h-full flex flex-col justify-between group p-6 text-white">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="learning">{quiz.difficulty}</Badge>
                      {lastAttempt ? (
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-emerald-400" />
                          {Math.round(lastAttempt.score)}%
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Not Attempted</span>
                      )}
                    </div>

                    <h3 className="font-bold text-white text-lg group-hover:text-amber-400 transition-colors line-clamp-2">
                      {quiz.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2">{quiz.description}</p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <span>{quiz._count.questions} Questions</span>
                    <span className="font-semibold text-amber-400 group-hover:translate-x-0.5 transition-transform">Take Quiz →</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
