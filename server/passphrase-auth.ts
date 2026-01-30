import { SignJWT, jwtVerify } from 'jose';
import { ENV } from './_core/env';

// 合言葉 (サーバー側のみで管理)
const PASSPHRASE = 'Lumeris0812';
const SESSION_COOKIE_NAME = 'lumeris_session';
const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30日間

/**
 * 合言葉を検証
 */
export function verifyPassphrase(input: string): boolean {
  return input === PASSPHRASE;
}

/**
 * セッショントークンを生成
 */
export async function createSessionToken(): Promise<string> {
  const secret = new TextEncoder().encode(ENV.cookieSecret);
  const token = await new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret);
  return token;
}

/**
 * セッショントークンを検証
 */
export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const secret = new TextEncoder().encode(ENV.cookieSecret);
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

/**
 * セッションCookie名を取得
 */
export function getSessionCookieName(): string {
  return SESSION_COOKIE_NAME;
}

/**
 * セッションCookieのオプションを取得
 */
export function getSessionCookieOptions(secure: boolean = false) {
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? ('none' as const) : ('lax' as const),
    maxAge: SESSION_MAX_AGE,
    path: '/',
  };
}
