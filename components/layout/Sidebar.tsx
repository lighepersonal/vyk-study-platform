'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  LayoutDashboard,
  FileQuestion,
  FileCheck2,
  Layers,
  Sparkles,
  BarChart3,
  FolderKanban,
  CalendarCheck,
  Search,
  Settings,
  Zap,
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Lessons', href: '/lessons', icon: BookOpen },
  { name: 'Quizzes', href: '/quizzes', icon: FileQuestion },
  { name: 'Homework', href: '/homework', icon: FileCheck2 },
  { name: 'Flashcards', href: '/flashcards', icon: Layers },
  { name: 'Adaptive Study', href: '/study', icon: Sparkles },
  { name: 'Exam Planner', href: '/exams', icon: CalendarCheck },
  { name: 'Folders', href: '/folders', icon: FolderKanban },
  { name: 'Progress', href: '/progress', icon: BarChart3 },
  { name: 'Search', href: '/search', icon: Search },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#0e0f15] border-r border-white/10 hidden md:flex flex-col justify-between min-h-screen fixed left-0 top-0 z-30">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-950/50 group-hover:scale-105 transition-all">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div>
              <span className="font-extrabold text-white tracking-tight text-xl block leading-none">
                vyk
              </span>
              <span className="text-[9px] font-bold text-purple-400 tracking-wider uppercase block mt-1">
                AI Study Tool
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation List */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white/10 text-white font-semibold shadow-inner border border-white/10'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Settings */}
      <div className="p-3 border-t border-white/10">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            pathname === '/settings'
              ? 'bg-white/10 text-white font-semibold'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-500" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
