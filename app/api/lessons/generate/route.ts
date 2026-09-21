import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { generateLessonFromText } from '@/lib/ai/lesson-generator';
import { GenerateLessonSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = GenerateLessonSchema.parse(body);

    let textContent = '';
    let docName = validated.title || 'General Notes';
    let folderId = validated.folderId;

    if (validated.documentId) {
      const doc = await prisma.document.findFirst({
        where: { id: validated.documentId, userId: user.id },
      });
      if (!doc) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Document not found' }, { status: 404 });
      }
      textContent = doc.extractedText || `Notes for ${doc.name}`;
      docName = doc.name;
      folderId = folderId || doc.folderId || undefined;
    } else if (validated.topic) {
      textContent = `Study guide and core principles for ${validated.topic}.`;
      docName = validated.topic;
    } else {
      return NextResponse.json({ error: 'MISSING_SOURCE', message: 'Must provide documentId or topic' }, { status: 400 });
    }

    // Call AI Lesson Generator
    const generated = await generateLessonFromText(textContent, docName);

    // Store in Database
    const lesson = await prisma.lesson.create({
      data: {
        userId: user.id,
        documentId: validated.documentId || null,
        folderId: folderId || null,
        title: generated.title,
        description: generated.description,
        summary: generated.summary,
        objectives: generated.objectives,
        estimatedMinutes: generated.estimatedMinutes,
        sections: {
          create: generated.sections.map((sec) => ({
            order: sec.order,
            title: sec.title,
            content: sec.content,
            concept: sec.concept,
            example: sec.example,
            keyTerms: sec.keyTerms,
          })),
        },
        knowledgeChecks: {
          create: generated.knowledgeChecks.map((kc) => ({
            question: kc.question,
            options: kc.options,
            answer: kc.answer,
            explanation: kc.explanation,
          })),
        },
      },
      include: {
        sections: { orderBy: { order: 'asc' } },
        knowledgeChecks: true,
      },
    });

    return NextResponse.json({ success: true, lesson }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Lesson generation error:', err);
    return NextResponse.json({ error: 'GENERATION_FAILED', message: 'Failed to generate lesson' }, { status: 500 });
  }
}
