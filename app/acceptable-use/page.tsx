import React from 'react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
  title: 'Acceptable Use & Academic Integrity Policy | vyk',
};

export default function AcceptableUsePage() {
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
          <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest">Platform Standards</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">Acceptable Use & Academic Integrity Policy</h1>
          <p className="text-xs text-slate-400 mt-2">Guidelines for Responsible AI-Assisted Learning</p>
        </div>

        <article className="prose prose-invert max-w-none text-xs text-slate-300 space-y-6 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">1. Purpose of Platform</h2>
            <p>
              vyk is engineered to support legitimate learning, memory retention, active recall practice, and exam preparation. Our tools must not be used to bypass institutional learning assessments or facilitate academic dishonesty.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">2. Prohibited Academic Conduct</h2>
            <p>Users are strictly prohibited from utilizing the Service to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Upload active, unreleased exam papers, test banks, or confidential answer keys in violation of academic honor codes.</li>
              <li>Generate live exam answers or cheat during active examinations or quizzes.</li>
              <li>Plagiarize AI outputs for turn-in coursework without proper attribution required by your academic institution.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">3. Content Prohibitions</h2>
            <p>You may not upload or transmit material that:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Contains malware, viruses, or malicious scripts.</li>
              <li>Infringes third-party copyright, patent, trademark, or proprietary trade secrets.</li>
              <li>Is unlawful, defamatory, harassing, abusive, or promotes hate speech.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-white">4. Enforcement & Reporting</h2>
            <p>
              Violations of this policy will result in warnings, account restrictions, or permanent account termination. To report academic dishonesty or abusive content, email our compliance team at <code className="text-blue-300">vykai@googlegroups.com</code> or use our in-app content reporting mechanisms.
            </p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
