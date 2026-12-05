import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IATA_CODE = /^[A-Z]{3}$/;
const DATE_VALUE = /^\d{4}-\d{2}(-\d{2})?$/;
const CURRENCIES = new Set([
  "RUB", "USD", "EUR", "UZS", "KGS", "TJS", "KZT",
  "BYN", "AZN", "GEL", "TRY", "AED", "GBP", "CNY", "JPY",
  "KRW", "INR", "CHF", "CAD", "SAR",
]);

type TravelpayoutsTicket = {
  price?: number;
  airline?: string;
  flight_number?: number | string;
  departure_at?: string;
  return_at?: string | null;
  expires_at?: string;
  transfers?: number;
  number_of_changes?: number;
};

type TravelpayoutsResponse = {
  success?: boolean;
  data?: Record<string, Record<string, TravelpayoutsTicket>>;
  error?: string | null;
};

export async function GET(request: NextRequest) {
  const token = process.env.TRAVELPAYOUTS_TOKEN;

  if (!token) {
    return NextResponse.json(
      { success: false, error: "TRAVELPAYOUTS_TOKEN is not configured on the server." },
      { status: 503 },
    );
  }

  const params = request.nextUrl.searchParams;
  const origin = (params.get("origin") ?? "").trim().toUpperCase();
  const destination = (params.get("destination") ?? "").trim().toUpperCase();
  const departDate = params.get("departDate")?.trim();
  const returnDate = params.get("returnDate")?.trim();
  const currency = (params.get("currency") ?? "RUB").trim().toUpperCase();

  if (!IATA_CODE.test(origin) || !IATA_CODE.test(destination) || origin === destination) {
    return NextResponse.json(
      { success: false, error: "Укажите корректные IATA-коды городов вылета и прилёта." },
      { status: 400 },
    );
  }

  const isValidTravelDate = (value: string) => {
    if (!DATE_VALUE.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    if (month < 1 || month > 12) return false;
    if (day !== undefined) {
      const parsed = new Date(Date.UTC(year, month - 1, day));
      return parsed.getUTCFullYear() === year
        && parsed.getUTCMonth() === month - 1
        && parsed.getUTCDate() === day;
    }
    return true;
  };

  if ((departDate && !isValidTravelDate(departDate)) || (returnDate && !isValidTravelDate(returnDate))) {
    return NextResponse.json(
      { success: false, error: "Укажите существующую дату в формате YYYY-MM или YYYY-MM-DD." },
      { status: 400 },
    );
  }

  if (returnDate && departDate && returnDate < departDate) {
    return NextResponse.json(
      { success: false, error: "Дата возвращения не может быть раньше даты вылета." },
      { status: 400 },
    );
  }

  if (!CURRENCIES.has(currency)) {
    return NextResponse.json(
      { success: false, error: "Неподдерживаемая валюта." },
      { status: 400 },
    );
  }

  // Travelpayouts cached-prices endpoint expects city IATA codes.
  // The UI may show a specific Moscow airport (SVO/DME/VKO), but the API
  // route must use the metropolitan city code MOW.
  const providerOrigin = ["SVO", "DME", "VKO"].includes(origin) ? "MOW" : origin;
  const providerDestination = ["SVO", "DME", "VKO"].includes(destination) ? "MOW" : destination;

  const apiUrl = new URL("https://api.travelpayouts.com/v1/prices/cheap");
  apiUrl.searchParams.set("origin", providerOrigin);
  apiUrl.searchParams.set("destination", providerDestination);
  apiUrl.searchParams.set("currency", currency);
  if (departDate) apiUrl.searchParams.set("depart_date", departDate);
  if (returnDate) apiUrl.searchParams.set("return_date", returnDate);

  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "X-Access-Token": token,
        "Accept": "application/json",
        "Accept-Encoding": "gzip, deflate",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    // Read as text first: the provider may return plain text (for example,
    // "Unauthorized") instead of JSON. Never let that crash response handling.
    const responseText = await response.text();
    let payload: TravelpayoutsResponse = {};
    let responseIsJson = false;

    try {
      payload = JSON.parse(responseText) as TravelpayoutsResponse;
      responseIsJson = true;
    } catch {
      // Keep provider response details in server logs only; never log the token.
    }

    if (!response.ok || !responseIsJson || payload.success === false) {
      const plainTextError = responseText.trim().slice(0, 300);
      const isUnauthorized =
        response.status === 401 ||
        response.status === 403 ||
        /unauthorized|forbidden/i.test(plainTextError);
      const userMessage = isUnauthorized
        ? "Travelpayouts отклонил запрос: нет доступа к этому API или токен не принят. Проверьте права доступа к Flight Data API в аккаунте Travelpayouts."
        : payload.error || (plainTextError || "Travelpayouts не смог выполнить поиск.");

      console.error("[flight-search] Travelpayouts API error", {
        origin,
        destination,
        providerOrigin,
        providerDestination,
        departDate: departDate ?? null,
        providerStatus: response.status,
        responseIsJson,
        responseSuccess: payload.success ?? null,
        providerError: payload.error ?? null,
        responseText: responseIsJson ? null : plainTextError,
        responseDataIsNull: payload.data == null,
      });

      return NextResponse.json(
        {
          success: false,
          error: userMessage,
          providerStatus: response.status,
        },
        { status: isUnauthorized ? 502 : (response.status >= 400 && response.status < 600 ? response.status : 502) },
      );
    }

    const destinationData = payload.data?.[providerDestination] ?? {};
    const rawTickets = Object.values(destinationData)
      .filter((ticket): ticket is TravelpayoutsTicket => Boolean(ticket));
    const flights = rawTickets
      .filter((ticket): ticket is TravelpayoutsTicket => Boolean(ticket))
      .map((ticket) => ({
        price: Number(ticket.price),
        currency,
        airline: ticket.airline ?? null,
        flightNumber: ticket.flight_number ?? null,
        departureAt: ticket.departure_at ?? null,
        returnAt: ticket.return_at ?? null,
        expiresAt: ticket.expires_at ?? null,
        transfers: ticket.transfers == null && ticket.number_of_changes == null ? null : Number(ticket.transfers ?? ticket.number_of_changes),
      }))
      .filter((ticket) => {
        if (!Number.isFinite(ticket.price) || ticket.price <= 0) return false;
        if (ticket.expiresAt && new Date(ticket.expiresAt).getTime() <= Date.now()) return false;
        if (departDate && (!ticket.departureAt || !ticket.departureAt.startsWith(departDate))) return false;
        if (returnDate && (!ticket.returnAt || !ticket.returnAt.startsWith(returnDate))) return false;
        return true;
      })
      .sort((a, b) => a.price - b.price);

    console.info("[flight-search] Travelpayouts response", {
      origin,
      destination,
      providerOrigin,
      providerDestination,
      departDate: departDate ?? null,
      providerStatus: response.status,
      responseSuccess: payload.success ?? null,
      dataKeys: payload.data ? Object.keys(payload.data) : [],
      rawTicketCount: rawTickets.length,
      mappedFlightCount: flights.length,
    });

    return NextResponse.json({
      success: true,
      source: "travelpayouts-data-api",
      cachedData: true,
      notice: "Цены получены из кэшированных поисков Travelpayouts. Перед покупкой проверьте актуальную стоимость у продавца.",
      route: { origin, destination, providerOrigin, providerDestination, departDate: departDate ?? null, returnDate: returnDate ?? null },
      currency,
      count: flights.length,
      flights,
    });
  } catch (error) {
    console.error("[flight-search] Request failed", {
      origin,
      destination,
      providerOrigin,
      providerDestination,
      departDate: departDate ?? null,
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorMessage: error instanceof Error ? error.message : String(error),
    });
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "Travelpayouts не ответил за 15 секунд. Попробуйте ещё раз."
        : "Не удалось связаться с Travelpayouts. Попробуйте позже.";

    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}
