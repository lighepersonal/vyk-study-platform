import React from 'react';
import { Youtube, Info } from 'lucide-react';

export function YouTubeDisclaimer({ className = '' }: { className?: string }) {
  return (
    <div
      className={`p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 flex items-start gap-2.5 ${className}`}
    >
      <Youtube className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
      <div className="space-y-0.5">
        <span className="font-semibold text-slate-200 block">Third-Party Platform Attribution</span>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          YouTube video transcripts are processed strictly for personal educational study. vyk does not download, host, or
          distribute third-party video media. YouTube is a registered trademark of Google LLC. vyk is an independent
          educational tool not affiliated with or endorsed by Google LLC.
        </p>
      </div>
    </div>
  );
}
