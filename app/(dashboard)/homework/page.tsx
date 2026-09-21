import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { FileCheck2, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AgentHomeworkSolver } from '@/components/homework/AgentHomeworkSolver';

export default async function HomeworkListPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const homework = await prisma.homework.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { questions: true } },
      attempts: {
        where: { userId: user.id },
        orderBy: { completedAt: 'desc' },
        take: 1,
      },
    },
  });

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Homework & Problem Solver</h1>
          <p className="text-sm text-slate-400">Multi-agent AI assistance and step-by-step practice problem sets</p>
        </div>
      </div>

      {/* Embedded Multi-Agent AI Homework Helper */}
      <AgentHomeworkSolver />

      {/* Generated Homework Problem Sets */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Your Practice Problem Sets</h2>
        {homework.length === 0 ? (
          <Card className="p-8 text-center space-y-3 border-dashed border-2 border-white/10 bg-[#13141b] text-white">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto border border-purple-500/20">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">No custom homework sets generated yet</h3>
              <p className="text-xs text-slate-400 mt-0.5">Generate a full homework assignment from your notes using the Create menu.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {homework.map((hw) => {
              const lastAttempt = hw.attempts[0];
              return (
                <Link key={hw.id} href={`/homework/${hw.id}`}>
                  <Card className="bg-[#13141b] border-white/10 hover:border-purple-500/40 hover:shadow-xl transition-all h-full flex flex-col justify-between group p-6 text-white">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge variant="unfamiliar">{hw.subject}</Badge>
                        {lastAttempt ? (
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Trophy className="w-3 h-3 text-emerald-400" />
                            {Math.round(lastAttempt.score)}%
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Unsolved</span>
                        )}
                      </div>

                      <h3 className="font-bold text-white text-lg group-hover:text-purple-400 transition-colors line-clamp-2">
                        {hw.title}
                      </h3>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                      <span>{hw._count.questions} Problems</span>
                      <span className="font-semibold text-purple-400 group-hover:translate-x-0.5 transition-transform">Solve Homework →</span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
