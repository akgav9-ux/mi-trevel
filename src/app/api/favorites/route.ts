import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites, priceAlerts } from "@/db/schema";
import { getSessionUser } from "@/lib/auth-session";

const GUEST_COOKIE = "mi_trevel_guest";
const GUEST_MAX_AGE = 60 * 60 * 24 * 365;

async function getFavoritesKey(req: NextRequest) {
  const user = await getSessionUser(req);
  if (user) return { key: `user:${user.id}`, guestId: null as string | null };

  const existingGuestId = req.cookies.get(GUEST_COOKIE)?.value;
  if (existingGuestId && /^[0-9a-f-]{36}$/i.test(existingGuestId)) {
    return { key: `guest:${existingGuestId}`, guestId: existingGuestId };
  }
  const guestId = randomUUID();
  return { key: `guest:${guestId}`, guestId };
}

function attachGuestCookie(response: NextResponse, guestId: string | null) {
  if (guestId) {
    response.cookies.set(GUEST_COOKIE, guestId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: GUEST_MAX_AGE,
    });
  }
  return response;
}

export async function GET(req: NextRequest) {
  try {
    const { key, guestId } = await getFavoritesKey(req);
    const favs = await db
      .select({ itemId: favorites.itemId })
      .from(favorites)
      .where(eq(favorites.sessionKey, key));

    return attachGuestCookie(
      NextResponse.json({ favorites: favs.map((favorite) => favorite.itemId), alerts: [] }),
      guestId
    );
  } catch (error) {
    console.error("GET /api/favorites error:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить избранное" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === "price_alert") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: "Укажите корректный email" }, { status: 400 });
      }

      const [createdAlert] = await db
        .insert(priceAlerts)
        .values({
          email,
          fromCode: String(body.fromCode || "TAS").slice(0, 10),
          toCode: String(body.toCode || "IST").slice(0, 10),
          targetPriceUsd: Math.max(1, Math.round(Number(body.targetPriceUsd) || 150)),
        })
        .returning();

      return NextResponse.json({ alert: createdAlert }, { status: 201 });
    }

    const { key, guestId } = await getFavoritesKey(req);
    const itemId = String(body.itemId || "").trim();
    const itemType = String(body.itemType || "flight").slice(0, 20);

    if (!itemId || itemId.length > 100) {
      return NextResponse.json({ error: "Некорректный элемент избранного" }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: favorites.id })
      .from(favorites)
      .where(
        and(
          eq(favorites.sessionKey, key),
          eq(favorites.itemId, itemId)
        )
      )
      .limit(1);

    if (existing) {
      await db.delete(favorites).where(eq(favorites.id, existing.id));
      return attachGuestCookie(
        NextResponse.json({ active: false, itemId }),
        guestId
      );
    }

    await db.insert(favorites).values({
      sessionKey: key,
      itemType,
      itemId,
    });
    return attachGuestCookie(
      NextResponse.json({ active: true, itemId }, { status: 201 }),
      guestId
    );
  } catch (error) {
    console.error("POST /api/favorites error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить избранное" },
      { status: 500 }
    );
  }
}
