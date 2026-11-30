import type { Metadata } from 'next';
import { appPassword } from '@/lib/auth';

export const metadata: Metadata = { title: 'ログイン｜中古車プライスボード作成' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const enabled = Boolean(appPassword());

  return (
    <main className="login-wrap">
      <form className="login-card" method="post" action="/api/login">
        <h1>プライスボード作成</h1>
        {enabled ? (
          <>
            <p>パスワードを入力してください。</p>
            <input type="password" name="password" placeholder="パスワード" autoFocus required autoComplete="current-password" />
            {error && <p className="login-error">パスワードが違います。</p>}
            <button type="submit" className="primary">ログイン</button>
          </>
        ) : (
          <>
            <p>パスワードは設定されていません。</p>
            <a href="/" className="login-link">アプリを開く</a>
          </>
        )}
      </form>
    </main>
  );
}
