import React from 'react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { CopyrightNoticeClient } from './copyright-client';

export const metadata = {
  title: 'DMCA & Copyright Policy | vyk',
};

export default function CopyrightPage() {
  return (
    <div className="min-h-screen bg-[#0c0d12] text-slate-100 flex flex-col justify-between font-sans">
      <header className="border-b border-white/10 bg-[#0c0d12]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-base shadow-md">
              v
            </div>
            <span className="font-black text-lg text-white tracking-tight">vyk</span>
          </Link>
          <div className="flex gap-4 text-xs font-semibold">
            <Link href="/login" className="text-slate-300 hover:text-white pt-1">Sign In</Link>
            <Link href="/signup" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg">Get Started</Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div>
          <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest">Intellectual Property Protection</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">DMCA & Copyright Policy</h1>
          <p className="text-xs text-slate-400 mt-2">Expedited Notice & Takedown Procedure | 17 U.S.C. § 512</p>
        </div>

        <article className="prose prose-invert max-w-none text-xs text-slate-300 space-y-4 leading-relaxed">
          <p>
            vyk respects the intellectual property rights of authors, publishers, educators, and content owners. We comply with the notice and takedown provisions of the Digital Millennium Copyright Act (DMCA), 17 U.S.C. § 512.
          </p>
          <p>
            When a valid copyright notice is received, we act expeditiously to remove or disable access to the specified material and notify the affected subscriber.
          </p>
          <h3 className="text-sm font-bold text-white pt-2">Repeat Infringer Termination Policy</h3>
          <p>
            Pursuant to DMCA Section 512(i), vyk enforces a strict policy of terminating user accounts determined to be repeat copyright infringers in appropriate circumstances.
          </p>
        </article>

        {/* Interactive Notice Form */}
        <CopyrightNoticeClient />
      </main>

      <Footer />
    </div>
  );
}
