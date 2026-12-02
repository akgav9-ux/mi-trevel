import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, name, email, phone, password, preferredLanguage, preferredCurrency } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (action === "register") {
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, normalizedEmail));

      if (existing.length > 0) {
        return NextResponse.json(
          { error: "User with this email already exists" },
          { status: 409 }
        );
      }

      const [created] = await db
        .insert(users)
        .values({
          name: name?.trim() || normalizedEmail.split("@")[0],
          email: normalizedEmail,
          phone: phone?.trim() || "",
          passwordHash: String(password),
          preferredLanguage: preferredLanguage || "RU",
          preferredCurrency: preferredCurrency || "USD",
        })
        .returning();

      return NextResponse.json({
        user: {
          id: created.id,
          name: created.name,
          email: created.email,
          phone: created.phone,
          preferredLanguage: created.preferredLanguage,
          preferredCurrency: created.preferredCurrency,
        },
      });
    }

    // Login action
    const found = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail));

    if (found.length === 0) {
      // Auto-register convenience if user logs in with a new account during demo, or check password
      const [created] = await db
        .insert(users)
        .values({
          name: name?.trim() || normalizedEmail.split("@")[0],
          email: normalizedEmail,
          phone: phone?.trim() || "+998 90 123 45 67",
          passwordHash: String(password),
          preferredLanguage: preferredLanguage || "RU",
          preferredCurrency: preferredCurrency || "USD",
        })
        .returning();

      return NextResponse.json({
        user: {
          id: created.id,
          name: created.name,
          email: created.email,
          phone: created.phone,
          preferredLanguage: created.preferredLanguage,
          preferredCurrency: created.preferredCurrency,
        },
      });
    }

    const user = found[0];
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        preferredLanguage: user.preferredLanguage,
        preferredCurrency: user.preferredCurrency,
      },
    });
  } catch (error) {
    console.error("Auth API error:", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
