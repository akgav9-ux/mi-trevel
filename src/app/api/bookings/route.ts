import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const allBookings = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt))
      .limit(50);

    return NextResponse.json({ bookings: allBookings });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json({ bookings: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bookingCode =
      body.bookingCode ||
      `MT-${Math.floor(10000 + Math.random() * 90000)}`;

    const [created] = await db
      .insert(bookings)
      .values({
        userId: body.userId ? Number(body.userId) : null,
        bookingCode,
        category: body.category || "flights",
        itemId: body.itemId || "fl-uz-1",
        airline: body.airline || "Uzbekistan Airways",
        fromCity: body.fromCity || "Санкт-Петербург",
        fromCode: body.fromCode || "LED",
        toCity: body.toCity || "Ташкент",
        toCode: body.toCode || "TAS",
        departTime: body.departTime || "21:50",
        arriveTime: body.arriveTime || "05:40",
        departDate: body.departDate || "12 дек. 2026",
        returnDate: body.returnDate || "19 дек. 2026",
        duration: body.duration || "4 ч 50 мин",
        passengerName: body.passengerName || "IVAN IVANOV",
        passengerPassport: body.passengerPassport || "AA 1234567",
        passengerEmail: body.passengerEmail || "traveler@mi-trevel.com",
        passengerPhone: body.passengerPhone || "+998 90 123 45 67",
        passengersCount: Number(body.passengersCount) || 1,
        cabinClass: body.cabinClass || "economy",
        priceUsd: Number(body.priceUsd) || 180,
        currency: body.currency || "USD",
        formattedTotal: body.formattedTotal || "180 $",
        status: "confirmed",
      })
      .returning();

    return NextResponse.json({ booking: created });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    await db.delete(bookings).where(eq(bookings.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to delete booking" },
      { status: 500 }
    );
  }
}
