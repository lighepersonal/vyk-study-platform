import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/db';
import { hashPassword, setSessionCookie } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

  if (error || !code) {
    console.error('[Google Auth] Error from Google consent:', error || 'No code provided');
    return NextResponse.redirect(`${baseUrl}/login?error=Google authentication was cancelled or failed`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  if (!clientId || !clientSecret) {
    console.error('[Google Auth] Missing client ID or client secret');
    return NextResponse.redirect(`${baseUrl}/login?error=Google OAuth configuration missing`);
  }

  try {
    // 1. Exchange code for access token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('[Google Auth] Token exchange failed:', tokenData);
      return NextResponse.redirect(`${baseUrl}/login?error=Failed to retrieve access token from Google`);
    }

    // 2. Fetch user profile from Google API
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const googleUser = await userRes.json();
    if (!userRes.ok || !googleUser.email) {
      console.error('[Google Auth] Failed to fetch user info:', googleUser);
      return NextResponse.redirect(`${baseUrl}/login?error=Failed to fetch Google profile information`);
    }

    const email = (googleUser.email as string).toLowerCase();
    const displayName = (googleUser.name as string) || (googleUser.given_name as string) || email.split('@')[0];

    // 3. Find or create user in database
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      const dummyPassword = crypto.randomUUID();
      const passwordHash = await hashPassword(dummyPassword);

      user = await prisma.user.create({
        data: {
          email,
          name: displayName,
          passwordHash,
          profile: {
            create: {},
          },
          progress: {
            create: {},
          },
        },
      });
      console.log(`[Google Auth] Created new user: ${email} (${user.id})`);
    } else {
      console.log(`[Google Auth] Logged in existing user: ${email} (${user.id})`);
    }

    if (!user) {
      return NextResponse.redirect(`${baseUrl}/login?error=Failed to initialize user session`);
    }

    // 4. Set session cookie and redirect to dashboard
    await setSessionCookie({ userId: user.id, email: user.email });

    return NextResponse.redirect(`${baseUrl}/dashboard`);
  } catch (err: any) {
    console.error('[Google Auth] Unexpected callback error:', err);
    return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(err.message || 'Authentication error')}`);
  }
}
