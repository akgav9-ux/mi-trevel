import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const AUTH_SESSION_COOKIE = "mi_trevel_session";

function getSigningSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.DATABASE_URL;
  if (!secret) throw new Error("AUTH_SECRET is required for sessions");
  return secret;
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

function getSessionUserId(token: string): number | null {
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = createHmac("sha256", getSigningSecret()).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (!safeEqual(expected, actual)) return null;

    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      userId?: number;
      expiresAt?: number;
    };
    if (!Number.isInteger(data.userId) || !data.expiresAt || data.expiresAt <= Date.now()) {
      return null;
    }
    return data.userId as number;
  } catch {
    return null;
  }
}

export async function getSessionUser(req: NextRequest) {
  const token = req.cookies.get(AUTH_SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = getSessionUserId(token);
  if (!userId) return null;

  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return user || null;
}
