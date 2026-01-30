import { createTRPCReact, httpBatchLink } from "@trpc/react-query";
import type { AppRouter } from "../../../server/routers";
import superjson from 'superjson';

export const trpc = createTRPCReact<AppRouter>();

// tRPCクライアント設定用ヘルパー
export function getTRPCClientConfig() {
  return {
    links: [
      httpBatchLink({
        url: '/api/trpc',
        transformer: superjson,
        headers: () => {
          const token = localStorage.getItem('lumeris_auth_token');
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
      }),
    ],
  };
}
