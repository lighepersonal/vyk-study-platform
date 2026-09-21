import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { runHomeworkHelperPipeline } from '@/lib/ai/homework-helper-agents';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { question } = body;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return NextResponse.json({ error: 'INVALID_QUESTION', message: 'Please provide a valid question' }, { status: 400 });
    }

    const result = await runHomeworkHelperPipeline(question.trim());

    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    console.error('Homework Helper multi-agent error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to solve homework problem' }, { status: 500 });
  }
}
