"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  AIRPORTS_DB,
  AirportCity,
  CURRENCIES,
  CurrencyCode,
  FlightOffer,
  INITIAL_FLIGHTS,
  LANGUAGES,
  LanguageCode,
  POPULAR_DESTINATIONS,
  TOUR_OFFERS,
  TRAIN_OFFERS,
  TRANSLATIONS,
  formatMoney,
} from "@/lib/travel-data";
import { AirlineLogo } from "@/components/AirlineLogo";
import { CityAutocomplete } from "@/components/CityAutocomplete";
import {
  ArrowLeftRight,
  Bell,
  BarChart3,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  Home,
  Menu,
  Palmtree,
  Plane,
  Search,
  Send,
  Star,
  Ticket,
  Train,
  User,
  Utensils,
  X,
  ArrowUpDown,
  ArrowRight,
  ShieldCheck,
  Trash2,
} from "lucide-react";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
}

interface BookingRecord {
  id: number;
  bookingCode: string;
  category: string;
  airline: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  departTime: string;
  arriveTime: string;
  departDate: string;
  returnDate: string;
  duration: string;
  passengerName: string;
  passengerPassport: string;
  passengersCount: number;
  cabinClass: string;
  formattedTotal: string;
  status: string;
}


interface CachedFlightResult {
  price: number;
  currency: string;
  airline: string | null;
  flightNumber: string | number | null;
  departureAt: string | null;
  returnAt: string | null;
  expiresAt: string | null;
  transfers: number | null;
}

const AVAILABLE_DATES = [
  { id: "10-dec", ru: "10 дек. 2026", short: "10 дек.", factor: 0.95 },
  { id: "11-dec", ru: "11 дек. 2026", short: "11 дек.", factor: 1.05 },
  { id: "12-dec", ru: "12 дек. 2026", short: "12 дек.", factor: 1.0 },
  { id: "13-dec", ru: "13 дек. 2026", short: "13 дек.", factor: 1.12 },
  { id: "14-dec", ru: "14 дек. 2026", short: "14 дек.", factor: 0.89 },
  { id: "15-dec", ru: "15 дек. 2026", short: "15 дек.", factor: 0.92 },
  { id: "19-dec", ru: "19 дек. 2026", short: "19 дек.", factor: 1.0 },
  { id: "22-dec", ru: "22 дек. 2026", short: "22 дек.", factor: 1.15 },
  { id: "25-dec", ru: "25 дек. 2026", short: "25 дек.", factor: 1.25 },
];


const RU_MONTHS = ["янв.", "фев.", "мар.", "апр.", "май", "июн.", "июл.", "авг.", "сен.", "окт.", "ноя.", "дек."];
const RU_MONTH_LOOKUP: Record<string, number> = { янв: 0, фев: 1, мар: 2, апр: 3, май: 4, июн: 5, июл: 6, авг: 7, сен: 8, окт: 9, ноя: 10, дек: 11 };

function parseTravelDate(value: string): Date | null {
  const match = value.match(/^(\d{1,2})\s+([а-яё]+)\.?\s+(\d{4})$/i);
  if (!match) return null;
  const month = RU_MONTH_LOOKUP[match[2].toLowerCase()];
  return month === undefined ? null : new Date(Number(match[3]), month, Number(match[1]));
}

function formatTravelDate(date: Date): string {
  return date.getDate() + " " + RU_MONTHS[date.getMonth()] + " " + date.getFullYear();
}

function FlightDateCalendar({ selectedDate, onSelect, currency, lang, minDate }: {
  selectedDate: string; onSelect: (date: string) => void; currency: CurrencyCode; lang: LanguageCode; minDate?: string;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() + 4, 1);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const selected = parseTravelDate(selectedDate);
    const start = selected && selected >= today ? selected : today;
    return new Date(start.getFullYear(), start.getMonth(), 1);
  });
  const selected = parseTravelDate(selectedDate);
  const minimum = minDate ? parseTravelDate(minDate) : null;
  const locale = lang === "RU" ? "ru-RU" : lang === "UZ" ? "uz-UZ" : lang === "KG" ? "ky-KG" : lang === "TJ" ? "tg-TJ" : lang === "KZ" ? "kk-KZ" : "en-GB";
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(visibleMonth);
  const weekdays = lang === "RU" ? ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"] : lang === "UZ" ? ["Du","Se","Cho","Pa","Ju","Sha","Ya"] : ["Mo","Tu","We","Th","Fr","Sa","Su"];
  const offset = (visibleMonth.getDay() + 6) % 7;
  const count = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const back = visibleMonth > firstMonth;
  const forward = visibleMonth < lastMonth;
  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
      <div className="mb-2 flex items-center justify-between gap-2">
        <button type="button" aria-label="Предыдущий месяц" disabled={!back} onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
        <div className="text-sm font-bold capitalize text-[#0B1B36]">{title}</div>
        <button type="button" aria-label="Следующий месяц" disabled={!forward} onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="mb-1 text-center text-[10px] text-slate-400">Демо-цены ориентировочные, не подтверждены поставщиком</div>
      <div className="grid grid-cols-7 gap-1">
        {weekdays.map((day) => <div key={day} className="py-1 text-center text-[10px] font-semibold text-slate-400">{day}</div>)}
        {Array.from({ length: offset }, (_, i) => <div key={"blank-" + i} />)}
        {Array.from({ length: count }, (_, i) => {
          const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), i + 1);
          const past = date < today || (!!minimum && date < minimum);
          const active = !!selected && date.toDateString() === selected.toDateString();
          const seed = (date.getFullYear() * 13 + (date.getMonth() + 1) * 7 + date.getDate() * 3) % 17;
          const known = date.getFullYear() === 2026 && date.getMonth() === 11 ? AVAILABLE_DATES.find((item) => item.id === (i + 1) + "-dec") : undefined;
          const price = Math.round(180 * (known?.factor ?? (0.92 + seed / 100)));
          return <button key={date.toISOString()} type="button" disabled={past} onClick={() => onSelect(formatTravelDate(date))} className={"flex min-h-[47px] min-w-0 flex-col items-center justify-center rounded-lg border px-0.5 py-1 transition disabled:cursor-not-allowed disabled:opacity-25 " + (active ? "border-[#1764D2] bg-blue-50 text-[#1764D2]" : "border-transparent hover:border-blue-100 hover:bg-blue-50")}>
            <span className={"text-[11px] " + (active ? "font-bold" : "font-medium text-slate-700")}>{i + 1}</span>
            <span className="text-[8px] font-semibold leading-tight text-[#1764D2]">{formatMoney(price, currency)}</span>
          </button>;
        })}
      </div>
    </div>
  );
}

export function AsiyaAirApp() {
  // Language & Currency State
  const [lang, setLang] = useState<LanguageCode>("RU");
  const [currency, setCurrency] = useState<CurrencyCode>("RUB");
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  // Layout follows the actual viewport; no manual switch is shown.
  const [viewMode, setViewMode] = useState<"pc" | "mobile">("pc");

  // Active Category: flights | trains | tours
  const [category, setCategory] = useState<"flights" | "trains" | "tours">("flights");

  // PC Search Route (Matches Image 1: Санкт-Петербург LED -> Ташкент TAS)
  const [pcFromCode, setPcFromCode] = useState<string>("LED");
  const [pcToCode, setPcToCode] = useState<string>("TAS");

  // Mobile Search Route (Matches Image 2: Ташкент TAS -> Стамбул IST)
  const [mobileFromCode, setMobileFromCode] = useState<string>("TAS");
  const [mobileToCode, setMobileToCode] = useState<string>("IST");

  // Dates & Passengers
  const [departDate, setDepartDate] = useState<string>("12 дек. 2026");
  const [returnDate, setReturnDate] = useState<string>("");
  const [departPickerOpen, setDepartPickerOpen] = useState(false);
  const [returnPickerOpen, setReturnPickerOpen] = useState(false);
  const [mobileDatePickerOpen, setMobileDatePickerOpen] = useState(false);
  const [mobileCalendarTarget, setMobileCalendarTarget] = useState<"depart" | "return">("depart");

  const [adults, setAdults] = useState<number>(1);
  const [childrenCount, setChildrenCount] = useState<number>(0);
  const [infants, setInfants] = useState<number>(0);
  const [cabinClass, setCabinClass] = useState<"economy" | "business" | "first">("economy");
  const [passengerDropdownOpen, setPassengerDropdownOpen] = useState(false);
  const [mobilePassengerOpen, setMobilePassengerOpen] = useState(false);

  // Sidebar Filters State (PC Version)
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(1200);
  const [priceOpen, setPriceOpen] = useState(true);
  const [transfersOpen, setTransfersOpen] = useState(true);
  const [airlinesOpen, setAirlinesOpen] = useState(true);
  const [timeOpen, setTimeOpen] = useState(true);

  const [selectedStops, setSelectedStops] = useState<number[]>([0, 1, 2]); // all selected by default
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [showAllAirlines, setShowAllAirlines] = useState(false);
  const [departureTimeFilter, setDepartureTimeFilter] = useState<
    "any" | "morning" | "day" | "evening"
  >("any");

  // Sort State
  const [sortBy, setSortBy] = useState<"price" | "time" | "duration">("price");
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  // Database-synced states
  const [user, setUser] = useState<UserProfile | null>(null);
  const [favoritesList, setFavoritesList] = useState<string[]>([]);
  const [bookingsList, setBookingsList] = useState<BookingRecord[]>([]);

  // Modals State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [bookingOffer, setBookingOffer] = useState<FlightOffer | null>(null);
  const [passengerName, setPassengerName] = useState("");
  const [passengerPassport, setPassengerPassport] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState<BookingRecord | null>(null);

  const [favoritesModalOpen, setFavoritesModalOpen] = useState(false);
  const [myTicketsModalOpen, setMyTicketsModalOpen] = useState(false);
  const [priceAlertModalOpen, setPriceAlertModalOpen] = useState(false);
  const [priceAlertEmail, setPriceAlertEmail] = useState("");
  const [priceAlertSuccess, setPriceAlertSuccess] = useState(false);
  const [priceChartModalOpen, setPriceChartModalOpen] = useState(false);
  const [allDestinationsModalOpen, setAllDestinationsModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [mobileActiveTab, setMobileActiveTab] = useState<
    "home" | "tickets" | "favorites" | "profile"
  >("home");
  const [mobileShowResults, setMobileShowResults] = useState(false);
  const [flightSearchLoading, setFlightSearchLoading] = useState(false);
  const [flightSearchError, setFlightSearchError] = useState("");
  const [flightSearchDone, setFlightSearchDone] = useState(false);
  const [cachedFlights, setCachedFlights] = useState<CachedFlightResult[]>([]);

  const t = TRANSLATIONS[lang];
  const demoNotice = {
    RU: "Демо-предложения: цены и наличие мест не подтверждены поставщиком.",
    UZ: "Demo takliflar: narxlar va joylar hamkor tomonidan tasdiqlanmagan.",
    KG: "Демо сунуштар: баалар жана бош орундар өнөктөш тарабынан ырасталган эмес.",
    TJ: "Пешниҳодҳои намоишӣ: нарх ва ҷойҳо аз ҷониби шарик тасдиқ нашудаанд.",
    KZ: "Демо ұсыныстар: бағалар мен орындар серіктес тарапынан расталмаған.",
  }[lang];
  const currentCurrencyObj =
    CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  // Restore each visitor's language and currency choice across page reloads.
  useEffect(() => {
    try {
      const savedLanguage = window.localStorage.getItem("mi-trevel-language");
      const savedCurrency = window.localStorage.getItem("mi-trevel-currency");

      if (LANGUAGES.some((item) => item.code === savedLanguage)) {
        setLang(savedLanguage as LanguageCode);
      }
      if (CURRENCIES.some((item) => item.code === savedCurrency)) {
        setCurrency(savedCurrency as CurrencyCode);
      }
    } catch (error) {
      console.warn("Could not restore language/currency preferences:", error);
    } finally {
      setPreferencesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    try {
      window.localStorage.setItem("mi-trevel-language", lang);
      window.localStorage.setItem("mi-trevel-currency", currency);
    } catch (error) {
      console.warn("Could not save language/currency preferences:", error);
    }
  }, [lang, currency, preferencesLoaded]);

  // Keep the correct layout after rotation, resize, or split-screen changes.
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const updateLayout = () => setViewMode(media.matches ? "mobile" : "pc");
    updateLayout();
    media.addEventListener("change", updateLayout);
    return () => media.removeEventListener("change", updateLayout);
  }, []);

  // Load initial bookings & favorites from PostgreSQL API
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [bRes, fRes, authRes] = await Promise.all([
          fetch("/api/bookings"),
          fetch("/api/favorites"),
          fetch("/api/auth"),
        ]);
        if (bRes.ok) {
          const bData = await bRes.json();
          if (Array.isArray(bData.bookings)) {
            setBookingsList(bData.bookings);
          }
        }
        if (fRes.ok) {
          const fData = await fRes.json();
          if (Array.isArray(fData.favorites)) {
            setFavoritesList(fData.favorites);
          }
        }
        if (authRes.ok) {
          const authData = await authRes.json();
          if (authData.user) {
            setUser(authData.user);
            setPassengerName(authData.user.name.toUpperCase());
            setPassengerEmail(authData.user.email);
            setPassengerPhone(authData.user.phone || "");
          }
        }
      } catch (e) {
        console.error("Error loading initial data:", e);
      }
    }
    loadInitialData();
  }, []);

  const totalPassengers = adults + childrenCount + infants;

  const handleFlightSearch = async (isMobile = false) => {
    const origin = (isMobile ? mobileFromCode : pcFromCode).toUpperCase();
    const destination = (isMobile ? mobileToCode : pcToCode).toUpperCase();
    const toIsoDate = (value: string) => {
      const parsed = parseTravelDate(value);
      if (!parsed) return "";
      return [parsed.getFullYear(), String(parsed.getMonth() + 1).padStart(2, "0"), String(parsed.getDate()).padStart(2, "0")].join("-");
    };

    setFlightSearchLoading(true);
    setFlightSearchError("");
    setFlightSearchDone(false);
    setCachedFlights([]);
    if (isMobile) setMobileShowResults(true);

    try {
      const query = new URLSearchParams({ origin, destination, currency });
      const departure = toIsoDate(departDate);
      const returning = toIsoDate(returnDate);
      if (departure) query.set("departDate", departure);
      if (returning) query.set("returnDate", returning);
      const response = await fetch(`/api/flights/search?${query.toString()}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || "Не удалось получить цены. Попробуйте позже.");
      }
      setCachedFlights(Array.isArray(payload.flights) ? payload.flights : []);
      setFlightSearchDone(true);
    } catch (error) {
      setFlightSearchError(error instanceof Error ? error.message : "Ошибка поиска авиабилетов.");
      setFlightSearchDone(true);
    } finally {
      setFlightSearchLoading(false);
    }
  };

  const formatCachedPrice = (price: number, code: string) => new Intl.NumberFormat(lang === "RU" ? "ru-RU" : "en-US", {
    style: "currency", currency: code, maximumFractionDigits: 0,
  }).format(price);
  const formatCachedDateTime = (value: string | null) => value
    ? new Intl.DateTimeFormat(lang === "RU" ? "ru-RU" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value))
    : "Дата не указана";

  const changeAdults = (next: number) => { const safe = Math.max(1, Math.min(9 - childrenCount - infants, next)); setAdults(safe); if (infants > safe) setInfants(safe); };
  const changeChildren = (next: number) => setChildrenCount(Math.max(0, Math.min(6, 9 - adults - infants, next)));
  const changeInfants = (next: number) => setInfants(Math.max(0, Math.min(4, adults, 9 - adults - childrenCount, next)));
  const selectDepartDate = (date: string) => { setDepartDate(date); const next = parseTravelDate(date); const back = parseTravelDate(returnDate); if (next && back && back < next) setReturnDate(date); };
  const selectReturnDate = (date: string) => { const next = parseTravelDate(date); const outbound = parseTravelDate(departDate); if (next && outbound && next < outbound) setDepartDate(date); setReturnDate(date); };

  const cabinMultiplier =
    cabinClass === "business" ? 1.8 : cabinClass === "first" ? 2.6 : 1;

  // Dynamic Offers based on category & selected cities
  const activeOffers = useMemo(() => {
    const activeFrom = viewMode === "mobile" ? mobileFromCode : pcFromCode;
    const activeTo = viewMode === "mobile" ? mobileToCode : pcToCode;

    let baseList: FlightOffer[] = [];
    if (category === "flights") {
      baseList = INITIAL_FLIGHTS.map((fl) => ({
        ...fl,
        fromCode: activeFrom,
        toCode: activeTo,
        priceUsd: Math.round(fl.priceUsd * cabinMultiplier),
      }));
    } else if (category === "trains") {
      baseList = TRAIN_OFFERS.map((tr) => ({
        ...tr,
        fromCode: activeFrom,
        toCode: activeTo,
        priceUsd: Math.round(tr.priceUsd * cabinMultiplier),
      }));
    } else {
      baseList = TOUR_OFFERS.map((tour) => ({
        ...tour,
        fromCode: activeFrom,
        toCode: activeTo,
        priceUsd: Math.round(tour.priceUsd * cabinMultiplier),
      }));
    }

    // Apply filters
    const filtered = baseList.filter((item) => {
      if (item.priceUsd > maxPriceUsd) return false;
      if (selectedStops.length > 0 && !selectedStops.includes(item.stops)) {
        return false;
      }
      if (
        selectedAirlines.length > 0 &&
        !selectedAirlines.includes(item.airlineId)
      ) {
        return false;
      }
      if (
        departureTimeFilter !== "any" &&
        item.timeOfDay !== departureTimeFilter
      ) {
        return false;
      }
      return true;
    });

    // Apply sorting
    return [...filtered].sort((a, b) => {
      if (sortBy === "price") return a.priceUsd - b.priceUsd;
      if (sortBy === "duration") return a.durationMinutes - b.durationMinutes;
      return a.departTime.localeCompare(b.departTime);
    });
  }, [
    category,
    viewMode,
    pcFromCode,
    pcToCode,
    mobileFromCode,
    mobileToCode,
    cabinMultiplier,
    maxPriceUsd,
    selectedStops,
    selectedAirlines,
    departureTimeFilter,
    sortBy,
  ]);

  // Toggle favorite item
  const handleToggleFavorite = async (itemId: string, itemType = "flight") => {
    setFavoritesList((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
    try {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId,
          itemType,
        }),
      });
    } catch (e) {
      console.error("Failed to toggle favorite:", e);
    }
  };

  // Toggle transfer filter
  const handleToggleStop = (stopVal: number) => {
    setSelectedStops((prev) => {
      if (prev.includes(stopVal)) {
        return prev.filter((s) => s !== stopVal);
      }
      return [...prev, stopVal];
    });
  };

  const allStopsChecked = selectedStops.length === 3;
  const handleToggleAllStops = () => {
    if (allStopsChecked) {
      setSelectedStops([0]);
    } else {
      setSelectedStops([0, 1, 2]);
    }
  };

  // Toggle airline filter
  const handleToggleAirline = (airlineId: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(airlineId)
        ? prev.filter((id) => id !== airlineId)
        : [...prev, airlineId]
    );
  };

  // Handle Login / Registration
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: authTab,
          name: authName,
          email: authEmail,
          phone: authPhone,
          password: authPassword,
          preferredLanguage: lang,
          preferredCurrency: currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Ошибка авторизации");
      } else if (data.user) {
        setUser(data.user);
        setAuthPassword("");
        const bookingsRes = await fetch("/api/bookings");
        if (bookingsRes.ok) {
          const bookingsData = await bookingsRes.json();
          if (Array.isArray(bookingsData.bookings)) {
            setBookingsList(bookingsData.bookings);
          }
        }
        setPassengerName(data.user.name.toUpperCase());
        setPassengerEmail(data.user.email);
        setPassengerPhone(data.user.phone || "+998 90 123 45 67");
        setAuthModalOpen(false);
      }
    } catch {
      setAuthError("Ошибка соединения с сервером");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setBookingsList([]);
      setAuthModalOpen(false);
    }
  };

  // Open booking modal
  const handleOpenBooking = (offer: FlightOffer) => {
    setBookingOffer(offer);
    setBookingSuccess(null);
    setBookingError("");
    if (!passengerName && user) setPassengerName(user.name.toUpperCase());
    if (!passengerEmail && user) setPassengerEmail(user.email);
  };

  // Submit booking to PostgreSQL
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingOffer) return;
    if (!user) {
      setBookingOffer(null);
      setAuthTab("login");
      setAuthModalOpen(true);
      setAuthError("Войдите или зарегистрируйтесь, чтобы отправить заявку.");
      return;
    }
    setBookingError("");
    setBookingLoading(true);

    const fromObj =
      AIRPORTS_DB.find((a) => a.code === bookingOffer.fromCode) ||
      AIRPORTS_DB[0];
    const toObj =
      AIRPORTS_DB.find((a) => a.code === bookingOffer.toCode) || AIRPORTS_DB[1];

    const totalUsd = bookingOffer.priceUsd * totalPassengers;
    const formattedTotal = formatMoney(totalUsd, currency);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id || null,
          category: bookingOffer.category,
          itemId: bookingOffer.id,
          airline: bookingOffer.airlineName[lang],
          fromCity: fromObj.city[lang],
          fromCode: bookingOffer.fromCode,
          toCity: toObj.city[lang],
          toCode: bookingOffer.toCode,
          departTime: bookingOffer.departTime,
          arriveTime: bookingOffer.arriveTime,
          departDate,
          returnDate,
          duration: bookingOffer.durationText[lang],
          passengerName,
          passengerPassport,
          passengerEmail: passengerEmail || user.email,
          passengerPhone,
          passengersCount: totalPassengers,
          cabinClass,
          priceUsd: totalUsd,
          currency,
          formattedTotal,
        }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookingsList((prev) => [data.booking, ...prev]);
        setBookingSuccess(data.booking);
      } else {
        setBookingError(data.error || "Не удалось отправить заявку");
      }
    } catch (err) {
      console.error("Failed to create booking:", err);
      setBookingError("Ошибка соединения. Заявка не отправлена.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Delete a booking
  const handleDeleteBooking = async (id: number) => {
    setBookingsList((prev) => prev.filter((b) => b.id !== id));
    try {
      await fetch(`/api/bookings?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.error("Delete booking error:", e);
    }
  };

  // Subscribe to price alert
  const handlePriceAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "price_alert",
          email: priceAlertEmail || user?.email || "user@mi-trevel.com",
          fromCode: viewMode === "mobile" ? mobileFromCode : pcFromCode,
          toCode: viewMode === "mobile" ? mobileToCode : pcToCode,
          targetPriceUsd: 150,
        }),
      });
      setPriceAlertSuccess(true);
      setTimeout(() => {
        setPriceAlertSuccess(false);
        setPriceAlertModalOpen(false);
      }, 1800);
    } catch (e) {
      console.error(e);
    }
  };

  const sidebarAirlines = [
    { id: "uzbekistan", name: "Uzbekistan Airways", minUsd: 180 },
    { id: "turkish", name: "Turkish Airlines", minUsd: 210 },
    { id: "flydubai", name: "FlyDubai", minUsd: 230 },
    { id: "aeroflot", name: "Аэрофлот", minUsd: 240 },
    { id: "qanot", name: "Qanot Sharq", minUsd: 120 },
    { id: "airastana", name: "Air Astana", minUsd: 100 },
    { id: "somonair", name: "Somon Air", minUsd: 195 },
  ];

  const displayedAirlines = showAllAirlines
    ? sidebarAirlines
    : sidebarAirlines.slice(0, 3);

  const cabinLabel =
    cabinClass === "business"
      ? t.businessClass
      : cabinClass === "first"
      ? t.firstClass
      : t.economyClass;

  // ============================================================================
  // RENDER: 1. PC VERSION (EXACT REPLICA OF IMAGE 1)
  // ============================================================================
  const renderPcVersion = () => (
    <div className="min-h-screen w-full bg-[#EEF4FC] text-[#0D1B36] font-sans pb-16">
      {/* Top Navbar + Hero Section with Sky, Clouds, Airplane & Skyline */}
      <div className="relative w-full overflow-visible bg-gradient-to-b from-[#BCE0FD] via-[#D8EEFE] to-[#EEF4FC]">
        {/* Hero Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-right-top bg-no-repeat opacity-95 pointer-events-none"
          style={{
            backgroundImage: `url('/images/hero-plane.jpg')`,
          }}
        />
        {/* Soft left gradient for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#D4ECFF]/95 via-[#DDF0FF]/70 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#EEF4FC] to-transparent pointer-events-none" />

        {/* HEADER BAR */}
        <header className="relative z-30 mx-auto flex max-w-[1240px] items-center justify-between px-6 py-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              setCategory("flights");
              setSelectedAirlines([]);
              setSelectedStops([0, 1, 2]);
              setMaxPriceUsd(1200);
            }}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <img
              src="/asiya-air-icon.svg"
              alt="ASIYA AIR"
              className="h-10 w-10 rounded-full object-cover shadow-md shadow-violet-500/25 transition group-hover:scale-105"
            />
            <span className="text-[24px] font-extrabold tracking-tight text-[#0D1B36]">
              ASIYA AIR
            </span>
          </button>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("flights")}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition cursor-pointer ${
                category === "flights"
                  ? "bg-white/90 text-[#0066FF] shadow-xs"
                  : "text-[#1A2B4C] hover:bg-white/50"
              }`}
            >
              <Plane className="h-4 w-4 text-[#0066FF]" />
              <span>{t.navFlights}</span>
              {category === "flights" && (
                <span className="absolute bottom-0 left-4 right-4 h-[3px] rounded-full bg-[#0066FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCategory("trains")}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition cursor-pointer ${
                category === "trains"
                  ? "bg-white/90 text-[#0066FF] shadow-xs"
                  : "text-[#1A2B4C] hover:bg-white/50"
              }`}
            >
              <Train className="h-4 w-4 text-[#1A2B4C]" />
              <span>{t.navTrains}</span>
              {category === "trains" && (
                <span className="absolute bottom-0 left-4 right-4 h-[3px] rounded-full bg-[#0066FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCategory("tours")}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition cursor-pointer ${
                category === "tours"
                  ? "bg-white/90 text-[#0066FF] shadow-xs"
                  : "text-[#1A2B4C] hover:bg-white/50"
              }`}
            >
              <Palmtree className="h-4 w-4 text-[#1A2B4C]" />
              <span>{t.navTours}</span>
              {category === "tours" && (
                <span className="absolute bottom-0 left-4 right-4 h-[3px] rounded-full bg-[#0066FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setFavoritesModalOpen(true)}
              className="flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold text-[#1A2B4C] hover:bg-white/50 transition cursor-pointer"
            >
              <Heart
                className={`h-4 w-4 ${
                  favoritesList.length > 0
                    ? "fill-rose-500 text-rose-500"
                    : "text-[#1A2B4C]"
                }`}
              />
              <span>{t.navFavorites}</span>
              {favoritesList.length > 0 && (
                <span className="ml-0.5 rounded-full bg-[#0066FF] px-1.5 py-0.2 text-[11px] font-bold text-white">
                  {favoritesList.length}
                </span>
              )}
            </button>

            {bookingsList.length > 0 && (
              <button
                type="button"
                onClick={() => setMyTicketsModalOpen(true)}
                className="flex items-center gap-1.5 rounded-full bg-blue-50/90 px-3.5 py-2 text-[13px] font-semibold text-[#0066FF] hover:bg-white transition cursor-pointer"
              >
                <Ticket className="h-4 w-4" />
                <span>{t.bottomNavTickets}</span>
                <span className="rounded-full bg-[#0066FF] px-1.5 text-[11px] font-bold text-white">
                  {bookingsList.length}
                </span>
              </button>
            )}
          </nav>

          {/* Right Controls: Language, Currency, Login */}
          <div className="flex items-center gap-3">
            {/* Language Dropdown (RU, UZ, KG, TJ, KZ) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangDropdownOpen((o) => !o);
                  setCurrencyDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-semibold text-[#1A2B4C] hover:bg-white/60 transition cursor-pointer"
              >
                <Globe className="h-4 w-4 text-[#1A2B4C]" />
                <span>{lang}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-75" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-100 z-50">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLang(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition cursor-pointer ${
                        lang === l.code
                          ? "bg-blue-50 text-[#0066FF] font-bold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{l.flag}</span>
                        <span>{l.nativeName}</span>
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        {l.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Currency Dropdown (20 Currencies) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setCurrencyDropdownOpen((o) => !o);
                  setLangDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-semibold text-[#1A2B4C] hover:bg-white/60 transition cursor-pointer"
              >
                <span className="font-bold text-[#1A2B4C]">
                  {currentCurrencyObj.symbol}
                </span>
                <span>{currency}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-75" />
              </button>

              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-xl border border-slate-100 z-50">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCurrency(c.code);
                        setCurrencyDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                        currency === c.code
                          ? "bg-blue-50 text-[#0066FF] font-bold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div className="truncate pr-2">
                        <span className="font-bold mr-1.5">{c.code}</span>
                        <span className="text-slate-500">{c.name[lang]}</span>
                      </div>
                      <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">
                        {c.symbol}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Войти / User Button */}
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[14px] font-semibold text-[#0066FF] shadow-sm border border-blue-200/80 hover:bg-blue-50 transition cursor-pointer"
            >
              <User className="h-4 w-4 text-[#0066FF]" />
              <span>{user ? user.name.split(" ")[0] : t.loginBtn}</span>
            </button>
          </div>
        </header>

        {/* HERO CONTENT & SEARCH BAR */}
        <div className="relative z-20 mx-auto max-w-[1240px] px-6 pt-5 pb-6">
          {/* Headline */}
          <div className="max-w-xl">
            <h1 className="text-[46px] sm:text-[52px] font-extrabold leading-[1.08] tracking-tight text-[#0B1832]">
              {t.heroTitle1}
              <br />
              <span className="text-[#0066FF]">{t.heroTitle2}</span>
            </h1>
            <p className="mt-3 text-[16px] font-medium text-[#233559]">
              {t.heroSubtitlePc}
            </p>
          </div>

          {/* Search Category Tabs right above Search Bar */}
          <div className="mt-7 inline-flex items-center gap-1 rounded-t-2xl bg-white/85 backdrop-blur-md p-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setCategory("flights")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-bold transition cursor-pointer ${
                category === "flights"
                  ? "bg-[#0066FF] text-white shadow-sm"
                  : "text-[#1A2B4C] hover:bg-slate-100/80"
              }`}
            >
              <Plane className="h-4 w-4" />
              <span>{t.navFlights}</span>
            </button>

            <button
              type="button"
              onClick={() => setCategory("trains")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-bold transition cursor-pointer ${
                category === "trains"
                  ? "bg-[#0066FF] text-white shadow-sm"
                  : "text-[#1A2B4C] hover:bg-slate-100/80"
              }`}
            >
              <Train className="h-4 w-4" />
              <span>{t.navTrains}</span>
            </button>

            <button
              type="button"
              onClick={() => setCategory("tours")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-bold transition cursor-pointer ${
                category === "tours"
                  ? "bg-[#0066FF] text-white shadow-sm"
                  : "text-[#1A2B4C] hover:bg-slate-100/80"
              }`}
            >
              <Palmtree className="h-4 w-4" />
              <span>{t.navTours}</span>
            </button>
          </div>

          {/* White Horizontal Search Container */}
          <div className="rounded-b-2xl rounded-tr-2xl bg-white p-3 shadow-lg shadow-blue-950/5 border border-white">
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5">
              {/* Field 1: From (Санкт-Петербург LED) */}
              <CityAutocomplete
                valueCode={pcFromCode}
                onSelect={(airport: AirportCity) => setPcFromCode(airport.code)}
                lang={lang}
                variant="pc"
              />

              {/* Swap Button (⇄) */}
              <button
                type="button"
                onClick={() => {
                  const temp = pcFromCode;
                  setPcFromCode(pcToCode);
                  setPcToCode(temp);
                }}
                title="Поменять местами"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F8FC] border border-[#E5ECF6] text-slate-600 hover:bg-blue-50 hover:text-[#0066FF] hover:border-blue-200 transition cursor-pointer"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>

              {/* Field 2: To (Ташкент TAS) */}
              <CityAutocomplete
                valueCode={pcToCode}
                onSelect={(airport: AirportCity) => setPcToCode(airport.code)}
                lang={lang}
                variant="pc"
              />

              {/* Field 3: When (Когда 12 дек. 2026) */}
              <div className="relative flex-1 min-w-[155px]">
                <button
                  type="button"
                  onClick={() => {
                    setDepartPickerOpen((o) => !o);
                    setReturnPickerOpen(false);
                    setPassengerDropdownOpen(false);
                  }}
                  className="flex h-[54px] w-full items-center gap-3 rounded-xl bg-[#F5F8FC] border border-[#E5ECF6] px-3.5 text-left hover:border-blue-300 hover:bg-white transition cursor-pointer"
                >
                  <Calendar className="h-5 w-5 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-400 leading-tight">
                      {t.whenLabel}
                    </div>
                    <div className="truncate text-[14px] font-bold text-[#121F3E] leading-tight mt-0.5">
                      {departDate}
                    </div>
                  </div>
                </button>

                {departPickerOpen && (
                  <div className="absolute left-0 top-[60px] z-50 w-[min(350px,calc(100vw-32px))]">
                    <FlightDateCalendar selectedDate={departDate} currency={currency} lang={lang}
                      onSelect={(date) => { selectDepartDate(date); setDepartPickerOpen(false); }} />
                  </div>
                )}
              </div>

              {/* Field 4: Return (Обратно 19 дек. 2026) */}
              <div className="relative flex-1 min-w-[155px]">
                <button
                  type="button"
                  onClick={() => {
                    setReturnPickerOpen((o) => !o);
                    setDepartPickerOpen(false);
                    setPassengerDropdownOpen(false);
                  }}
                  className="flex h-[54px] w-full items-center gap-3 rounded-xl bg-[#F5F8FC] border border-[#E5ECF6] px-3.5 text-left hover:border-blue-300 hover:bg-white transition cursor-pointer"
                >
                  <Calendar className="h-5 w-5 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-400 leading-tight">
                      {t.returnLabel}
                    </div>
                    <div className="truncate text-[14px] font-bold text-[#121F3E] leading-tight mt-0.5">
                      {returnDate || "—"}
                    </div>
                  </div>
                </button>

                {returnPickerOpen && (
                  <div className="absolute left-0 top-[60px] z-50 w-[min(350px,calc(100vw-32px))]">
                    <FlightDateCalendar selectedDate={returnDate} minDate={departDate} currency={currency} lang={lang}
                      onSelect={(date) => { selectReturnDate(date); setReturnPickerOpen(false); }} />
                  </div>
                )}
              </div>

              {/* Field 5: Passengers & Class (1 пассажир / Эконом) */}
              <div className="relative flex-1 min-w-[165px]">
                <button
                  type="button"
                  onClick={() => {
                    setPassengerDropdownOpen((o) => !o);
                    setDepartPickerOpen(false);
                    setReturnPickerOpen(false);
                  }}
                  className="flex h-[54px] w-full items-center justify-between rounded-xl bg-[#F5F8FC] border border-[#E5ECF6] px-3.5 text-left hover:border-blue-300 hover:bg-white transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#121F3E] leading-tight">
                      <User className="h-3.5 w-3.5 text-slate-500" />
                      <span>
                        {totalPassengers}{" "}
                        {totalPassengers === 1
                          ? t.passengerSingular
                          : t.passengersPlural}
                      </span>
                    </div>
                    
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                </button>

                {passengerDropdownOpen && (
                  <div className="absolute right-0 top-[60px] z-50 w-72 rounded-2xl bg-white p-4 shadow-2xl border border-slate-200">
                    {([
                      { label: t.adultsLabel, value: adults, change: changeAdults, min: 1, max: 9 - childrenCount - infants },
                      { label: t.childrenLabel, value: childrenCount, change: changeChildren, min: 0, max: 9 - adults - infants },
                      { label: t.infantsLabel, value: infants, change: changeInfants, min: 0, max: Math.min(4, adults) },
                    ]).map((item, index) => (
                      <div key={item.label} className={`flex items-center justify-between py-2 ${index ? "border-t border-slate-100" : ""}`}>
                        <span className="text-sm font-semibold text-slate-800">{item.label}</span>
                        <div className="flex items-center gap-3">
                          <button type="button" aria-label={`Уменьшить: ${item.label}`} onClick={() => item.change(item.value - 1)} disabled={item.value <= item.min} className="h-8 w-8 rounded-full border border-slate-200 font-bold text-slate-700 disabled:opacity-40">−</button>
                          <span className="w-5 text-center text-sm font-bold tabular-nums">{item.value}</span>
                          <button type="button" aria-label={`Увеличить: ${item.label}`} onClick={() => item.change(item.value + 1)} disabled={item.value >= item.max} className="h-8 w-8 rounded-full border border-slate-200 font-bold text-slate-700 disabled:opacity-40">+</button>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => setPassengerDropdownOpen(false)} className="mt-3 w-full rounded-xl bg-[#0066FF] py-2 text-xs font-bold text-white">{t.doneBtn}</button>
                  </div>
                )}
              </div>

              {/* Search Button (🔍 Найти билеты) */}
              <button
                type="button"
                onClick={() => {
                  setDepartPickerOpen(false);
                  setReturnPickerOpen(false);
                  setPassengerDropdownOpen(false);
                  if (category === "flights") void handleFlightSearch(false);
                }}
                className="flex h-[54px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0066FF] px-7 text-[15px] font-bold text-white shadow-md shadow-blue-600/25 hover:bg-[#0055D4] active:scale-[0.99] transition cursor-pointer"
              >
                <Search className="h-4 w-4" />
                <span>{t.searchBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT: LEFT SIDEBAR FILTERS + RIGHT RESULTS LIST */}
      <main className="mx-auto mt-2 max-w-[1240px] px-6">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* LEFT SIDEBAR: ФИЛЬТРЫ */}
          <aside className="w-full lg:w-[270px] shrink-0 rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
            <h2 className="text-[19px] font-extrabold text-[#0D1B36]">
              {t.filtersTitle}
            </h2>

            {/* 1. Цена (Price Range) */}
            <div className="mt-5 border-b border-slate-100 pb-5">
              <button
                type="button"
                onClick={() => setPriceOpen((o) => !o)}
                className="flex w-full items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[15px] font-bold text-[#0D1B36]">
                  {t.priceTitle}
                </span>
                {priceOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {priceOpen && (
                <div className="mt-4">
                  <div className="relative flex items-center">
                    <input
                      type="range"
                      min={18}
                      max={1200}
                      value={maxPriceUsd}
                      onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#0066FF] accent-[#0066FF]"
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[13px] font-medium text-slate-700">
                    <span>
                      {t.fromPrice} {formatMoney(18, currency)}
                    </span>
                    <span>
                      {t.toPrice} {formatMoney(maxPriceUsd, currency)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Пересадки (Transfers) */}
            <div className="mt-5 border-b border-slate-100 pb-5">
              <button
                type="button"
                onClick={() => setTransfersOpen((o) => !o)}
                className="flex w-full items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[15px] font-bold text-[#0D1B36]">
                  {t.transfersTitle}
                </span>
                {transfersOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {transfersOpen && (
                <div className="mt-3.5 space-y-2.5">
                  {/* Все варианты */}
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allStopsChecked}
                      onChange={handleToggleAllStops}
                      className="h-4 w-4 rounded border-slate-300 text-[#0066FF] focus:ring-[#0066FF] accent-[#0066FF]"
                    />
                    <span className="text-[13.5px] font-medium text-[#0D1B36]">
                      {t.allOptions}
                    </span>
                  </label>

                  {/* Без пересадок */}
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={
                          !allStopsChecked && selectedStops.includes(0)
                        }
                        onChange={() => {
                          if (allStopsChecked) {
                            setSelectedStops([0]);
                          } else {
                            handleToggleStop(0);
                          }
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-[#0066FF] focus:ring-[#0066FF] accent-[#0066FF]"
                      />
                      <span className="text-[13.5px] text-slate-700">
                        {t.directTransfer}
                      </span>
                    </div>
                    <span className="text-[12.5px] text-slate-400">
                      {t.fromPrice} {formatMoney(180, currency)}
                    </span>
                  </label>

                  {/* 1 пересадка */}
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={
                          !allStopsChecked && selectedStops.includes(1)
                        }
                        onChange={() => {
                          if (allStopsChecked) {
                            setSelectedStops([1]);
                          } else {
                            handleToggleStop(1);
                          }
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-[#0066FF] focus:ring-[#0066FF] accent-[#0066FF]"
                      />
                      <span className="text-[13.5px] text-slate-700">
                        {t.oneTransfer}
                      </span>
                    </div>
                    <span className="text-[12.5px] text-slate-400">
                      {t.fromPrice} {formatMoney(120, currency)}
                    </span>
                  </label>

                  {/* 2 и более */}
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={
                          !allStopsChecked && selectedStops.includes(2)
                        }
                        onChange={() => {
                          if (allStopsChecked) {
                            setSelectedStops([2]);
                          } else {
                            handleToggleStop(2);
                          }
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-[#0066FF] focus:ring-[#0066FF] accent-[#0066FF]"
                      />
                      <span className="text-[13.5px] text-slate-700">
                        {t.twoPlusTransfers}
                      </span>
                    </div>
                    <span className="text-[12.5px] text-slate-400">
                      {t.fromPrice} {formatMoney(100, currency)}
                    </span>
                  </label>
                </div>
              )}
            </div>

            {/* 3. Авиакомпании (Airlines) */}
            <div className="mt-5 border-b border-slate-100 pb-5">
              <button
                type="button"
                onClick={() => setAirlinesOpen((o) => !o)}
                className="flex w-full items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[15px] font-bold text-[#0D1B36]">
                  {t.airlinesTitle}
                </span>
                {airlinesOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {airlinesOpen && (
                <div className="mt-3.5 space-y-2.5">
                  {displayedAirlines.map((air) => {
                    const active = selectedAirlines.includes(air.id);
                    return (
                      <button
                        key={air.id}
                        type="button"
                        onClick={() => handleToggleAirline(air.id)}
                        className={`flex w-full items-center justify-between rounded-lg py-1 px-1 text-left transition cursor-pointer ${
                          active
                            ? "bg-blue-50/90 font-semibold text-[#0066FF]"
                            : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <AirlineLogo airlineId={air.id} size="sm" />
                          <span className="truncate text-[13px]">
                            {air.name}
                          </span>
                        </div>
                        <span className="shrink-0 text-[12.5px] text-slate-400">
                          {t.fromPrice} {formatMoney(air.minUsd, currency)}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowAllAirlines((s) => !s)}
                    className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                  >
                    <span>{showAllAirlines ? t.showLess : t.showMore}</span>
                    {showAllAirlines ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* 4. Время вылета (Departure Time) */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setTimeOpen((o) => !o)}
                className="flex w-full items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[15px] font-bold text-[#0D1B36]">
                  {t.departureTimeTitle}
                </span>
                {timeOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {timeOpen && (
                <div className="mt-3.5 grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: "any", label: t.timeAny },
                      { id: "morning", label: t.timeMorning },
                      { id: "day", label: t.timeDay },
                      { id: "evening", label: t.timeEvening },
                    ] as const
                  ).map((tm) => (
                    <button
                      key={tm.id}
                      type="button"
                      onClick={() => setDepartureTimeFilter(tm.id)}
                      className={`rounded-xl py-2 px-1 text-[12px] font-semibold transition cursor-pointer ${
                        departureTimeFilter === tm.id
                          ? "bg-[#0066FF] text-white shadow-xs"
                          : "bg-[#F5F8FC] text-slate-700 hover:bg-slate-200/70 border border-slate-200/60"
                      }`}
                    >
                      {tm.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* RIGHT COLUMN: FLIGHT RESULTS */}
          <section className="flex-1 w-full min-w-0">
            {/* Top Bar: Найдено 248 рейсов + Сортировать: По цене */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[17px] font-semibold text-[#0D1B36]">
                {t.foundFlightsPrefix}{" "}
                <span className="font-extrabold text-[#0066FF]">
                  {category === "flights" ? (flightSearchDone ? cachedFlights.length : 0) : (activeOffers.length === 7 ? 248 : activeOffers.length * 35)}
                </span>{" "}
                {t.foundFlightsSuffix}
              </div>

              {category !== "flights" && <div className="relative flex items-center gap-2.5">
                <span className="text-[14px] text-slate-500">
                  {t.sortByLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setSortDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[14px] font-semibold text-[#0D1B36] shadow-xs border border-slate-200/80 hover:border-blue-300 transition cursor-pointer"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
                  <span>
                    {sortBy === "price"
                      ? t.sortByPrice
                      : sortBy === "time"
                      ? t.sortByTime
                      : t.sortByDuration}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {sortDropdownOpen && (
                  <div className="absolute right-0 top-11 z-40 w-52 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-100">
                    {(
                      [
                        { id: "price", label: t.sortByPrice },
                        { id: "time", label: t.sortByTime },
                        { id: "duration", label: t.sortByDuration },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSortBy(s.id);
                          setSortDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition cursor-pointer ${
                          sortBy === s.id
                            ? "bg-blue-50 text-[#0066FF] font-bold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span>{s.label}</span>
                        {sortBy === s.id && <Check className="h-4 w-4" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>}
            </div>

            {/* Flight Cards Stack */}
            {category === "flights" ? (
              <div className="space-y-3.5">
                {flightSearchLoading && <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm font-semibold text-blue-800">Ищем цены в кэше Travelpayouts…</div>}
                {flightSearchError && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{flightSearchError}</div>}
                {flightSearchDone && !flightSearchError && cachedFlights.length === 0 && <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">В кэше Travelpayouts не найдено подходящих цен для этого маршрута и даты. Попробуйте изменить дату или направление.</div>}
                {cachedFlights.map((flight, index) => (
                  <article key={`${flight.airline ?? "air"}-${flight.flightNumber ?? index}-${flight.departureAt ?? index}`} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs md:flex md:items-center md:justify-between md:gap-5">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0D1B36]">{flight.airline ?? "Авиакомпания не указана"}{flight.flightNumber ? ` · рейс ${flight.flightNumber}` : ""}</div>
                      <div className="mt-1 text-xs text-slate-500">{pcFromCode} → {pcToCode}</div>
                      <div className="mt-2 text-sm font-semibold text-slate-700">{formatCachedDateTime(flight.departureAt)}</div>
                      {flight.returnAt && <div className="mt-1 text-xs text-slate-500">Обратно: {formatCachedDateTime(flight.returnAt)}</div>}
                      <div className="mt-1 text-xs text-slate-500">{flight.transfers == null ? "Количество пересадок не указано" : flight.transfers === 0 ? "Без пересадок" : `Пересадок: ${flight.transfers}`}</div>
                      {flight.expiresAt && <div className="mt-1 text-[11px] text-slate-400">Цена действительна по данным кэша до: {formatCachedDateTime(flight.expiresAt)}</div>}
                    </div>
                    <div className="mt-3 shrink-0 md:mt-0 md:text-right"><div className="text-xl font-extrabold text-[#0066FF]">{formatCachedPrice(flight.price, flight.currency)}</div><div className="mt-1 text-[11px] text-slate-500">Цена из кэша, проверьте перед покупкой</div></div>
                  </article>
                ))}
                {!flightSearchDone && !flightSearchLoading && !flightSearchError && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">Выберите направление и даты, затем нажмите «Найти билеты», чтобы загрузить цены.</div>}
              </div>
            ) : (
              <>
                <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{demoNotice}</p>
                <div className="space-y-3.5">
              {activeOffers.map((offer) => {
                const isFav = favoritesList.includes(offer.id);
                return (
                  <div
                    key={offer.id}
                    className="relative grid min-w-0 grid-cols-1 gap-3 overflow-hidden rounded-2xl border border-slate-100 bg-white px-4 py-4 shadow-xs transition hover:border-blue-100 hover:shadow-md md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:gap-4 xl:grid-cols-[minmax(135px,0.9fr)_minmax(190px,1.35fr)_minmax(105px,0.75fr)_minmax(135px,0.9fr)] xl:items-center xl:gap-3 xl:px-5 xl:py-4"
                  >
                    {/* Favorite Heart Button in Top-Right */}
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleFavorite(offer.id, offer.category)
                      }
                      aria-label="Favorite"
                      className="absolute right-4 top-4 text-slate-400 hover:text-rose-500 transition cursor-pointer"
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isFav
                            ? "fill-rose-500 text-rose-500"
                            : "text-slate-400"
                        }`}
                      />
                    </button>

                    {/* 1. Airline Logo & Name */}
                    <div className="flex min-w-0 w-full items-center gap-3 xl:gap-2.5">
                      <AirlineLogo airlineId={offer.airlineId} size="md" />
                      <div className="text-[15px] font-bold leading-snug text-[#0D1B36]">
                        {offer.airlineName[lang]}
                      </div>
                    </div>

                    {/* 2. Flight Timeline (21:50 LED --- 4 ч 50 мин / Прямой рейс --- 05:40 TAS) */}
                    <div className="flex min-w-0 w-full items-center justify-center gap-3 xl:gap-2">
                      {/* Departure */}
                      <div className="text-right">
                        <div className="text-[24px] font-extrabold leading-none text-[#0D1B36]">
                          {offer.departTime}
                        </div>
                        <div className="mt-1.5 text-[13px] font-medium text-slate-400">
                          {offer.fromCode}
                        </div>
                      </div>

                      {/* Duration & Direct Line */}
                      <div className="flex min-w-0 flex-1 flex-col items-center">
                        <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500">
                          <Plane className="h-3.5 w-3.5 text-slate-400" />
                          <span>{offer.durationText[lang]}</span>
                        </div>
                        <div className="my-2 h-[2px] w-full bg-slate-200 relative">
                          {offer.stops > 0 && (
                            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-blue-500" />
                          )}
                        </div>
                        <div className="text-[12px] font-medium text-slate-500">
                          {offer.stopsText[lang]}
                        </div>
                      </div>

                      {/* Arrival */}
                      <div className="text-left">
                        <div className="text-[24px] font-extrabold leading-none text-[#0D1B36]">
                          {offer.arriveTime}
                        </div>
                        <div className="mt-1.5 text-[13px] font-medium text-slate-400">
                          {offer.toCode}
                        </div>
                      </div>
                    </div>

                    {/* 3. Baggage & Meal Info */}
                    <div className="flex min-w-0 items-center gap-3 text-slate-600 xl:gap-2">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-slate-400 shrink-0" />
                        <div className="text-[12px] leading-tight">
                          <div className="font-medium text-slate-700">
                            {t.baggageLabel}
                          </div>
                          <div className="text-slate-500">
                            {offer.baggageKg} {t.kgLabel}
                          </div>
                        </div>
                      </div>

                      {offer.mealIncluded && (
                        <div className="flex items-center gap-2">
                          <Utensils className="h-5 w-5 text-slate-400 shrink-0" />
                          <div className="text-[12px] leading-tight max-w-[75px] text-slate-600">
                            {t.mealIncluded}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 4. Price & "Выбрать билет" Button */}
                    <div className="flex min-w-0 w-full flex-col items-stretch justify-center gap-2 xl:items-center xl:pr-7">
                      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-left xl:justify-center xl:gap-x-1.5 xl:text-center">
                        <span className="text-xs font-semibold text-slate-500">
                          {t.fromPrice}
                        </span>
                        <span className="min-w-0 break-words text-lg font-extrabold leading-tight text-[#0D1B36] xl:text-xl">
                          {formatMoney(
                            offer.priceUsd * totalPassengers,
                            currency
                          )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenBooking(offer)}
                        className="w-full min-w-0 rounded-xl bg-[#0066FF] px-2.5 py-2 text-center text-xs font-bold leading-snug text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0052CC] active:scale-[0.98] cursor-pointer xl:max-w-full"
                      >
                        {t.selectTicketBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );

  // ============================================================================
  // RENDER: 2. MOBILE VERSION (EXACT REPLICA OF IMAGE 2)
  // ============================================================================
  const renderMobileVersion = () => (
    <div className="min-h-[100svh] w-full bg-[#EEF4FC] font-sans">
      {/* Full-screen responsive mobile layout */}
      <div className="relative min-h-[100svh] w-full overflow-hidden bg-[#EEF4FC] pb-28">
        {/* Top Hero Background with Sky, Clouds & Airplane */}
        <div className="relative overflow-visible pb-4">
          <div
            className="absolute inset-x-0 top-0 h-[330px] bg-cover bg-right-top bg-no-repeat opacity-95 pointer-events-none"
            style={{
              backgroundImage: `url('/images/hero-plane.jpg')`,
            }}
          />
          <div className="absolute inset-x-0 top-0 h-[330px] bg-gradient-to-b from-[#BADEFF]/80 via-[#D7ECFF]/75 to-[#EEF4FC] pointer-events-none" />

          {/* Mobile App Header (ASIYA AIR + Heart + Hamburger Menu) */}
          <div className="relative z-20 flex items-center justify-between px-5 py-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileActiveTab("home");
                setMobileShowResults(false);
              }}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <img
                src="/asiya-air-icon.svg"
                alt="ASIYA AIR"
                className="h-9 w-9 rounded-full object-cover shadow-md shadow-violet-500/30"
              />
              <span className="text-[22px] font-extrabold tracking-tight text-[#0B1832]">
                ASIYA AIR
              </span>
            </button>

            <div className="flex items-center gap-3">
              {/* Language / Currency settings */}
              <button
                type="button"
                onClick={() => setMobileSettingsOpen((o) => !o)}
                className="rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-bold text-[#0B1832] shadow-2xs"
              >
                {lang} • {currency}
              </button>

              <button
                type="button"
                onClick={() => setFavoritesModalOpen(true)}
                className="relative p-1 text-[#0B1832] hover:text-[#0066FF] cursor-pointer"
              >
                <Heart
                  className={`h-6 w-6 ${
                    favoritesList.length > 0
                      ? "fill-rose-500 text-rose-500"
                      : "text-[#0B1832]"
                  }`}
                />
                {favoritesList.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0066FF] text-[10px] font-bold text-white">
                    {favoritesList.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="p-1 text-[#0B1832] cursor-pointer"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Mobile Language and Currency Settings */}
          {mobileSettingsOpen && (
            <div className="relative z-40 mx-4 mb-3 rounded-2xl bg-white p-4 shadow-xl border border-blue-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase text-slate-400">
                  Язык / Тил / Забон
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSettingsOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                      lang === l.code
                        ? "bg-[#0066FF] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.nativeName}</span>
                  </button>
                ))}
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold uppercase text-slate-400">
                  Валюта ({CURRENCIES.length})
                </span>
                <div className="mt-2 grid grid-cols-5 gap-1.5 max-h-36 overflow-y-auto">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c.code)}
                      className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                        currency === c.code
                          ? "bg-[#0066FF] text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="relative z-40 mx-4 mb-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold uppercase text-slate-400">Меню</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                  aria-label="Закрыть меню"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => { setCategory("flights"); setMobileMenuOpen(false); setMobileActiveTab("home"); setMobileShowResults(false); }} className="rounded-xl bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-[#0B1832]">
                  <Plane className="mr-2 inline h-4 w-4 text-[#0066FF]" />{t.navFlights}
                </button>
                <button type="button" onClick={() => { setCategory("trains"); setMobileMenuOpen(false); setMobileActiveTab("home"); setMobileShowResults(false); }} className="rounded-xl bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-[#0B1832]">
                  <Train className="mr-2 inline h-4 w-4 text-[#0066FF]" />{t.navTrains}
                </button>
                <button type="button" onClick={() => { setCategory("tours"); setMobileMenuOpen(false); setMobileActiveTab("home"); setMobileShowResults(false); }} className="rounded-xl bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-[#0B1832]">
                  <Palmtree className="mr-2 inline h-4 w-4 text-[#0066FF]" />{t.navTours}
                </button>
                <button type="button" onClick={() => { setMobileMenuOpen(false); setMobileActiveTab("tickets"); setMyTicketsModalOpen(true); }} className="rounded-xl bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-[#0B1832]">
                  <Ticket className="mr-2 inline h-4 w-4 text-[#0066FF]" />{t.bottomNavTickets}
                </button>
                <button type="button" onClick={() => { setMobileMenuOpen(false); setMobileActiveTab("favorites"); setFavoritesModalOpen(true); }} className="rounded-xl bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-[#0B1832]">
                  <Heart className="mr-2 inline h-4 w-4 text-[#0066FF]" />{t.bottomNavFavorites}
                </button>
                <button type="button" onClick={() => { setMobileMenuOpen(false); setMobileActiveTab("profile"); setAuthModalOpen(true); }} className="rounded-xl bg-slate-50 px-3 py-3 text-left text-sm font-semibold text-[#0B1832]">
                  <User className="mr-2 inline h-4 w-4 text-[#0066FF]" />{t.bottomNavProfile}
                </button>
              </div>
            </div>
          )}

          {/* Mobile Hero Headline */}
          <div className="relative z-20 px-5 pt-2 pb-4">
            <h1 className="text-[30px] font-extrabold leading-[1.1] tracking-tight text-[#0B1832]">
              {t.heroTitle1}
              <br />
              <span className="text-[#0066FF]">{t.heroTitle2}</span>
            </h1>
            <p className="mt-2 text-[13.5px] font-semibold text-[#1E3054]">
              {t.heroSubtitleMobile}
            </p>
          </div>

          {/* Mobile Search Card (Frosted White Rounded-3xl Card) */}
          <div className="relative z-20 mx-3.5 rounded-[22px] border border-white/90 bg-white/95 p-3 shadow-[0_12px_34px_rgba(20,67,125,0.10)] backdrop-blur-md">
            {/* 3 Category Tabs inside Card */}
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F2F6FC] p-1">
              <button
                type="button"
                onClick={() => setCategory("flights")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11.5px] font-bold transition cursor-pointer ${
                  category === "flights"
                    ? "bg-[#0066FF] text-white shadow-sm"
                    : "text-[#1A2B4C]"
                }`}
              >
                <Plane className="h-3.5 w-3.5" />
                <span className="truncate">{t.navFlights}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory("trains")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11.5px] font-bold transition cursor-pointer ${
                  category === "trains"
                    ? "bg-[#0066FF] text-white shadow-sm"
                    : "text-[#1A2B4C]"
                }`}
              >
                <Train className="h-3.5 w-3.5" />
                <span className="truncate">{t.navTrains}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCategory("tours");
                  setMobileShowResults(true);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11.5px] font-bold transition cursor-pointer ${
                  category === "tours"
                    ? "bg-[#0066FF] text-white shadow-sm"
                    : "text-[#1A2B4C]"
                }`}
              >
                <Palmtree className="h-3.5 w-3.5" />
                <span className="truncate">{t.navTours}</span>
              </button>
            </div>

            {/* Compact route selector: two destinations with a floating swap control */}
            <div className="relative mt-2.5 grid grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)] items-center gap-1.5">
              <CityAutocomplete
                valueCode={mobileFromCode}
                onSelect={(airport: AirportCity) =>
                  setMobileFromCode(airport.code)
                }
                lang={lang}
                variant="mobile"
                label={t.fromPlaceholder}
              />

              <button
                type="button"
                onClick={() => {
                  const temp = mobileFromCode;
                  setMobileFromCode(mobileToCode);
                  setMobileToCode(temp);
                }}
                aria-label={lang === "RU" ? "Поменять города местами" : "Swap cities"}
                className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8E6FA] bg-white text-[#1764C0] shadow-[0_3px_10px_rgba(22,76,140,0.10)] transition hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>

              <CityAutocomplete
                valueCode={mobileToCode}
                onSelect={(airport: AirportCity) =>
                  setMobileToCode(airport.code)
                }
                lang={lang}
                variant="mobile"
                label={t.toPlaceholder}
              />
            </div>

            {/* Date & Passengers Row */}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {/* Когда: 12 дек. – 19 дек. */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMobileDatePickerOpen((o) => !o);
                    setMobilePassengerOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-[#E2ECFF] bg-[#F6F9FE] px-2.5 py-2 text-left cursor-pointer"
                >
                  <Calendar className="h-4 w-4 text-[#527096] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-400 leading-tight">
                      {t.whenLabel}
                    </div>
                    <div className="truncate text-[12px] font-bold text-[#0B1B36] mt-0.5">
                      {departDate}{returnDate ? ` – ${returnDate}` : ""}
                    </div>
                  </div>
                </button>

                {mobileDatePickerOpen && (
                  <div className="absolute left-0 top-16 z-50 w-[min(350px,calc(100vw-32px))]">
                    <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl bg-white p-1 shadow-sm">
                      <button type="button" onClick={() => setMobileCalendarTarget("depart")}
                        className={"rounded-lg py-2 text-[10px] font-bold " + (mobileCalendarTarget === "depart" ? "bg-blue-50 text-[#1764D2]" : "text-slate-500")}>
                        Туда: {departDate}
                      </button>
                      <button type="button" onClick={() => setMobileCalendarTarget("return")}
                        className={"rounded-lg py-2 text-[10px] font-bold " + (mobileCalendarTarget === "return" ? "bg-blue-50 text-[#1764D2]" : "text-slate-500")}>
                        Обратно: {returnDate || "Добавить"}
                      </button>
                    </div>
                    <FlightDateCalendar
                      selectedDate={mobileCalendarTarget === "depart" ? departDate : returnDate}
                      minDate={mobileCalendarTarget === "return" ? departDate : undefined}
                      currency={currency}
                      lang={lang}
                      onSelect={(date) => {
                        if (mobileCalendarTarget === "depart") {
                          selectDepartDate(date);
                          setMobileCalendarTarget("return");
                        } else {
                          selectReturnDate(date);
                          setMobileDatePickerOpen(false);
                          setMobileCalendarTarget("depart");
                        }
                      }}
                    />
                    <button type="button" onClick={() => setMobileDatePickerOpen(false)}
                      className="mt-2 w-full rounded-xl bg-[#1764D2] py-2 text-xs font-semibold text-white">{t.doneBtn}</button>
                  </div>
                )}
              </div>

              {/* Пассажиры: 1 взрослый */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMobilePassengerOpen((o) => !o);
                    setMobileDatePickerOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl bg-[#F4F8FF] border border-[#E2ECFF] px-3 py-2.5 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <User className="h-5 w-5 text-[#1A2B4C] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-slate-400 leading-tight">
                        {t.passengersLabel}
                      </div>
                      <div className="truncate text-[11px] font-semibold text-[#0B1B36] mt-0.5">
                        {totalPassengers} {totalPassengers === 1 ? t.passengerSingular : t.passengersPlural}
                      </div>
                      
                    </div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
                </button>

                {mobilePassengerOpen && (
                  <div className="absolute right-0 top-16 z-50 w-[min(290px,calc(100vw-36px))] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl">
                    {([
                      { label: t.adultsLabel, value: adults, change: changeAdults, min: 1, max: 9 - childrenCount - infants },
                      { label: t.childrenLabel, value: childrenCount, change: changeChildren, min: 0, max: 9 - adults - infants },
                      { label: t.infantsLabel, value: infants, change: changeInfants, min: 0, max: Math.min(4, adults) },
                    ]).map((item, index) => (
                      <div key={item.label} className={`flex items-center justify-between py-2 ${index ? "border-t border-slate-100" : ""}`}>
                        <span className="text-xs font-medium text-slate-700">{item.label}</span>
                        <div className="flex items-center gap-3">
                          <button type="button" aria-label={`Уменьшить: ${item.label}`} onClick={() => item.change(item.value - 1)} disabled={item.value <= item.min} className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-sm font-medium text-slate-700 disabled:opacity-40">−</button>
                          <span className="w-4 text-center text-xs font-semibold tabular-nums text-slate-800">{item.value}</span>
                          <button type="button" aria-label={`Увеличить: ${item.label}`} onClick={() => item.change(item.value + 1)} disabled={item.value >= item.max} className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-sm font-medium text-slate-700 disabled:opacity-40">+</button>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => setMobilePassengerOpen(false)} className="mt-3 w-full rounded-xl bg-[#1764D2] py-2 text-xs font-semibold text-white">{t.doneBtn}</button>
                  </div>
                )}
              </div>
            </div>

            {/* Full-Width Blue Search Button (🔍 Найти билеты) */}
            <button
              type="button"
              onClick={() => { if (category === "flights") void handleFlightSearch(true); else setMobileShowResults(true); }}
              className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1764D2] to-[#0066FF] text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(0,102,255,0.22)] transition hover:brightness-105 active:scale-[0.99] cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>{t.searchBtn}</span>
            </button>
          </div>

          {/* 3 Quick Action Pills (Следить за ценой, График цен, Избранное) */}
          <div className="mt-3.5 grid grid-cols-3 gap-2 px-4">
            <button
              type="button"
              onClick={() => setPriceAlertModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white px-2.5 py-2.5 shadow-xs border border-white hover:border-blue-200 transition cursor-pointer"
            >
              <Bell className="h-4 w-4 text-[#0066FF] shrink-0" />
              <span className="text-left text-[11px] font-semibold leading-tight text-[#0B1832]">
                {t.trackPriceBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPriceChartModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white px-2.5 py-2.5 shadow-xs border border-white hover:border-blue-200 transition cursor-pointer"
            >
              <BarChart3 className="h-4 w-4 text-[#0066FF] shrink-0" />
              <span className="text-left text-[11px] font-semibold leading-tight text-[#0B1832]">
                {t.priceChartBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFavoritesModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white px-2.5 py-2.5 shadow-xs border border-white hover:border-blue-200 transition cursor-pointer"
            >
              <Star className="h-4 w-4 text-[#0066FF] shrink-0" />
              <span className="text-left text-[11px] font-semibold leading-tight text-[#0B1832]">
                {t.navFavorites}
              </span>
            </button>
          </div>

          {/* Mobile Search Results (When user taps "Найти билеты" in Mobile View) */}
          {mobileShowResults && (
            <div className="mt-5 px-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#0B1832]">
                  {t.foundFlightsPrefix} {category === "flights" ? (flightSearchDone ? cachedFlights.length : 0) : activeOffers.length}{" "}
                  {t.foundFlightsSuffix} ({mobileFromCode} → {mobileToCode})
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileShowResults(false)}
                  className="text-xs font-bold text-[#0066FF]"
                >
                  Скрыть
                </button>
              </div>
              {category === "flights" ? (
                <div className="space-y-2.5">
                  {flightSearchLoading && <div className="rounded-xl bg-blue-50 p-4 text-xs font-semibold text-blue-800">Ищем цены в Travelpayouts…</div>}
                  {flightSearchError && <div role="alert" className="rounded-xl bg-rose-50 p-4 text-xs text-rose-700">{flightSearchError}</div>}
                  {flightSearchDone && !flightSearchError && cachedFlights.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">Цены по этому маршруту не найдены. Попробуйте другие даты.</div>}
                  {cachedFlights.map((flight, index) => <article key={`${flight.airline ?? "air"}-${flight.flightNumber ?? index}-${index}`} className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs">
                    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-xs font-bold text-[#0B1832]">{flight.airline ?? "Авиакомпания не указана"}{flight.flightNumber ? ` · ${flight.flightNumber}` : ""}</div><div className="mt-1 text-[11px] text-slate-500">{mobileFromCode} → {mobileToCode}</div></div><div className="shrink-0 text-right text-sm font-extrabold text-[#0066FF]">{formatCachedPrice(flight.price, flight.currency)}</div></div>
                    <div className="mt-2 text-xs font-semibold text-slate-700">{formatCachedDateTime(flight.departureAt)}</div>
                    {flight.returnAt && <div className="mt-1 text-[11px] text-slate-500">Обратно: {formatCachedDateTime(flight.returnAt)}</div>}
                    {flight.expiresAt && <div className="mt-1 text-[10px] text-slate-400">Кэш до: {formatCachedDateTime(flight.expiresAt)}</div>}
                  </article>)}
                  {!flightSearchDone && !flightSearchLoading && !flightSearchError && <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-500">Нажмите «Найти билеты», чтобы загрузить цены.</div>}
                </div>
              ) : (
                <>
                  <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{demoNotice}</p>
                  <div className="space-y-2.5">
                {activeOffers.slice(0, category === "tours" ? 6 : 4).map((offer) => (
                  <div
                    key={offer.id}
                    className="rounded-2xl bg-white p-3.5 shadow-xs border border-slate-100"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <AirlineLogo airlineId={offer.airlineId} size="sm" />
                        <span className="text-xs font-bold text-[#0B1832]">
                          {offer.airlineName[lang]}
                        </span>
                      </div>
                      <span className="text-base font-extrabold text-[#0066FF]">
                        {t.fromPrice}{" "}
                        {formatMoney(
                          offer.priceUsd * totalPassengers,
                          currency
                        )}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <div>
                        <div className="text-sm font-extrabold text-slate-900">
                          {offer.departTime}
                        </div>
                        <div className="text-slate-400">{offer.fromCode}</div>
                      </div>
                      <div className="text-center text-[11px] text-slate-400">
                        <div>{offer.durationText[lang]}</div>
                        <div className="my-0.5 h-[1px] w-20 bg-slate-200" />
                        <div>{offer.stopsText[lang]}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-slate-900">
                          {offer.arriveTime}
                        </div>
                        <div className="text-slate-400">{offer.toCode}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenBooking(offer)}
                      className="mt-3 w-full rounded-xl bg-[#0066FF] py-2 text-xs font-bold text-white"
                    >
                      {t.selectTicketBtn}
                    </button>
                  </div>
                ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Популярные направления (Popular Destinations Section) */}
          <div className="mt-5 px-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold text-[#0B1832]">
                {t.popularDestinationsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setAllDestinationsModalOpen(true)}
                className="flex items-center gap-1 text-[13px] font-bold text-[#0066FF] cursor-pointer"
              >
                <span>{t.allDestinationsBtn}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Horizontal Destination Cards (Стамбул, Дубай, Париж, Анталья) */}
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
              {POPULAR_DESTINATIONS.map((dest) => {
                const isFav = favoritesList.includes(dest.id);
                return (
                  <div
                    key={dest.id}
                    onClick={() => {
                      setMobileToCode(dest.code);
                      setMobileShowResults(true);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setMobileToCode(dest.code);
                        setMobileShowResults(true);
                      }
                    }}
                    className="group relative h-[155px] w-[124px] shrink-0 overflow-hidden rounded-2xl shadow-sm cursor-pointer"
                  >
                    <img
                      src={dest.image}
                      alt={dest.city[lang]}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                    {/* Heart button in top-right */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(dest.id, "destination");
                      }}
                      className="absolute right-2.5 top-2.5 text-white/90 hover:text-rose-400"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav ? "fill-rose-500 text-rose-500" : ""
                        }`}
                      />
                    </button>

                    {/* City & Price at Bottom-Left */}
                    <div className="absolute bottom-2.5 left-2.5 right-2 text-white">
                      <div className="truncate text-[15px] font-extrabold leading-tight">
                        {dest.city[lang]}
                      </div>
                      <div className="mt-0.5 text-[12px] font-semibold text-white/95">
                        {t.fromPrice}{" "}
                        {currency === "USD" || currency === "EUR"
                          ? `€${dest.priceEurDisplay}`
                          : formatMoney(dest.priceUsd, currency)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile Bottom Navigation Bar (Главная, Мои билеты, Избранное, Профиль) */}
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-100 bg-white/95 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-xl">
          <div className="grid grid-cols-4 items-center">
            <button
              type="button"
              onClick={() => {
                setMobileActiveTab("home");
                setMobileShowResults(false);
              }}
              className={`flex flex-col items-center gap-1 cursor-pointer ${
                mobileActiveTab === "home"
                  ? "text-[#0066FF]"
                  : "text-slate-500"
              }`}
            >
              <Home className="h-5 w-5" />
              <span className="text-[11px] font-bold">{t.bottomNavHome}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileActiveTab("tickets");
                setMyTicketsModalOpen(true);
              }}
              className={`relative flex flex-col items-center gap-1 cursor-pointer ${
                mobileActiveTab === "tickets"
                  ? "text-[#0066FF]"
                  : "text-slate-500"
              }`}
            >
              <Ticket className="h-5 w-5" />
              <span className="text-[11px] font-medium">
                {t.bottomNavTickets}
              </span>
              {bookingsList.length > 0 && (
                <span className="absolute right-4 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0066FF] text-[9px] font-bold text-white">
                  {bookingsList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileActiveTab("favorites");
                setFavoritesModalOpen(true);
              }}
              className={`relative flex flex-col items-center gap-1 cursor-pointer ${
                mobileActiveTab === "favorites"
                  ? "text-[#0066FF]"
                  : "text-slate-500"
              }`}
            >
              <Heart className="h-5 w-5" />
              <span className="text-[11px] font-medium">
                {t.bottomNavFavorites}
              </span>
              {favoritesList.length > 0 && (
                <span className="absolute right-4 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                  {favoritesList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileActiveTab("profile");
                setAuthModalOpen(true);
              }}
              className={`flex flex-col items-center gap-1 cursor-pointer ${
                mobileActiveTab === "profile"
                  ? "text-[#0066FF]"
                  : "text-slate-500"
              }`}
            >
              <User className="h-5 w-5" />
              <span className="text-[11px] font-medium">
                {user ? user.name.split(" ")[0] : t.bottomNavProfile}
              </span>
            </button>
          </div>
         </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen">
      {/* Layout is selected automatically from the screen width. */}
      {viewMode === "pc" ? renderPcVersion() : renderMobileVersion()}

      {/* Social links — destinations will be added when the channels are created. */}
      <footer className={`border-t border-slate-200 bg-white px-4 py-7 sm:px-6 ${viewMode === "mobile" ? "pb-32" : ""}`}>
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm font-extrabold text-[#0D1B36]">ASIYA AIR</p>
            <p className="mt-1 text-xs text-slate-500">Следите за новостями и обновлениями</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                <Send className="h-4 w-4" />
              </span>
              <span>Telegram</span>
              <span className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">Скоро</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-700 text-xs font-black">VK</span>
              <span>ВКонтакте</span>
              <span className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">Скоро</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* MODAL 1: REGISTRATION & LOGIN (/api/auth)                            */}
      {/* ==================================================================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0066FF] text-white">
                  <User className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-extrabold text-[#0D1B36]">
                  ASIYA AIR ID
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {user ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-blue-50/80 p-4 border border-blue-100">
                  <div className="text-base font-extrabold text-[#0D1B36]">
                    {user.name}
                  </div>
                  <div className="text-sm text-slate-600">{user.email}</div>
                  {user.phone && (
                    <div className="text-xs text-slate-500 mt-1">
                      {user.phone}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalOpen(false);
                      setMyTicketsModalOpen(true);
                    }}
                    className="flex-1 rounded-xl bg-[#0066FF] py-2.5 text-sm font-bold text-white"
                  >
                    {t.myTicketsTitle} ({bookingsList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    {t.authLogout}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setAuthTab("login")}
                    className={`rounded-lg py-2 text-sm font-bold transition ${
                      authTab === "login"
                        ? "bg-white text-[#0066FF] shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    {t.authLoginTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab("register")}
                    className={`rounded-lg py-2 text-sm font-bold transition ${
                      authTab === "register"
                        ? "bg-white text-[#0066FF] shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    {t.authRegisterTab}
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
                  {authTab === "register" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          {t.authNameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="Алишер Каримов"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          {t.authPhoneLabel}
                        </label>
                        <input
                          type="tel"
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          placeholder="+998 90 123 45 67"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.authEmailLabel}
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.authPasswordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {authError && (
                    <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#0066FF] py-3 text-sm font-bold text-white shadow-md shadow-blue-500/20 hover:bg-[#0052CC] disabled:opacity-50 cursor-pointer"
                  >
                    {authLoading
                      ? "..."
                      : authTab === "login"
                      ? t.authSubmitLogin
                      : t.authSubmitRegister}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: TICKET BOOKING ("Выбрать билет" -> PostgreSQL)              */}
      {/* ==================================================================== */}
      {bookingOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#0D1B36]">
                {t.bookingModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setBookingOffer(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <h4 className="text-xl font-extrabold text-[#0D1B36]">
                  {lang === "RU" ? "Заявка отправлена" : lang === "UZ" ? "So‘rov yuborildi" : lang === "KG" ? "Сурам жөнөтүлдү" : lang === "TJ" ? "Дархост фиристода шуд" : "Сұраныс жіберілді"}
                </h4>
                <p className="text-sm text-slate-500">
                  {lang === "RU"
                    ? "Это заявка, а не подтверждённый билет. Наличие мест и окончательную цену должен подтвердить поставщик."
                    : lang === "UZ"
                    ? "Bu tasdiqlangan chipta emas, so‘rovdir. Joy va yakuniy narx hamkor tomonidan tasdiqlanishi kerak."
                    : lang === "KG"
                    ? "Бул ырасталган билет эмес, өтүнмө. Орун жана акыркы баа өнөктөш тарабынан ырасталат."
                    : lang === "TJ"
                    ? "Ин дархост аст, на чиптаи тасдиқшуда. Ҷой ва нархи ниҳоиро шарик бояд тасдиқ кунад."
                    : "Бұл расталған билет емес, өтінім. Орын мен соңғы бағаны серіктес растауы керек."}
                </p>

                <div className="rounded-2xl bg-slate-50 p-4 text-left border border-slate-200/80 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>{lang === "RU" ? "Номер заявки:" : lang === "UZ" ? "So‘rov raqami:" : lang === "KG" ? "Өтүнмө номери:" : lang === "TJ" ? "Рақами дархост:" : "Өтінім нөмірі:"}</span>
                    <span className="font-mono font-bold text-[#0066FF]">
                      {bookingSuccess.bookingCode}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {bookingSuccess.airline} • {bookingSuccess.fromCode} (
                    {bookingSuccess.departTime}) → {bookingSuccess.toCode} (
                    {bookingSuccess.arriveTime})
                  </div>
                  <div className="text-xs text-slate-600">
                    Пассажир: {bookingSuccess.passengerName} (
                    {bookingSuccess.passengerPassport})
                  </div>
                  <div className="text-sm font-extrabold text-[#0066FF] pt-1">
                    Итого: {bookingSuccess.formattedTotal}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingOffer(null);
                      setMyTicketsModalOpen(true);
                    }}
                    className="flex-1 rounded-xl bg-[#0066FF] py-2.5 text-sm font-bold text-white"
                  >
                    {t.myTicketsTitle}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingOffer(null)}
                    className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-700"
                  >
                    OK
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="mt-4 space-y-3.5">
                {/* Summary Card */}
                <div className="flex items-center justify-between rounded-2xl bg-[#F4F8FF] p-3.5 border border-blue-100">
                  <div className="flex items-center gap-3">
                    <AirlineLogo airlineId={bookingOffer.airlineId} size="sm" />
                    <div>
                      <div className="text-sm font-extrabold text-[#0D1B36]">
                        {bookingOffer.airlineName[lang]}
                      </div>
                      <div className="text-xs text-slate-500">
                        {bookingOffer.fromCode} {bookingOffer.departTime} →{" "}
                        {bookingOffer.toCode} {bookingOffer.arriveTime} •{" "}
                        {departDate}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-[#0066FF]">
                      {formatMoney(
                        bookingOffer.priceUsd * totalPassengers,
                        currency
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {totalPassengers} пасс. • {cabinLabel}
                    </div>
                  </div>
                </div>

                {bookingError && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                    {bookingError}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.bookingPassengerName}
                  </label>
                  <input
                    type="text"
                    required
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="ALISHER KARIMOV"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm uppercase focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.bookingPassport}
                    </label>
                    <input
                      type="text"
                      required
                      value={passengerPassport}
                      onChange={(e) => setPassengerPassport(e.target.value)}
                      placeholder="FA 1234567"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm uppercase focus:border-[#0066FF] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.authPhoneLabel}
                    </label>
                    <input
                      type="tel"
                      required
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.authEmailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    placeholder="traveler@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full rounded-xl bg-[#0066FF] py-3 text-sm font-bold text-white shadow-md shadow-blue-500/20 hover:bg-[#0052CC] cursor-pointer"
                >
                  {bookingLoading
                    ? "..."
                    : `${t.bookingConfirmBtn} — ${formatMoney(
                        bookingOffer.priceUsd * totalPassengers,
                        currency
                      )}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: МОИ БИЛЕТЫ (My Booked Tickets from PostgreSQL)              */}
      {/* ==================================================================== */}
      {myTicketsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-[#0066FF]" />
                <h3 className="text-lg font-extrabold text-[#0D1B36]">
                  {t.myTicketsTitle} ({bookingsList.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMyTicketsModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 overflow-y-auto space-y-3 pr-1">
              {bookingsList.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  {t.noTicketsYet}
                </div>
              ) : (
                bookingsList.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-[#F7FAFF] p-4 border border-blue-100 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#0066FF] px-2 py-0.5 text-[11px] font-mono font-bold text-white">
                          {b.bookingCode}
                        </span>
                        <span className="text-sm font-extrabold text-[#0D1B36]">
                          {b.airline}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-700">
                        {b.fromCity} ({b.fromCode}) {b.departTime} → {b.toCity} (
                        {b.toCode}) {b.arriveTime}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {b.departDate} • {b.passengerName} ({b.passengerPassport}
                        )
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-base font-extrabold text-[#0066FF]">
                        {b.formattedTotal}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(b.id)}
                        className="text-slate-400 hover:text-rose-500"
                        title="Отменить билет"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: ИЗБРАННОЕ (Favorites Modal)                                 */}
      {/* ==================================================================== */}
      {favoritesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
                <h3 className="text-lg font-extrabold text-[#0D1B36]">
                  {t.navFavorites} ({favoritesList.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFavoritesModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 overflow-y-auto space-y-3">
              {favoritesList.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  {t.noFavoritesYet}
                </div>
              ) : (
                <>
                  {[...INITIAL_FLIGHTS, ...TRAIN_OFFERS, ...TOUR_OFFERS]
                    .filter((offer) => favoritesList.includes(offer.id))
                    .map((offer) => (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between rounded-2xl bg-slate-50 p-3.5 border border-slate-200/70"
                    >
                      <div className="flex items-center gap-3">
                        <AirlineLogo airlineId={offer.airlineId} size="sm" />
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {offer.airlineName[lang]}
                          </div>
                          <div className="text-xs text-slate-500">
                            {offer.departTime} {offer.fromCode} →{" "}
                            {offer.arriveTime} {offer.toCode}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#0066FF]">
                          {formatMoney(offer.priceUsd, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFavoritesModalOpen(false);
                            handleOpenBooking(offer);
                          }}
                          className="rounded-xl bg-[#0066FF] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          {t.selectTicketBtn}
                        </button>
                      </div>
                    </div>
                  ))}

                  {POPULAR_DESTINATIONS.filter((d) =>
                    favoritesList.includes(d.id)
                  ).map((dest) => (
                    <div
                      key={dest.id}
                      className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 border border-slate-200/70"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={dest.image}
                          alt={dest.city[lang]}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {dest.city[lang]} ({dest.code})
                          </div>
                          <div className="text-xs text-slate-500">
                            {dest.country[lang]}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-[#0066FF]">
                        {t.fromPrice} {formatMoney(dest.priceUsd, currency)}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 5: СЛЕДИТЬ ЗА ЦЕНОЙ (Price Alert Modal)                        */}
      {/* ==================================================================== */}
      {priceAlertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#0066FF]" />
                <h3 className="text-base font-extrabold text-[#0D1B36]">
                  {t.priceAlertModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPriceAlertModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {priceAlertSuccess ? (
              <div className="mt-5 rounded-2xl bg-emerald-50 p-4 text-center text-sm font-bold text-emerald-700">
                {t.priceAlertSaved}
              </div>
            ) : (
              <form onSubmit={handlePriceAlertSubmit} className="mt-4 space-y-3">
                <div className="rounded-xl bg-blue-50 p-3 text-xs font-semibold text-blue-800">
                  Маршрут:{" "}
                  {viewMode === "mobile"
                    ? `${mobileFromCode} → ${mobileToCode}`
                    : `${pcFromCode} → ${pcToCode}`}
                </div>
                <input
                  type="email"
                  required
                  value={priceAlertEmail}
                  onChange={(e) => setPriceAlertEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0066FF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#0066FF] py-2.5 text-sm font-bold text-white"
                >
                  {t.priceAlertSubscribeBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 6: ГРАФИК ЦЕН (Price Chart Modal)                              */}
      {/* ==================================================================== */}
      {priceChartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#0066FF]" />
                <h3 className="text-base font-extrabold text-[#0D1B36]">
                  {t.priceChartModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPriceChartModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-7 items-end gap-2 h-44 pt-6 px-2 bg-slate-50 rounded-2xl border border-slate-100">
              {AVAILABLE_DATES.slice(0, 7).map((d) => {
                const price = Math.round(180 * d.factor);
                const heightPct = Math.round((d.factor / 1.3) * 100);
                const isSelected = departDate === d.ru;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDepartDate(d.ru);
                      setPriceChartModalOpen(false);
                    }}
                    className="flex flex-col items-center gap-1 h-full justify-end group cursor-pointer"
                  >
                    <span className="text-[10px] font-bold text-slate-600">
                      {formatMoney(price, currency)}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition ${
                        isSelected
                          ? "bg-[#0066FF]"
                          : "bg-blue-300 group-hover:bg-[#0066FF]"
                      }`}
                    />
                    <span className="text-[10px] font-medium text-slate-500 pb-1">
                      {d.short}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 7: ВСЕ НАПРАВЛЕНИЯ (All Destinations Modal)                    */}
      {/* ==================================================================== */}
      {allDestinationsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#0D1B36]">
                {t.popularDestinationsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setAllDestinationsModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 overflow-y-auto">
              {AIRPORTS_DB.slice(0, 14).map((city) => (
                <button
                  key={city.code}
                  type="button"
                  onClick={() => {
                    setPcToCode(city.code);
                    setMobileToCode(city.code);
                    setMobileShowResults(true);
                    setAllDestinationsModalOpen(false);
                  }}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 text-left hover:bg-blue-50 transition border border-slate-100 cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg">{city.flag}</span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900">
                        {city.city[lang]}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {city.country[lang]}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-[#0066FF] shadow-2xs">
                    {city.code}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
