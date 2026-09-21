import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#08090d] border-t border-white/10 text-slate-400 py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-base shadow-md shadow-blue-600/30">
                v
              </div>
              <span className="font-black text-lg text-white tracking-tight">vyk</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Accelerated AI-assisted study tools designed to improve recall, memory retention, and personal study efficiency.
            </p>
          </div>

          {/* Product Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Product Features</h4>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/signup" className="hover:text-white transition-colors">AI Study Guide Generator</Link></li>
              <li><Link href="/signup" className="hover:text-white transition-colors">Active Recall Flashcards</Link></li>
              <li><Link href="/signup" className="hover:text-white transition-colors">Interactive Practice Quizzes</Link></li>
              <li><Link href="/signup" className="hover:text-white transition-colors">YouTube Video Summarizer</Link></li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Legal & Compliance</h4>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/copyright" className="hover:text-white transition-colors">DMCA & Copyright Takedowns</Link></li>
              <li><Link href="/acceptable-use" className="hover:text-white transition-colors">Acceptable Use Policy</Link></li>
            </ul>
          </div>

          {/* Disclaimers & Support */}
          <div className="space-y-2 text-xs">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Compliance Disclaimers</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              YouTube is a registered trademark of Google LLC. vyk is an independent educational tool and is not affiliated with or endorsed by Google LLC or YouTube.
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              AI outputs are provided solely to assist personal study and require independent verification.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} vyk Platform. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-slate-300">Terms</Link>
            <Link href="/privacy" className="hover:text-slate-300">Privacy</Link>
            <Link href="/copyright" className="hover:text-slate-300">DMCA Takedowns</Link>
            <Link href="/acceptable-use" className="hover:text-slate-300">Academic Integrity</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
