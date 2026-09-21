import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'fallback-super-secret-auth-key-32-chars-long'
);

const PROTECTED_ROUTES = [
  '/dashboard',
  '/lessons',
  '/quizzes',
  '/homework',
  '/flashcards',
  '/study',
  '/progress',
  '/folders',
  '/settings',
  '/exams',
  '/search',
  '/onboarding',
];

const AUTH_ROUTES = ['/login', '/signup'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth_token')?.value;

  let isValidToken = false;
  if (token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      isValidToken = true;
    } catch (err) {
      isValidToken = false;
    }
  }

  const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);

  if (isProtectedRoute && !isValidToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && isValidToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/lessons/:path*',
    '/quizzes/:path*',
    '/homework/:path*',
    '/flashcards/:path*',
    '/study/:path*',
    '/progress/:path*',
    '/folders/:path*',
    '/settings/:path*',
    '/exams/:path*',
    '/search/:path*',
    '/onboarding/:path*',
    '/login',
    '/signup',
  ],
};
