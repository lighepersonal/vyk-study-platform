import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, setSessionCookie } from '@/lib/auth/session';
import { SignupSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = SignupSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'USER_EXISTS', message: 'An account with this email already exists.' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(validated.password);

    const user = await prisma.user.create({
      data: {
        email: validated.email.toLowerCase(),
        passwordHash,
        name: validated.name,
        termsVersion: '1.0',
        privacyVersion: '1.0',
        agreedToTermsAt: new Date(),
        profile: {
          create: {},
        },
        progress: {
          create: {},
        },
      },
      include: {
        profile: true,
      },
    });

    await setSessionCookie({ userId: user.id, email: user.email });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        onboardingCompleted: user.onboardingCompleted,
      },
    });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: err.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Failed to create account.' }, { status: 500 });
  }
}
