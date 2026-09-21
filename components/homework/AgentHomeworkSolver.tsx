'use client';

import React, { useState } from 'react';
import { Bot, Sparkles, CheckCircle2, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function cleanMarkdown(text: string): string {
  if (!text) return '';
  return text
    .replace(/^###\s+/gm, '')
    .replace(/^##\s+/gm, '')
    .replace(/^#\s+/gm, '')
    .replace(/\*\*\*/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '• ')
    .trim();
}

export function AgentHomeworkSolver() {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAgentDetails, setShowAgentDetails] = useState(false);

  const handleSolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setActiveStep('Checking question clarity with Clarification Agent...');

    try {
      const res = await fetch('/api/homework/agent-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to process question');

      setResult(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setActiveStep(null);
    }
  };

  return (
    <Card className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 text-white rounded-3xl shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-lg shadow-purple-600/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-white text-xl tracking-tight">Multi-Agent Homework Helper</h2>
              <Badge variant="purple">Gemini 1.5 Powered</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Guided by Tonyhrule/Homework-Helper: 4 specialized AI Agents (Clarification, Solution, QA, & Concise Summary)
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSolve} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            Enter Any Homework Question
          </label>
          <textarea
            rows={4}
            placeholder="e.g. Find the derivative of f(x) = x^3 * e^(2x) using the product rule, or solve the biology genetics problem..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full px-4 py-3 bg-[#181924] border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-inner"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" isLoading={isLoading} size="sm" className="gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold px-5 py-2.5">
            <Sparkles className="w-4 h-4" />
            Get Multi-Agent Help
          </Button>
        </div>
      </form>

      {/* Loading Steps Animation */}
      {isLoading && (
        <div className="p-4 bg-purple-950/30 border border-purple-500/30 rounded-2xl text-xs font-semibold text-purple-300 flex items-center gap-3 animate-pulse">
          <Bot className="w-5 h-5 text-purple-400 animate-spin" />
          <span>Running Clarification ➔ Solution ➔ QA Audit ➔ Summary agents...</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold rounded-2xl">
          {error}
        </div>
      )}

      {/* Results Display */}
      {result && (
        <div className="space-y-6 pt-4 border-t border-white/10">
          {!result.isClear ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-2xl text-xs space-y-1">
              <span className="font-bold block text-white">Clarification Needed:</span>
              <p>{cleanMarkdown(result.clarificationText)}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Concise Summary Section */}
              <div className="p-5 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl space-y-2 text-emerald-200">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Concise Answer (Agent Summary)
                </span>
                <p className="text-sm font-semibold text-emerald-100 leading-relaxed">
                  {cleanMarkdown(result.conciseSummaryText)}
                </p>
              </div>

              {/* Detailed Solution */}
              <div className="p-6 bg-[#181924] border border-white/10 rounded-2xl space-y-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider block">
                  Detailed Step-by-Step Solution
                </span>
                <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed space-y-2">
                  {cleanMarkdown(result.solutionText)}
                </div>
              </div>

              {/* QA Review & Agent Reasoning Toggle */}
              <div className="border border-white/10 rounded-2xl overflow-hidden bg-[#181924]">
                <button
                  onClick={() => setShowAgentDetails(!showAgentDetails)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-bold text-slate-300 bg-white/5 hover:bg-white/10 transition-all"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-400" />
                    Agent Audit & QA Reasoning Logs
                  </span>
                  {showAgentDetails ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>

                {showAgentDetails && (
                  <div className="p-5 space-y-4 text-xs bg-[#0c0d12] border-t border-white/10">
                    <div className="space-y-1">
                      <span className="font-bold text-white block">Clarification Agent Log:</span>
                      <p className="text-slate-400">{cleanMarkdown(result.clarificationText)}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold text-purple-300 block">Quality Assurance Agent Audit:</span>
                      <p className="text-slate-300 p-3 bg-purple-950/20 rounded-xl border border-purple-500/20">
                        {cleanMarkdown(result.qaReviewText)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
