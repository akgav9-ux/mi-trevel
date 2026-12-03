import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const SESSION_COOKIE = "mi_trevel_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;
const PASSWORD_PREFIX = "scrypt";

type PublicUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  preferredLanguage: string;
  preferredCurrency: string;
};

function toPublicUser(user: typeof users.$inferSelect): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    preferredLanguage: user.preferredLanguage,
    preferredCurrency: user.preferredCurrency,
  };
}

function getSigningSecret(): string {
  // The database URL is a server-only secret and provides a stable fallback.
  // Set AUTH_SECRET in the hosting environment to use a dedicated signing key.
  const secret = process.env.AUTH_SECRET || process.env.DATABASE_URL;
  if (!secret) throw new Error("AUTH_SECRET is required for sessions");
  return secret;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${PASSWORD_PREFIX}:${salt}:${hash}`;
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

function verifyPassword(password: string, stored: string): {
  valid: boolean;
  needsUpgrade: boolean;
} {
  const [scheme, salt, expectedHex] = stored.split(":");
  if (scheme === PASSWORD_PREFIX && salt && expectedHex) {
    try {
      const expected = Buffer.from(expectedHex, "hex");
      const actual = scryptSync(password, salt, expected.length);
      return { valid: safeEqual(actual, expected), needsUpgrade: false };
    } catch {
      return { valid: false, needsUpgrade: false };
    }
  }

  // Upgrade accounts created by the previous demo implementation on successful login.
  const legacy = Buffer.from(stored);
  const supplied = Buffer.from(password);
  return { valid: safeEqual(legacy, supplied), needsUpgrade: true };
}

function createSessionToken(userId: number): string {
  const payload = Buffer.from(
    JSON.stringify({ userId, expiresAt: Date.now() + SESSION_MAX_AGE * 1000 })
  ).toString("base64url");
  const signature = createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function readSessionToken(token: string): number | null {
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = createHmac("sha256", getSigningSecret())
      .update(payload)
      .digest();
    const actual = Buffer.from(signature, "base64url");
    if (!safeEqual(expected, actual)) return null;

    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      userId?: number;
      expiresAt?: number;
    };
    if (
      !Number.isInteger(data.userId) ||
      !data.expiresAt ||
      data.expiresAt <= Date.now()
    ) {
      return null;
    }
    return data.userId as number;
  } catch {
    return null;
  }
}

function setSessionCookie(response: NextResponse, userId: number) {
  response.cookies.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (!token) return NextResponse.json({ user: null });

    const userId = readSessionToken(token);
    if (!userId) {
      const response = NextResponse.json({ user: null });
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) {
      const response = NextResponse.json({ user: null });
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }
    return NextResponse.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error("GET /api/auth error:", error);
    return NextResponse.json({ error: "Не удалось проверить сессию" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, name, email, phone, password, preferredLanguage, preferredCurrency } = body;

    if (action === "logout") {
      const response = NextResponse.json({ success: true });
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }

    const normalizedEmail = String(email || "").trim().toLowerCase();
    const suppliedPassword = String(password || "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
      return NextResponse.json({ error: "Укажите корректный email" }, { status: 400 });
    }
    if (suppliedPassword.length < 8 || suppliedPassword.length > 128) {
      return NextResponse.json(
        { error: "Пароль должен содержать от 8 до 128 символов" },
        { status: 400 }
      );
    }

    if (action === "register") {
      const safeName = String(name || "").trim();
      if (safeName.length < 2 || safeName.length > 100) {
        return NextResponse.json({ error: "Укажите имя (от 2 до 100 символов)" }, { status: 400 });
      }

      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, normalizedEmail))
        .limit(1);

      if (existing) {
        return NextResponse.json(
          { error: "Пользователь с таким email уже существует" },
          { status: 409 }
        );
      }

      const [created] = await db
        .insert(users)
        .values({
          name: safeName,
          email: normalizedEmail,
          phone: String(phone || "").trim().slice(0, 30),
          passwordHash: hashPassword(suppliedPassword),
          preferredLanguage: String(preferredLanguage || "RU").slice(0, 5),
          preferredCurrency: String(preferredCurrency || "USD").slice(0, 5),
        })
        .returning();

      return setSessionCookie(
        NextResponse.json({ user: toPublicUser(created) }),
        created.id
      );
    }

    if (action !== "login") {
      return NextResponse.json({ error: "Неизвестное действие" }, { status: 400 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "Неверный email или пароль" }, { status: 401 });
    }
    if (!user.isActive) {
      return NextResponse.json({ error: "Доступ к аккаунту отключён. Обратитесь к владельцу агентства." }, { status: 403 });
    }

    const verification = verifyPassword(suppliedPassword, user.passwordHash);
    if (!verification.valid) {
      return NextResponse.json({ error: "Неверный email или пароль" }, { status: 401 });
    }

    let authenticatedUser = user;
    if (verification.needsUpgrade) {
      const [updated] = await db
        .update(users)
        .set({ passwordHash: hashPassword(suppliedPassword) })
        .where(eq(users.id, user.id))
        .returning();
      authenticatedUser = updated;
    }

    return setSessionCookie(
      NextResponse.json({ user: toPublicUser(authenticatedUser) }),
      authenticatedUser.id
    );
  } catch (error) {
    console.error("Auth API error:", error);
    return NextResponse.json(
      { error: "Не удалось выполнить авторизацию" },
      { status: 500 }
    );
  }
}
