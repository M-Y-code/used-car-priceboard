import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import PriceBoardApp from '@/components/PriceBoardApp';
import { AUTH_COOKIE, isValidToken } from '@/lib/auth';

export default async function Page() {
  // 簡易パスワード：未ログインならログイン画面へ（APP_PASSWORD 未設定なら素通り）
  const cookieStore = await cookies();
  if (!(await isValidToken(cookieStore.get(AUTH_COOKIE)?.value))) redirect('/login');

  return <PriceBoardApp />;
}
