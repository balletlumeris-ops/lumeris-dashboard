import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  // OAuth authentication disabled - using passphrase auth only
  // User will be null, passphrase auth handles authentication separately
  const user: User | null = null;

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
