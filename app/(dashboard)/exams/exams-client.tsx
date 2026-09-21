'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarCheck, Plus, CheckSquare, Square, Clock, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';

export function ExamsClient({ initialExams }: { initialExams: any[] }) {
  const router = useRouter();
  const [exams, setExams] = useState<any[]>(initialExams);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [topicsInput, setTopicsInput] = useState('');

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !subject || !examDate) return;

    setIsLoading(true);

    try {
      const topics = topicsInput.split(',').map((t) => t.trim()).filter(Boolean);

      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          subject,
          examDate,
          topics,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create exam');

      setIsModalOpen(false);
      setName('');
      setSubject('');
      setExamDate('');
      setTopicsInput('');
      router.refresh();
    } catch (err) {
      console.error('Exam creation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleItem = async (itemId: string, isCompleted: boolean) => {
    try {
      await fetch('/api/exams/dummy/plan', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, isCompleted: !isCompleted }),
      });
      router.refresh();
    } catch (err) {
      console.error('Toggle item error:', err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Exam Planner & Schedules</h1>
          <p className="text-sm text-slate-400">AI-generated day-by-day study timelines for upcoming tests</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} size="sm" className="gap-2 self-start sm:self-auto bg-blue-600 hover:bg-blue-500 text-white">
          <Plus className="w-4 h-4" />
          Add Exam Plan
        </Button>
      </div>

      {exams.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-dashed border-2 border-white/10 bg-[#13141b] text-white">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/20">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No exam plans set</h3>
            <p className="text-xs text-slate-400 mt-1">Add an upcoming exam to generate a personalized study plan.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {exams.map((exam) => {
            const plan = exam.studyPlans?.[0];
            const items = plan?.items || [];
            const completedCount = items.filter((i: any) => i.isCompleted).length;
            const progressPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

            const daysRemaining = Math.max(
              0,
              Math.ceil((new Date(exam.examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
            );

            return (
              <Card key={exam.id} className="p-6 sm:p-8 space-y-6 bg-[#13141b] border-white/10 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="unfamiliar">{exam.subject}</Badge>
                      <span className="text-xs font-bold text-indigo-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {daysRemaining} Days Remaining
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-white mt-1">{exam.name}</h2>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                      Completion
                    </span>
                    <span className="text-2xl font-black text-white">{progressPct}%</span>
                  </div>
                </div>

                {/* Day-by-day Items Checklist */}
                {items.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Day-by-Day AI Study Schedule
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {items.map((item: any) => (
                        <button
                          key={item.id}
                          onClick={() => handleToggleItem(item.id, item.isCompleted)}
                          className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                            item.isCompleted
                              ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-200 hover:border-purple-400 text-slate-800'
                          }`}
                        >
                          {item.isCompleted ? (
                            <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-400 shrink-0" />
                          )}
                          <div className="space-y-0.5">
                            <span className="text-xs font-bold block">{item.topic}</span>
                            <span className="text-[10px] text-slate-400 uppercase font-semibold">
                              Task: {item.taskType}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Exam Dialog */}
      <Dialog isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Exam Study Plan">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <Input label="Exam Name" placeholder="e.g. Organic Chemistry Midterm" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Subject" placeholder="e.g. Chemistry" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          <Input label="Exam Date" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
          <Input label="Topics (comma separated)" placeholder="e.g. Alkanes, Stereochemistry, Reactions" value={topicsInput} onChange={(e) => setTopicsInput(e.target.value)} />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading} size="sm">
              Generate Plan
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
