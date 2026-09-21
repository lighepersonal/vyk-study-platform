import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth/session';
import { prisma } from '@/lib/db';
import { OnboardingSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validated = OnboardingSchema.parse(body);

    const examDate = validated.nextExamDate ? new Date(validated.nextExamDate) : null;

    // Update profile
    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        educationLevel: validated.educationLevel,
        primarySubject: validated.primarySubject,
        referralSource: validated.referralSource,
        nextExamDate: examDate,
      },
      create: {
        userId: user.id,
        educationLevel: validated.educationLevel,
        primarySubject: validated.primarySubject,
        referralSource: validated.referralSource,
        nextExamDate: examDate,
      },
    });

    // Update user onboardingCompleted flag
    await prisma.user.update({
      where: { id: user.id },
      data: { onboardingCompleted: true },
    });

    // Create default subject if specified
    if (validated.primarySubject) {
      const existingSubject = await prisma.subject.findFirst({
        where: { userId: user.id, name: validated.primarySubject },
      });
      if (!existingSubject) {
        await prisma.subject.create({
          data: {
            userId: user.id,
            name: validated.primarySubject,
            color: '#3b82f6',
          },
        });
      }
    }

    return NextResponse.json({ success: true, onboardingCompleted: true });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: err.errors[0]?.message },
        { status: 400 }
      );
    }
    console.error('Onboarding error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to save onboarding data' }, { status: 500 });
  }
}
