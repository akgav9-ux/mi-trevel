import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { getSessionUser } from "@/lib/auth-session";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ error: "Требуется вход в аккаунт" }, { status: 401 });
    }

    const allBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, user.id))
      .orderBy(desc(bookings.createdAt))
      .limit(50);

    return NextResponse.json({ bookings: allBookings });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json({ error: "Не удалось загрузить бронирования" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ error: "Войдите в аккаунт, чтобы оформить заявку" }, { status: 401 });
    }

    const body = await req.json();
    const passengerName = String(body.passengerName || "").trim();
    const passengerPassport = String(body.passengerPassport || "").trim();
    const passengerEmail = String(body.passengerEmail || user.email).trim().toLowerCase();
    const passengerPhone = String(body.passengerPhone || user.phone || "").trim();

    if (!passengerName || !passengerPassport || !passengerEmail || !passengerPhone) {
      return NextResponse.json(
        { error: "Заполните имя, паспорт, email и телефон пассажира" },
        { status: 400 }
      );
    }

    const bookingCode = `MT-${randomBookingCode()}`;
    const [created] = await db
      .insert(bookings)
      .values({
        userId: user.id,
        bookingCode,
        category: String(body.category || "flights").slice(0, 20),
        itemId: String(body.itemId || "").slice(0, 100),
        airline: String(body.airline || "").slice(0, 120),
        fromCity: String(body.fromCity || "").slice(0, 120),
        fromCode: String(body.fromCode || "").slice(0, 10),
        toCity: String(body.toCity || "").slice(0, 120),
        toCode: String(body.toCode || "").slice(0, 10),
        departTime: String(body.departTime || "").slice(0, 20),
        arriveTime: String(body.arriveTime || "").slice(0, 20),
        departDate: String(body.departDate || "").slice(0, 40),
        returnDate: String(body.returnDate || "").slice(0, 40),
        duration: String(body.duration || "").slice(0, 60),
        passengerName: passengerName.slice(0, 120),
        passengerPassport: passengerPassport.slice(0, 40),
        passengerEmail: passengerEmail.slice(0, 254),
        passengerPhone: passengerPhone.slice(0, 30),
        passengersCount: Math.max(1, Math.min(9, Number(body.passengersCount) || 1)),
        cabinClass: String(body.cabinClass || "economy").slice(0, 20),
        priceUsd: Math.max(0, Math.round(Number(body.priceUsd) || 0)),
        currency: String(body.currency || "USD").slice(0, 5),
        formattedTotal: String(body.formattedTotal || "").slice(0, 40),
        // No airline or tour supplier is connected yet, so this is a request, not a confirmed ticket.
        status: "pending",
      })
      .returning();

    return NextResponse.json({ booking: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку" },
      { status: 500 }
    );
  }
}

function randomBookingCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ error: "Требуется вход в аккаунт" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Некорректный номер заявки" }, { status: 400 });
    }

    const deleted = await db
      .delete(bookings)
      .where(and(eq(bookings.id, id), eq(bookings.userId, user.id)))
      .returning({ id: bookings.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/bookings error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить заявку" },
      { status: 500 }
    );
  }
}
