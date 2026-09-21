import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | 'blue'
    | 'green'
    | 'amber'
    | 'purple'
    | 'red'
    | 'gray'
    | 'cyan'
    | 'unfamiliar'
    | 'learning'
    | 'familiar'
    | 'mastered'
    | 'key_strengths'
    | 'areas_for_improvement'
    | 'detailed_analysis';
}

export function Badge({ className, variant = 'blue', children, ...props }: BadgeProps) {
  const variants = {
    blue: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    purple: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    red: 'bg-red-500/15 text-red-300 border-red-500/30',
    gray: 'bg-white/10 text-slate-300 border-white/10',
    cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    unfamiliar: 'bg-[#3b1219] text-[#f87171] border border-[#ef4444]/40 font-semibold',
    learning: 'bg-[#382312] text-[#fbbf24] border border-[#f59e0b]/40 font-semibold',
    familiar: 'bg-[#13233d] text-[#60a5fa] border border-[#3b82f6]/40 font-semibold',
    mastered: 'bg-[#122e20] text-[#4ade80] border border-[#22c55e]/40 font-semibold',
    key_strengths: 'bg-[#163022] text-[#4ade80] border border-[#22c55e]/40 font-medium px-3 py-1',
    areas_for_improvement: 'bg-[#3a2217] text-[#fb923c] border border-[#f97316]/40 font-medium px-3 py-1',
    detailed_analysis: 'bg-[#162540] text-[#60a5fa] border border-[#3b82f6]/40 font-medium px-3 py-1',
  };

  return (
    <div
      className={twMerge(
        clsx(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
          variants[variant],
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
}
