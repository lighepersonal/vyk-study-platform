import React from 'react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
  title: 'Terms of Service | vyk',
};

export default function TermsPage() {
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
          <div className="flex gap-4 text-xs font-semibold items-center">
            <Link href="/dashboard" className="text-slate-400 hover:text-white transition-colors">Dashboard</Link>
            <Link href="/terms" className="text-blue-400 font-bold">Terms</Link>
            <Link href="/privacy" className="text-slate-400 hover:text-white transition-colors">Privacy</Link>
            <Link href="/copyright" className="text-slate-400 hover:text-white transition-colors">DMCA</Link>
            <Link href="/acceptable-use" className="text-slate-400 hover:text-white transition-colors">Integrity</Link>
            <Link href="/login" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all ml-2">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div>
          <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest">Legal Agreement</span>
          <h1 className="text-3xl sm:text-5xl font-black text-white mt-1 tracking-tight">vyk Terms of Service</h1>
          <p className="text-xs text-slate-400 mt-2">Effective Date: September 20, 2026 | Version 2.0</p>
        </div>

        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 leading-relaxed">
          <strong>Important Notice:</strong> These Terms of Service contain binding contractual terms, including an agreement to resolve disputes via individual binding arbitration and class action waiver. Please review carefully.
        </div>

        <article className="prose prose-invert max-w-none text-xs text-slate-300 space-y-8 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">1. Acceptance of Terms & Service Overview</h2>
            <p>
              These Terms of Service (&quot;Terms&quot;) govern your access to and use of the website at <code className="text-blue-300">v1vyk.dev</code> and associated mobile applications and AI study features (&quot;Services&quot;), operated by <strong>vyk Platform</strong> (&quot;vyk,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;).
            </p>
            <p>
              By creating an account or accessing the Services, you agree that you have read, understood, and agreed to be bound by these Terms and our Privacy Policy and Acceptable Use Policy. If you do not agree to these Terms, you may not access or use the Services.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">2. Recording & Content Upload Policy</h2>
            <p>
              vyk emphasizes the importance of upholding legal, contractual, and institutional regulations regarding the recording and sharing of educational content:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>
                <strong>Compliance with Institutional Policies:</strong> Users must not record, paste, or upload any material that contravenes policies set by their school, college, university, employer, or instructor. It is your sole responsibility to ensure compliance with institutional regulations.
              </li>
              <li>
                <strong>Adherence to Copyright Law:</strong> Users must refrain from uploading materials protected by copyright unless they own the material or have obtained explicit written permission from the copyright holder (such as faculty or textbook publishers).
              </li>
              <li>
                <strong>Respecting Classroom Privacy:</strong> Users are prohibited from recording or uploading sensitive private conversations or confidential classroom disclosures protected under privacy laws.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">3. License to Access & Personal Use Only</h2>
            <p>
              Subject to your ongoing compliance with these Terms, vyk grants you a limited, personal, non-exclusive, non-commercial, revocable, and non-transferable license to access and use content provided on the platform (&quot;vyk Content&quot;) strictly for your personal, non-commercial educational study.
            </p>
            <p>
              You agree not to scrape, bot, crawl, frame, or extract platform content or AI outputs through automated mechanisms without explicit written authorization from vyk.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">4. Fulfillment, Subscription & Cancellation Policy</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>
                <strong>Digital Delivery:</strong> Premium subscriptions provide instant digital access upon transaction confirmation. Access credentials and confirmation are delivered immediately to your registered account.
              </li>
              <li>
                <strong>Cancellation:</strong> You may cancel your premium subscription at any time via <strong>Account Settings &gt; Billing & Subscriptions</strong>. Upon cancellation, you retain premium features through the end of your current billing period, after which your account reverts to the free tier.
              </li>
              <li>
                <strong>Refund Policy:</strong> All subscription sales are final. Refunds are issued only in verified technical service failure events where access cannot be provided after prompt notification.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">5. Honor Code & Academic Integrity</h2>
            <p>
              We firmly believe in preserving academic integrity. vyk tools (AI lesson guides, flashcard decks, practice problem solvers) are designed solely to complement personal study, recall, and comprehension.
            </p>
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl space-y-1 text-amber-200">
              <span className="font-bold block text-white">Strict Academic Dishonesty Prohibition:</span>
              <p className="text-xs text-slate-300">
                It is strictly prohibited to use vyk to solicit or share live test answers, upload active unreleased examination papers, or submit AI-generated outputs as your uncredited original work in violation of your institution&apos;s honor code.
              </p>
              <p className="text-xs text-slate-400">
                vyk reserves the right to terminate accounts involved in academic dishonesty and cooperate with educational institutions investigating honor code breaches.
              </p>
            </div>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">6. DMCA Copyright Notice & Repeat Infringer Policy</h2>
            <p>
              vyk complies with the notice and takedown provisions of the Digital Millennium Copyright Act (17 U.S.C. § 512). Copyright holders may submit takedown notices via our interactive portal at <Link href="/copyright" className="text-blue-400 underline">v1vyk.dev/copyright</Link> or by emailing <code className="text-blue-300">vykai@googlegroups.com</code>.
            </p>
            <p>
              Under DMCA Section 512(i), vyk maintains a strict policy of terminating accounts determined to be repeat copyright infringers in appropriate circumstances.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">7. AI Output Disclaimers & Accuracy</h2>
            <p>
              AI-generated outputs (lessons, flashcards, quiz questions, and homework derivations) are produced by automated artificial intelligence models. AI outputs are provided &quot;AS IS&quot; and may contain errors or omissions. Outputs must be verified independently against official course syllabi and textbooks. vyk makes no guarantee regarding academic performance or test grades.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">8. Prohibited Conduct</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>Reverse engineer, decompile, or attempt to derive source code or underlying algorithms of the Services.</li>
              <li>Upload malware, viruses, ransomware, or malicious code.</li>
              <li>Impersonate any person or falsify account registration details.</li>
              <li>Access or use the Services to build a competing product or service.</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section className="space-y-3 border-t border-white/10 pt-6">
            <h2 className="text-lg font-bold text-white">9. Limitation of Liability & Indemnification</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, VYK PLATFORM AND ITS OFFICERS, DIRECTORS, AND EMPLOYEES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE SERVICES.
            </p>
            <p>
              You agree to indemnify and hold harmless vyk from any third-party claims, liabilities, damages, or costs arising from your breach of these Terms or violation of third-party intellectual property rights.
            </p>
          </section>

          {/* Section 10 */}
          <section className="space-y-2 border-t border-white/10 pt-6 text-slate-400">
            <h3 className="text-sm font-bold text-white">Contact & Legal Notices</h3>
            <p className="text-xs">
              Legal notices or questions regarding these Terms should be directed to:
            </p>
            <p className="text-xs font-mono text-blue-400">Email: vykai@googlegroups.com</p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
