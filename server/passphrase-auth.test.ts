import { describe, expect, it } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

type CookieCall = {
  name: string;
  value: string;
  options: Record<string, unknown>;
};

function createMockContext(): { ctx: TrpcContext; cookies: CookieCall[] } {
  const cookies: CookieCall[] = [];

  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: 'https',
      headers: {},
      cookies: {},
    } as TrpcContext['req'],
    res: {
      cookie: (name: string, value: string, options: Record<string, unknown>) => {
        cookies.push({ name, value, options });
      },
      clearCookie: () => {},
    } as TrpcContext['res'],
  };

  return { ctx, cookies };
}

describe('passphraseAuth', () => {
  describe('login', () => {
    it('正しい合言葉でログイン成功', async () => {
      const { ctx, cookies } = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.passphraseAuth.login({ passphrase: 'Lumeris0812' });

      expect(result.success).toBe(true);
      expect(result.message).toBe('ログイン成功');
      expect(cookies).toHaveLength(1);
      expect(cookies[0]?.name).toBe('lumeris_session');
      expect(cookies[0]?.value).toBeTruthy();
    });

    it('間違った合言葉でログイン失敗', async () => {
      const { ctx, cookies } = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.passphraseAuth.login({ passphrase: 'wrong' });

      expect(result.success).toBe(false);
      expect(result.message).toBe('合言葉が正しくありません');
      expect(cookies).toHaveLength(0);
    });
  });

  describe('checkAuth', () => {
    it('トークンがない場合は未認証', async () => {
      const { ctx } = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.passphraseAuth.checkAuth();

      expect(result.authenticated).toBe(false);
    });
  });
});
