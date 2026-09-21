import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { BookOpen, Clock, CheckCircle2, Plus, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default async function LessonsListPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const lessons = await prisma.lesson.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      document: { select: { name: true } },
      _count: { select: { sections: true, knowledgeChecks: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Interactive Lessons</h1>
          <p className="text-sm text-slate-400">Bite-sized study guides generated from your notes and materials</p>
        </div>
      </div>

      {lessons.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-dashed border-2 border-white/10 bg-[#13141b] text-white">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No lessons generated yet</h3>
            <p className="text-xs text-slate-400 mt-1">Upload notes or paste text using the Create menu to generate your first lesson.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <Link key={lesson.id} href={`/lessons/${lesson.id}`}>
              <Card className="bg-[#13141b] border-white/10 hover:border-blue-500/40 hover:shadow-xl transition-all h-full flex flex-col justify-between group p-6 text-white">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={lesson.completedAt ? 'mastered' : 'learning'}>
                      {lesson.completedAt ? 'Completed' : 'In Progress'}
                    </Badge>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {lesson.estimatedMinutes} min
                    </span>
                  </div>

                  <h3 className="font-bold text-white text-lg group-hover:text-blue-400 transition-colors line-clamp-2">
                    {lesson.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-3">{lesson.description || lesson.summary}</p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <span>{lesson._count.sections} Concept Sections</span>
                  <span>{lesson._count.knowledgeChecks} Checks</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
