import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  verifyPassphrase,
  createSessionToken,
  verifySessionToken,
  getSessionCookieName,
  getSessionCookieOptions as getPassphraseSessionCookieOptions,
} from "./passphrase-auth";
import {
  getMonthlyData,
  saveMonthlyData,
  getDefaultMonthlyData,
} from "./kv";
import type { MonthlyFinanceData } from "@shared/types";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // 合言葉認証ルーター
  passphraseAuth: router({
    // ログイン
    login: publicProcedure
      .input(z.object({ passphrase: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!verifyPassphrase(input.passphrase)) {
          return { success: false, message: '合言葉が正しくありません' };
        }

        const token = await createSessionToken();
        console.log('[Login] Generated token for passphrase auth');
        return { success: true, message: 'ログイン成功', token };
      }),

    // ログアウト (localStorageベースなのでサーバー側では何もしない)
    logout: publicProcedure.mutation(() => {
      return { success: true };
    }),

    // 認証状態確認
    checkAuth: publicProcedure.query(async ({ ctx }) => {
      // Authorizationヘッダーからトークンを取得
      const authHeader = ctx.req.headers['authorization'];
      const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

      if (!token) {
        console.log('[Auth] Missing authorization token');
        return { authenticated: false };
      }

      const isValid = await verifySessionToken(token);
      if (!isValid) {
        console.log('[Auth] Invalid session token');
        return { authenticated: false };
      }

      console.log('[Auth] Token verified successfully');
      return { authenticated: true };
    }),
  }),

  // 月次データ管理ルーター
  finance: router({
    // 月次データ取得
    getMonthlyData: publicProcedure
      .input(z.object({ month: z.string() }))
      .query(async ({ input }) => {
        const saved = await getMonthlyData(input.month);
        if (saved) {
          return saved;
        }
        // データがない場合はデフォルトを返す
        return {
          studioId: 'lumeris',
          month: input.month,
          data: getDefaultMonthlyData(),
          updatedAt: Date.now(),
        };
      }),

    // 月次データ保存
    saveMonthlyData: publicProcedure
      .input(
        z.object({
          month: z.string(),
          data: z.any(), // MonthlyFinanceDataの詳細なバリデーションは省略
        })
      )
      .mutation(async ({ input }) => {
        const saved = await saveMonthlyData(
          input.month,
          input.data as MonthlyFinanceData
        );
        return saved;
      }),
  }),
});

export type AppRouter = typeof appRouter;
