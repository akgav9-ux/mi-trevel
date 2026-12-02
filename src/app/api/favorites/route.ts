import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { favorites, priceAlerts } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionKey = searchParams.get("sessionKey") || "default-session";

    const favs = await db
      .select()
      .from(favorites)
      .where(eq(favorites.sessionKey, sessionKey));

    const alerts = await db.select().from(priceAlerts).limit(20);

    return NextResponse.json({
      favorites: favs.map((f) => f.itemId),
      alerts,
    });
  } catch (error) {
    console.error("GET /api/favorites error:", error);
    return NextResponse.json({ favorites: [], alerts: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === "price_alert") {
      const [createdAlert] = await db
        .insert(priceAlerts)
        .values({
          email: body.email || "user@mi-trevel.com",
          fromCode: body.fromCode || "TAS",
          toCode: body.toCode || "IST",
          targetPriceUsd: Number(body.targetPriceUsd) || 150,
        })
        .returning();

      return NextResponse.json({ alert: createdAlert });
    }

    const sessionKey = body.sessionKey || "default-session";
    const itemId = String(body.itemId);
    const itemType = String(body.itemType || "flight");

    const existing = await db
      .select()
      .from(favorites)
      .where(
        and(
          eq(favorites.sessionKey, sessionKey),
          eq(favorites.itemId, itemId)
        )
      );

    if (existing.length > 0) {
      await db
        .delete(favorites)
        .where(eq(favorites.id, existing[0].id));
      return NextResponse.json({ active: false, itemId });
    } else {
      await db.insert(favorites).values({
        sessionKey,
        itemType,
        itemId,
      });
      return NextResponse.json({ active: true, itemId });
    }
  } catch (error) {
    console.error("POST /api/favorites error:", error);
    return NextResponse.json(
      { error: "Failed to update favorite" },
      { status: 500 }
    );
  }
}
