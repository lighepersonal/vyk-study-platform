'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Check, ArrowRight, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [educationLevel, setEducationLevel] = useState('');
  const [primarySubject, setPrimarySubject] = useState('');
  const [referralSource, setReferralSource] = useState('');
  const [nextExamOption, setNextExamOption] = useState('');

  const STEP1_OPTIONS = [
    'Undergrad',
    'High School',
    'Middle School',
    'Grad Student',
    'Professional',
    'Educator',
    'Other',
  ];

  const STEP2_OPTIONS = [
    'Biology',
    'Chemistry',
    'Psychology',
    'Calculus',
    'Computer Science',
    'English',
    'Physics',
    'History',
    'Economics',
    'Other',
  ];

  const STEP3_OPTIONS = [
    'TikTok',
    'Instagram',
    'YouTube',
    'Friend or classmate',
    'Google Search',
    'Other',
  ];

  const STEP4_OPTIONS = [
    'Tomorrow',
    'This week',
    'Next week',
    '2–3 weeks',
    'Later / not sure',
  ];

  const handleFinish = async () => {
    setIsLoading(true);

    try {
      // Calculate approximate exam date based on choice
      let nextExamDate: string | undefined = undefined;
      const now = new Date();
      if (nextExamOption === 'Tomorrow') {
        now.setDate(now.getDate() + 1);
        nextExamDate = now.toISOString();
      } else if (nextExamOption === 'This week') {
        now.setDate(now.getDate() + 4);
        nextExamDate = now.toISOString();
      } else if (nextExamOption === 'Next week') {
        now.setDate(now.getDate() + 7);
        nextExamDate = now.toISOString();
      } else if (nextExamOption === '2–3 weeks') {
        now.setDate(now.getDate() + 18);
        nextExamDate = now.toISOString();
      }

      await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          educationLevel: educationLevel || 'Undergrad',
          primarySubject: primarySubject || 'General Study',
          referralSource,
          nextExamDate,
        }),
      });

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      console.error('Onboarding submit error:', err);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d12] flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-[#13141b] rounded-3xl border border-white/10 shadow-2xl shadow-black/60 p-8 space-y-8 text-white">
        {/* Progress Bar Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-blue-600/30">
              v
            </div>
            <span className="font-extrabold text-white text-base tracking-tight">vyk</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Step {step} of 4</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-2 rounded-full transition-all ${
                    s === step ? 'w-6 bg-blue-600' : s < step ? 'w-2 bg-blue-900' : 'w-2 bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">What describes you best?</h2>
              <p className="text-sm text-slate-400">We'll tailor lesson explanations to your academic level.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {STEP1_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setEducationLevel(opt)}
                  className={`p-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                    educationLevel === opt
                      ? 'border-blue-500 bg-blue-500/15 text-white shadow-sm'
                      : 'border-white/10 hover:border-white/20 text-slate-300 bg-[#181924]'
                  }`}
                >
                  {opt}
                  {educationLevel === opt && <Check className="w-4 h-4 text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">What do you study most?</h2>
              <p className="text-sm text-slate-400">Choose your primary field or main subject of interest.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {STEP2_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setPrimarySubject(opt)}
                  className={`p-3.5 rounded-2xl border text-left font-semibold text-xs transition-all flex items-center justify-between ${
                    primarySubject === opt
                      ? 'border-blue-500 bg-blue-500/15 text-white shadow-sm'
                      : 'border-white/10 hover:border-white/20 text-slate-300 bg-[#181924]'
                  }`}
                >
                  {opt}
                  {primarySubject === opt && <Check className="w-3.5 h-3.5 text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">How did you find out about us?</h2>
              <p className="text-sm text-slate-400">Help us understand how students discover vyk.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {STEP3_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setReferralSource(opt)}
                  className={`p-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                    referralSource === opt
                      ? 'border-blue-500 bg-blue-500/15 text-white shadow-sm'
                      : 'border-white/10 hover:border-white/20 text-slate-300 bg-[#181924]'
                  }`}
                >
                  {opt}
                  {referralSource === opt && <Check className="w-4 h-4 text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">When is your next exam?</h2>
              <p className="text-sm text-slate-400">We'll build a personalized study timeline for you.</p>
            </div>
            <div className="space-y-2.5">
              {STEP4_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setNextExamOption(opt)}
                  className={`w-full p-4 rounded-2xl border text-left font-semibold text-sm transition-all flex items-center justify-between ${
                    nextExamOption === opt
                      ? 'border-blue-500 bg-blue-500/15 text-white shadow-sm'
                      : 'border-white/10 hover:border-white/20 text-slate-300 bg-[#181924]'
                  }`}
                >
                  {opt}
                  {nextExamOption === opt && <Check className="w-4 h-4 text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action controls */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          {step > 1 ? (
            <Button variant="outline" size="sm" onClick={() => setStep(step - 1)} className="border-white/10 text-slate-300 hover:text-white">
              Back
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={handleFinish} className="text-slate-400 hover:text-white gap-1">
              Skip
              <SkipForward className="w-3.5 h-3.5" />
            </Button>
          )}

          {step < 4 ? (
            <Button size="sm" onClick={() => setStep(step + 1)} className="gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold">
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleFinish} isLoading={isLoading} className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
