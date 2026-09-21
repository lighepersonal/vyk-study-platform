'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, BookOpen, FileQuestion, FileCheck2, Layers, Folder, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function SearchClient() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>({
    lessons: [],
    documents: [],
    quizzes: [],
    homework: [],
    flashcards: [],
    folders: [],
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ lessons: [], documents: [], quizzes: [], homework: [], flashcards: [], folders: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const hasResults =
    results.lessons.length > 0 ||
    results.documents.length > 0 ||
    results.quizzes.length > 0 ||
    results.homework.length > 0 ||
    results.flashcards.length > 0 ||
    results.folders.length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Global Search</h1>
        <p className="text-sm text-slate-400">Search across your lessons, documents, quizzes, homework, flashcards, and folders</p>
      </div>

      <div className="relative">
        <Input
          placeholder="Search by keyword, topic, or file name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 text-base py-3 bg-[#13141b] border-white/10 text-white"
        />
        <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
      </div>

      {isLoading && <p className="text-xs text-slate-400 font-semibold italic text-center">Searching workspace...</p>}

      {!isLoading && query.trim() && !hasResults && (
        <Card className="p-8 text-center text-slate-400 text-sm bg-[#13141b] border-white/10">
          No matching study material found for "{query}".
        </Card>
      )}

      {!isLoading && hasResults && (
        <div className="space-y-6">
          {/* Lessons */}
          {results.lessons.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-400" /> Lessons ({results.lessons.length})
              </h2>
              <div className="space-y-2">
                {results.lessons.map((l: any) => (
                  <Link key={l.id} href={`/lessons/${l.id}`}>
                    <Card className="p-3.5 hover:border-blue-500/40 transition-all font-semibold text-sm text-white bg-[#13141b] border-white/10">
                      {l.title}
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Quizzes */}
          {results.quizzes.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileQuestion className="w-4 h-4 text-amber-400" /> Quizzes ({results.quizzes.length})
              </h2>
              <div className="space-y-2">
                {results.quizzes.map((q: any) => (
                  <Link key={q.id} href={`/quizzes/${q.id}`}>
                    <Card className="p-3.5 hover:border-amber-500/40 transition-all font-semibold text-sm text-white bg-[#13141b] border-white/10">
                      {q.title}
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Homework */}
          {results.homework.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-purple-400" /> Homework ({results.homework.length})
              </h2>
              <div className="space-y-2">
                {results.homework.map((hw: any) => (
                  <Link key={hw.id} href={`/homework/${hw.id}`}>
                    <Card className="p-3.5 hover:border-purple-500/40 transition-all font-semibold text-sm text-white bg-[#13141b] border-white/10">
                      {hw.title}
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
