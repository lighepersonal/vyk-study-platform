import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { BookOpen, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { DeckMasteryCard } from '@/components/study/DeckMasteryCard';

export default async function FolderDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const folder = await prisma.folder.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      documents: true,
      lessons: true,
      quizzes: true,
      homework: true,
    },
  });

  if (!folder) notFound();

  const totalTerms = (folder.documents.length * 15) + (folder.lessons.length * 8) || 80;

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      {/* Screen 3 Deck & Topic Mastery Overview Card */}
      <DeckMasteryCard
        title={folder.name}
        creator={user.name || 'Student'}
        totalTerms={totalTerms}
        unfamiliar={Math.round(totalTerms * 0.65)}
        learning={Math.round(totalTerms * 0.12)}
        familiar={Math.round(totalTerms * 0.15)}
        mastered={Math.round(totalTerms * 0.08)}
        backHref="/folders"
        backLabel={`${folder.name} - General`}
      />

      {/* Content Breakdown in dark theme */}
      <div className="space-y-6">
        {/* Lessons in folder */}
        {folder.lessons.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" /> Folder Lessons
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {folder.lessons.map((lesson) => (
                <Link key={lesson.id} href={`/lessons/${lesson.id}`}>
                  <Card className="p-4 bg-[#13141b] border-white/10 hover:border-blue-500/50 transition-all font-semibold text-sm text-white">
                    {lesson.title}
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Documents in folder */}
        {folder.documents.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" /> Folder Source Documents
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {folder.documents.map((doc) => (
                <Card key={doc.id} className="p-4 bg-[#13141b] border-white/10 font-semibold text-sm text-white flex items-center justify-between">
                  <span>{doc.name}</span>
                  <span className="text-xs text-slate-400">{doc.status}</span>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
