import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { generateStudyPlanForExam } from '@/lib/ai/study-plan';
import { ExamSchema } from '@/lib/validation/schemas';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  const exams = await prisma.exam.findMany({
    where: { userId: user.id },
    orderBy: { examDate: 'asc' },
    include: {
      studyPlans: {
        include: {
          items: { orderBy: { dayNumber: 'asc' } },
        },
      },
    },
  });

  return NextResponse.json({ exams });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = ExamSchema.parse(body);

    const examDate = new Date(validated.examDate);
    const now = new Date();
    const daysRemaining = Math.max(1, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

    const exam = await prisma.exam.create({
      data: {
        userId: user.id,
        name: validated.name,
        subject: validated.subject,
        examDate,
        topics: validated.topics,
        notes: validated.notes,
      },
    });

    // Generate study plan
    const generatedPlan = await generateStudyPlanForExam(
      validated.name,
      validated.subject,
      daysRemaining,
      validated.topics
    );

    const studyPlan = await prisma.studyPlan.create({
      data: {
        userId: user.id,
        examId: exam.id,
        title: generatedPlan.title,
        startDate: now,
        targetDate: examDate,
        items: {
          create: generatedPlan.items.map((item) => ({
            dayNumber: item.dayNumber,
            topic: item.topic,
            taskType: item.taskType,
            isCompleted: false,
          })),
        },
      },
      include: {
        items: { orderBy: { dayNumber: 'asc' } },
      },
    });

    return NextResponse.json({ success: true, exam, studyPlan }, { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: err.errors[0]?.message }, { status: 400 });
    }
    console.error('Exam creation error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to create exam planner' }, { status: 500 });
  }
}
