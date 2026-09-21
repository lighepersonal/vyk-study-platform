import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { generateHomeworkFromText } from '@/lib/ai/homework-generator';
import { GenerateHomeworkSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = GenerateHomeworkSchema.parse(body);

    let textContent = '';
    let titleHint = validated.title || 'Homework Assignment';
    let subject = validated.subject || 'General';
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
      titleHint = `${lesson.title} Practice`;
      folderId = folderId || lesson.folderId || undefined;
    } else if (validated.documentId) {
      const doc = await prisma.document.findFirst({
        where: { id: validated.documentId, userId: user.id },
      });
      if (!doc) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
      }
      textContent = doc.extractedText || `Notes for ${doc.name}`;
      titleHint = `${doc.name} Assignment`;
      folderId = folderId || doc.folderId || undefined;
    } else {
      textContent = `Homework problem set for ${titleHint}.`;
    }

    const generated = await generateHomeworkFromText(
      textContent,
      subject,
      validated.difficulty,
      validated.questionCount,
      titleHint
    );

    const hw = await prisma.homework.create({
      data: {
        userId: user.id,
        lessonId: validated.lessonId || null,
        documentId: validated.documentId || null,
        folderId: folderId || null,
        title: generated.title,
        subject: generated.subject,
        difficulty: generated.difficulty,
        questions: {
          create: generated.questions.map((q) => ({
            order: q.order,
            question: q.question,
            questionType: q.questionType,
            hint: q.hint,
            answer: q.answer,
            solutionSteps: q.solutionSteps,
          })),
        },
      },
      include: {
        questions: { orderBy: { order: 'asc' } },
      },
    });

    return NextResponse.json({ success: true, homework: hw }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Homework generation error:', err);
    return NextResponse.json({ error: 'GENERATION_FAILED', message: 'Failed to generate homework' }, { status: 500 });
  }
}
