import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { askAITutor } from '@/lib/ai/tutor';
import { TutorQuerySchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = TutorQuerySchema.parse(body);

    let lessonTitle = '';
    let sourceText = '';

    if (validated.lessonId) {
      const lesson = await prisma.lesson.findFirst({
        where: { id: validated.lessonId, userId: user.id },
        include: { sections: true, document: true },
      });
      if (lesson) {
        lessonTitle = lesson.title;
        sourceText = `${lesson.summary || ''}\n${lesson.sections.map((s) => s.content).join('\n')}\n${lesson.document?.extractedText || ''}`;
      }
    }

    const educationLevel = user.profile?.educationLevel || 'Undergrad';

    const aiResponse = await askAITutor(validated.question, {
      educationLevel,
      lessonTitle,
      sourceText,
      promptType: validated.promptType,
    });

    return NextResponse.json({
      success: true,
      answer: aiResponse,
      lessonTitle,
    });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Tutor API error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to process tutor query' }, { status: 500 });
  }
}
