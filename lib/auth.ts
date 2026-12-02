/*
 * 簡易パスワード認証
 *  - パスワードは環境変数 APP_PASSWORD に設定（.env.local やホスティング先の環境変数）
 *  - 未設定のときは認証なしで誰でも使える（ローカル開発用）
 *  - ログインすると、パスワードから作ったハッシュをCookieに保存して30日間有効
 */

export const AUTH_COOKIE = 'pb_auth';
export const AUTH_MAX_AGE = 60 * 60 * 24 * 30; // 30日

export function appPassword(): string | undefined {
  const pw = process.env.APP_PASSWORD;
  return pw && pw.length > 0 ? pw : undefined;
}

/** Cookieのトークンが正しいか（パスワード未設定なら常にtrue） */
export async function isValidToken(token: string | undefined): Promise<boolean> {
  const password = appPassword();
  if (!password) return true;
  return Boolean(token) && token === (await authToken(password));
}

/** Cookieに保存するトークン（パスワードそのものは保存しない） */
export async function authToken(password: string): Promise<string> {
  const secret = process.env.AUTH_SECRET ?? '';
  const data = new TextEncoder().encode(`priceboard:${secret}:${password}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}
