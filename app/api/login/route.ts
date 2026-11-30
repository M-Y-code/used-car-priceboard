import { NextResponse } from 'next/server';
import { AUTH_COOKIE, AUTH_MAX_AGE, appPassword, authToken } from '@/lib/auth';

export async function POST(request: Request) {
  const form = await request.formData();
  const input = String(form.get('password') ?? '');
  const password = appPassword();

  if (!password || input !== password) {
    return NextResponse.redirect(new URL('/login?error=1', request.url), 303);
  }

  const res = NextResponse.redirect(new URL('/', request.url), 303);
  res.cookies.set(AUTH_COOKIE, await authToken(password), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: AUTH_MAX_AGE,
    path: '/',
  });
  return res;
}
