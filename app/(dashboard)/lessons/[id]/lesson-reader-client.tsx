'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Menu,
  ChevronLeft,
  RotateCcw,
  ChevronRight,
  GraduationCap,
  FileText,
  CheckCircle2,
  Clock,
  Sparkles,
  HelpCircle,
  FileQuestion,
  FileCheck2,
  Layers,
  ArrowUp,
  Bot,
  Play,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function LessonReaderClient({ lesson }: { lesson: any }) {
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useState(Boolean(lesson.completedAt));
  const [activeTab, setActiveTab] = useState<'tutor' | 'transcript'>('tutor');
  const [isTutorOpen, setIsTutorOpen] = useState(true);

  // Knowledge checks
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showExplanations, setShowExplanations] = useState<Record<string, boolean>>({});

  // AI Tutor state
  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorMessages, setTutorMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'user',
      text: 'now give me a practice question and lets go over it together step by step',
    },
    {
      sender: 'ai',
      text: `Great! Let's work through a practice question together to solidify your understanding.\n\nPractice Question:\nA hot air balloon rises vertically from the ground with an initial upward velocity of 14.7 m/s.\n\n1. What is the velocity of the balloon after 1 second?\n2. What is the velocity of the balloon after 2 seconds?\n3. What is the velocity of the balloon after 3 seconds?\n4. What is the approximate maximum height the balloon reaches before it starts to descend? (Hint: Think about what the vertical velocity is at the maximum height).\n5. What is the acceleration of the balloon at its maximum height?\n\nAssume the only force acting on the balloon is gravity (g = -9.8 m/s²). Send your answer or ask for a hint!`,
    },
  ]);
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tutorMessages]);

  const handleResetChat = () => {
    setTutorMessages([
      {
        sender: 'ai',
        text: `Chat reset. Ask me anything about "${lesson.title}", or request a practice problem!`,
      },
    ]);
  };

  const handleToggleComplete = async () => {
    const nextCompleted = !isCompleted;
    setIsCompleted(nextCompleted);

    await fetch(`/api/lessons/${lesson.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: nextCompleted }),
    });

    router.refresh();
  };

  const handleSelectOption = (checkId: string, option: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [checkId]: option }));
    setShowExplanations((prev) => ({ ...prev, [checkId]: true }));
  };

  const handleAskTutor = async (customQuery?: string) => {
    const textToSend = customQuery || tutorQuery;
    if (!textToSend.trim()) return;

    setTutorMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    if (!customQuery) setTutorQuery('');
    setIsTutorLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          question: textToSend,
          promptType: 'custom',
        }),
      });

      const data = await res.json();
      setTutorMessages((prev) => [
        ...prev,
        { sender: 'ai', text: data.answer || 'I am here to guide your study step by step!' },
      ]);
    } catch (err) {
      setTutorMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'Encountered an issue processing that query. Please try again.' },
      ]);
    } finally {
      setIsTutorLoading(false);
    }
  };

  // Helper to extract youtube video ID
  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const youtubeEmbed = getYouTubeEmbedUrl(lesson.document?.sourceUrl);

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* Top Bar matching Screenshot 1 */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            <Menu className="w-5 h-5" />
          </Link>
          <Link href="/lessons" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-white font-bold text-sm tracking-tight truncate max-w-md">
            {lesson.title}
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <button
            onClick={handleResetChat}
            className="text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
          >
            Reset chat <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsTutorOpen(!isTutorOpen)}
            className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            {isTutorOpen ? 'Hide chat >' : 'Show chat <'}
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Video/Chalkboard Media + Lesson Content */}
        <div className={`space-y-6 ${isTutorOpen ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {/* Media Chalkboard / Video Canvas */}
          <div className="bg-black rounded-3xl border border-white/10 aspect-video relative overflow-hidden flex flex-col justify-between p-6 shadow-2xl">
            {youtubeEmbed ? (
              <iframe
                src={youtubeEmbed}
                className="w-full h-full rounded-2xl"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              // Dynamic AI Learning Canvas tailored to the actual lesson
              <div className="w-full h-full flex flex-col justify-between select-none p-2 font-sans">
                {/* Canvas Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1 max-w-[70%]">
                    <span className="text-[11px] text-blue-400 font-mono block uppercase font-bold tracking-widest truncate">
                      {lesson.subject || lesson.document?.name || 'STUDY MATERIAL'}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight line-clamp-1">
                      {lesson.title}
                    </h3>
                  </div>

                  <div className="p-2 bg-blue-600/20 border border-blue-500/40 rounded-xl text-blue-300 font-mono text-xs font-bold shrink-0">
                    {lesson.sections?.length || 1} Key Modules
                  </div>
                </div>

                {/* Dynamic Section Concept Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto pt-2">
                  {lesson.sections?.slice(0, 2).map((sec: any, idx: number) => (
                    <div key={sec.id || idx} className="bg-[#13141b]/90 border border-white/10 p-3 rounded-2xl space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                        Module {idx + 1} Focus
                      </span>
                      <h4 className="font-bold text-white text-xs truncate">{sec.title}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {sec.content?.replace(/[\#\*]/g, '')}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Footer & Watermark badge */}
                <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">Interactive AI Active Recall Canvas</span>
                  <span className="text-[10px] font-bold text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-lg bg-amber-500/10 font-mono">
                    v1vyk.dev
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Under-canvas Pill Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('tutor')}
              className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'tutor'
                  ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                  : 'text-slate-400 hover:text-white border border-transparent hover:border-white/10'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Tutor lesson
            </button>

            <button
              onClick={() => setActiveTab('transcript')}
              className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'transcript'
                  ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                  : 'text-slate-400 hover:text-white border border-transparent hover:border-white/10'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Transcript
            </button>
          </div>

          {/* Content Area */}
          {activeTab === 'transcript' ? (
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-white text-base">Extracted Lesson Transcript</h3>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {lesson.document?.extractedText || 'No transcript was generated for this material.'}
              </p>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Bold Lesson Title and Introduction matching Screenshot 1 */}
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Introduction to {lesson.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {lesson.description ||
                    'Welcome to this lesson! Explore core concepts, step-by-step mechanisms, and active recall checks designed for complete mastery.'}
                </p>
              </div>

              {/* Learning Sections */}
              <div className="space-y-4">
                {lesson.sections.map((section: any) => (
                  <Card key={section.id} className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-white border-b border-white/10 pb-2">
                      {section.title}
                    </h3>

                    <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {section.content}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                          Core Concept
                        </span>
                        <p className="text-xs text-slate-200">{section.concept}</p>
                      </div>

                      <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-1">
                        <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                          Real-World Example
                        </span>
                        <p className="text-xs text-slate-200">{section.example}</p>
                      </div>
                    </div>

                    {section.keyTerms && section.keyTerms.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs text-slate-500 font-semibold">Key Terms:</span>
                        {section.keyTerms.map((term: string, idx: number) => (
                          <Badge key={idx} variant="gray">
                            {term}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>

              {/* Knowledge Checks */}
              {lesson.knowledgeChecks && lesson.knowledgeChecks.length > 0 && (
                <Card className="p-6 space-y-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-purple-400" />
                    Knowledge Checks
                  </h3>

                  <div className="space-y-4">
                    {lesson.knowledgeChecks.map((check: any, idx: number) => {
                      const selected = selectedAnswers[check.id];
                      const showExp = showExplanations[check.id];
                      const isCorrect = selected === check.answer;

                      return (
                        <div key={check.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                          <p className="font-semibold text-white text-sm">
                            {idx + 1}. {check.question}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {check.options.map((opt: string) => (
                              <button
                                key={opt}
                                onClick={() => handleSelectOption(check.id, opt)}
                                className={`p-3 rounded-xl text-left text-xs font-medium border transition-all ${
                                  selected === opt
                                    ? isCorrect
                                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                                      : 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold'
                                    : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-200'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>

                          {showExp && (
                            <div
                              className={`p-3 rounded-xl text-xs ${
                                isCorrect ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'
                              }`}
                            >
                              <span className="font-bold block mb-0.5">
                                {isCorrect ? 'Correct! 🎉' : `Correct Answer: ${check.answer}`}
                              </span>
                              {check.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Right Side: AI Tutor Side Panel matching Screenshot 1 */}
        {isTutorOpen && (
          <div className="lg:col-span-5 sticky top-20">
            <div className="bg-[#101117] border border-white/10 rounded-3xl p-5 flex flex-col h-[740px] shadow-2xl">
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
                {tutorMessages.map((msg, idx) => (
                  <div key={idx} className="flex flex-col space-y-1">
                    {msg.sender === 'user' ? (
                      <div className="self-end bg-[#1e202b] text-white px-4 py-3 rounded-2xl max-w-[85%] leading-relaxed border border-white/5">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="self-start text-slate-200 leading-relaxed whitespace-pre-wrap space-y-2 py-1">
                        {msg.text}
                      </div>
                    )}
                  </div>
                ))}
                {isTutorLoading && (
                  <div className="text-slate-400 text-xs italic flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    vyk AI is generating practice feedback...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Chips */}
              <div className="pt-3 pb-2 flex flex-wrap gap-1.5 border-t border-white/10">
                <button
                  onClick={() => handleAskTutor('Give me another practice question')}
                  className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] rounded-lg border border-white/10 transition-colors"
                >
                  Practice question
                </button>
                <button
                  onClick={() => handleAskTutor('Explain this step by step')}
                  className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] rounded-lg border border-white/10 transition-colors"
                >
                  Step by step
                </button>
                <button
                  onClick={() => handleAskTutor('Give me a real-world intuition')}
                  className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] rounded-lg border border-white/10 transition-colors"
                >
                  Intuition
                </button>
              </div>

              {/* Chat Input Bar matching Screenshot 1 */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskTutor();
                }}
                className="pt-1"
              >
                <div className="bg-[#181922] border border-white/10 rounded-2xl p-2.5 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Ask me anything about the material..."
                    value={tutorQuery}
                    onChange={(e) => setTutorQuery(e.target.value)}
                    className="bg-transparent text-xs text-white placeholder:text-slate-500 flex-1 focus:outline-none px-2"
                  />
                  <button
                    type="submit"
                    disabled={isTutorLoading || !tutorQuery.trim()}
                    className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white flex items-center justify-center shadow-md shadow-blue-600/30 transition-all shrink-0"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
