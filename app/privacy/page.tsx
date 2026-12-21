import React from 'react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
  title: 'Privacy Policy | vyk',
};

export default function PrivacyPage() {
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
            <Link href="/terms" className="text-slate-400 hover:text-white transition-colors">Terms</Link>
            <Link href="/privacy" className="text-blue-400 font-bold">Privacy</Link>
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
          <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest">Privacy & Data Protection</span>
          <h1 className="text-3xl sm:text-5xl font-black text-white mt-1 tracking-tight">vyk Privacy Policy</h1>
          <p className="text-xs text-slate-400 mt-2">Last Updated: September 20, 2026 | Version 2.0</p>
        </div>

        <div className="p-4 bg-blue-950/30 border border-blue-500/30 rounded-2xl text-xs text-blue-200 leading-relaxed">
          <strong>Overview:</strong> This Privacy Policy describes how <strong>vyk Platform</strong> (&quot;vyk,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) collects, uses, protects, and discloses personal information when you use our website at <code className="text-blue-300">v1vyk.dev</code> and associated services. Please read this document carefully.
        </div>

        <article className="prose prose-invert max-w-none text-xs text-slate-300 space-y-8 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">1. Information We Collect</h2>
            <p>
              We collect information that identifies, relates to, describes, or could reasonably be associated with you (&quot;Personal Information&quot;) when you interact with our Services. The Personal Information we collect falls into three main categories:
            </p>

            <div className="space-y-3 pl-2 border-l-2 border-blue-500/40">
              <h3 className="text-sm font-bold text-slate-200">A. Information You Provide directly to Us</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                <li>
                  <strong>Account Registration:</strong> When you register for an account, we collect your full name, email address, and encrypted credentials. If you choose to log in via Google Single Sign-On (SSO), we receive your Google verified account details (email address and profile name). We do not store your raw Google account password.
                </li>
                <li>
                  <strong>User Study Inputs & Uploads:</strong> Our AI-enabled Services allow you to upload lecture notes, textbook excerpts, PDF documents, text guides, and YouTube links. You control what you upload. Please exercise discretion and do not submit highly sensitive information (such as Social Security numbers, financial account passwords, or confidential medical records).
                </li>
                <li>
                  <strong>Subscription & Transaction Information:</strong> If you purchase premium study features, transaction records (billing address, plan choice, transaction timestamp) are processed securely via PCI-compliant payment gateways. vyk does not store raw credit card numbers.
                </li>
                <li>
                  <strong>Support & Feedback:</strong> When you submit support requests, feedback, or contact our team, we retain your communication history to assist you.
                </li>
              </ul>

              <h3 className="text-sm font-bold text-slate-200 pt-2">B. Data Automatically Collected</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                <li>
                  <strong>Device & Technical Identifiers:</strong> IP addresses, browser type, operating system version, device identifiers, and approximate geographic location derived from IP.
                </li>
                <li>
                  <strong>Usage Analytics:</strong> Pages visited, features accessed, study session duration, flashcard mastery metrics, and quiz completion history.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">2. How We Use Your Information</h2>
            <p>We process Personal Information for legitimate operational and educational purposes, including:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li><strong>AI Study Material Generation:</strong> Synthesizing customized lessons, practice quiz questions, step-by-step homework solutions, and active recall flashcards from your submitted notes.</li>
              <li><strong>Service Management & Optimization:</strong> Troubleshooting platform errors, improving AI model response quality, and managing user study sessions.</li>
              <li><strong>Security & Abuse Prevention:</strong> Detecting fraudulent activities, verifying account ownership, and enforcing our Acceptable Use Policy and Honor Code.</li>
              <li><strong>Transactional Communications:</strong> Sending service updates, account security notifications, and confirmation when requested study guides are ready. We do not sell your personal information or engage in intrusive email spam.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">3. Artificial Intelligence & Third-Party Vendors</h2>
            <p>
              To provide advanced educational analysis, vyk integrates with secure third-party AI infrastructure providers (including OpenAI® and Google Gemini®). When you submit study materials, text extracts are transmitted via encrypted APIs strictly to generate your requested study outputs.
            </p>
            <p>
              Your uploaded study documents are stored in isolated private directories outside the public web root (`storage/uploads`) and are accessible only by your authenticated account.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">4. Data Retention & Immediate Account Deletion (GDPR / CCPA)</h2>
            <p>
              We retain Personal Information only for as long as necessary to fulfill the educational purposes outlined in this Policy, or as required by law.
            </p>
            <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-2xl space-y-2 text-slate-200">
              <span className="font-bold text-red-400 block">Right to be Forgotten & Account Purging:</span>
              <p className="text-xs text-slate-300">
                You hold the absolute right to purge your account and all associated study materials at any time. You can trigger immediate account deletion directly inside your account via <strong>Settings &gt; Danger Zone &gt; Permanently Delete Account</strong>.
              </p>
              <p className="text-xs text-slate-400">
                Executing account deletion purges your user profile from our primary databases, unlinks all stored document files from server disk storage, and invalidates active session tokens immediately.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">5. Disclosure of Personal Information</h2>
            <p>We do not sell, rent, or trade your Personal Information. We disclose data only to the following parties:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li><strong>Cloud & Hosting Infrastructure Vendors:</strong> Trusted service providers bound by strict confidentiality agreements (e.g. database, hosting, security).</li>
              <li><strong>Legal Obligations & Law Enforcement:</strong> When required by court order, subpoena, or applicable statute, or when necessary to protect the physical safety or legal rights of our users or platform.</li>
              <li><strong>Academic Institutions:</strong> In circumstances involving verified academic dishonesty investigations or honor code breaches as detailed in our Terms of Service.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-2">6. Children&apos;s Privacy</h2>
            <p>
              vyk is intended for students and researchers aged 13 and older (or 16 in jurisdictions requiring higher digital consent). We do not knowingly collect personal data from children under 13. If a parent or guardian becomes aware that a child under 13 has provided personal information without consent, please contact us at <code className="text-blue-300">vykai@googlegroups.com</code> for immediate deletion.
            </p>
          </section>

          {/* Section 7 - State Privacy Exhibit */}
          <section className="space-y-3 border-t border-white/10 pt-6">
            <h2 className="text-lg font-bold text-white">STATE PRIVACY EXHIBIT (California, Maryland, Montana)</h2>
            <p className="text-slate-300">
              Residents of California (CCPA/CPRA), Maryland (MODPA), and Montana (MTCDPA) possess specific statutory rights regarding their personal data:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li><strong>Right to Know & Access:</strong> The right to request details regarding the categories and specific pieces of Personal Information collected.</li>
              <li><strong>Right to Delete:</strong> The right to request deletion of Personal Information held by us.</li>
              <li><strong>Right to Correct:</strong> The right to request correction of inaccurate Personal Information.</li>
              <li><strong>Non-Discrimination:</strong> We will never discriminate against any user for exercising their privacy rights.</li>
            </ul>
            <p className="text-slate-400">
              To submit a statutory state privacy request, contact our privacy officer at <code className="text-blue-300">vykai@googlegroups.com</code>.
            </p>
          </section>

          {/* Section 8 - Contact */}
          <section className="space-y-2 border-t border-white/10 pt-6 text-slate-400">
            <h3 className="text-sm font-bold text-white">Contacting Us</h3>
            <p className="text-xs">
              If you have questions, concerns, or requests regarding this Privacy Policy, please reach out to our privacy desk at:
            </p>
            <p className="text-xs font-mono text-blue-400">Email: vykai@googlegroups.com</p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
