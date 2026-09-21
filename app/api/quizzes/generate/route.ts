import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { generateQuizFromText } from '@/lib/ai/quiz-generator';
import { GenerateQuizSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = GenerateQuizSchema.parse(body);

    let textContent = '';
    let titleHint = validated.title || 'Practice Quiz';
    let folderId = validated.folderId;

    if (validated.lessonId) {
      const lesson = await prisma.lesson.findFirst({
        where: { id: validated.lessonId, userId: user.id },
        include: { sections: true },
      });
      if (!lesson) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Lesson not found' }, { status: 404 });
      }
      textContent = `${lesson.title}\n${lesson.sections.map((s) => s.content).join('\n')}`;
      titleHint = lesson.title;
      folderId = folderId || lesson.folderId || undefined;
    } else if (validated.documentId) {
      const doc = await prisma.document.findFirst({
        where: { id: validated.documentId, userId: user.id },
      });
      if (!doc) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
      }
      textContent = doc.extractedText || `Notes for ${doc.name}`;
      titleHint = doc.name;
      folderId = folderId || doc.folderId || undefined;
    } else {
      textContent = `General practice quiz for ${titleHint}.`;
    }

    const generated = await generateQuizFromText(
      textContent,
      validated.difficulty,
      validated.questionCount,
      titleHint
    );

    const quiz = await prisma.quiz.create({
      data: {
        userId: user.id,
        lessonId: validated.lessonId || null,
        documentId: validated.documentId || null,
        folderId: folderId || null,
        title: generated.title,
        description: generated.description,
        difficulty: generated.difficulty,
        questions: {
          create: generated.questions.map((q) => ({
            order: q.order,
            question: q.question,
            questionType: q.questionType,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          })),
        },
      },
      include: {
        questions: { orderBy: { order: 'asc' } },
      },
    });

    return NextResponse.json({ success: true, quiz }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Quiz generation error:', err);
    return NextResponse.json({ error: 'GENERATION_FAILED', message: 'Failed to generate quiz' }, { status: 500 });
  }
}
