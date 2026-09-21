import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  // Find user's weak topics and flashcards/quizzes
  const userProgress = await prisma.userProgress.findUnique({
    where: { userId: user.id },
  });

  const flashcards = await prisma.flashcard.findMany({
    where: { userId: user.id, status: { in: ['NEW', 'LEARNING'] } },
    take: 5,
  });

  const quizQuestions = await prisma.quizQuestion.findMany({
    where: { quiz: { userId: user.id } },
    take: 5,
    include: { quiz: true },
  });

  // Build question pool
  const questions: Array<{
    id: string;
    sourceType: 'FLASHCARD' | 'QUIZ';
    topic: string;
    question: string;
    options?: string[];
    correctAnswer: string;
    explanation?: string;
  }> = [];

  for (const fc of flashcards) {
    questions.push({
      id: fc.id,
      sourceType: 'FLASHCARD',
      topic: fc.topic,
      question: fc.front,
      correctAnswer: fc.back,
      explanation: `Card back: ${fc.back}`,
    });
  }

  for (const qq of quizQuestions) {
    questions.push({
      id: qq.id,
      sourceType: 'QUIZ',
      topic: qq.quiz.title,
      question: qq.question,
      options: qq.options,
      correctAnswer: qq.correctAnswer,
      explanation: qq.explanation,
    });
  }

  // If no questions in DB yet, return synthetic practice question
  if (questions.length === 0) {
    questions.push({
      id: 'synth-1',
      sourceType: 'QUIZ',
      topic: 'Active Recall',
      question: 'What is the primary benefit of testing yourself during study sessions?',
      options: [
        'It identifies knowledge gaps and strengthens long-term memory',
        'It replaces reading source material entirely',
        'It takes less time than glancing at notes',
        'It guarantees 100% test scores with zero effort',
      ],
      correctAnswer: 'It identifies knowledge gaps and strengthens long-term memory',
      explanation: 'Active retrieval practice triggers memory consolidation, making knowledge far easier to recall during real exams.',
    });
  }

  const session = await prisma.studySession.create({
    data: {
      userId: user.id,
      startTime: new Date(),
      topicsCovered: userProgress?.weakTopics || ['General'],
    },
  });

  return NextResponse.json({
    success: true,
    sessionId: session.id,
    questions,
  });
}
