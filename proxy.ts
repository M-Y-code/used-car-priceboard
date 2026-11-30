import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE, appPassword, authToken } from '@/lib/auth';

/** パスワード未ログインならログイン画面へ（APP_PASSWORD 未設定なら何もしない） */
export async function proxy(request: NextRequest) {
  const password = appPassword();
  if (!password) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (pathname === '/login' || pathname === '/api/login') return NextResponse.next();

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (token && token === (await authToken(password))) return NextResponse.next();

  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  // 画像・CSS・JSなどの静的ファイルは対象外
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
