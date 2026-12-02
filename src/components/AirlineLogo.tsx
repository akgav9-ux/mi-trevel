import React from "react";

interface AirlineLogoProps {
  airlineId: string;
  size?: "sm" | "md" | "lg";
}

export function AirlineLogo({ airlineId, size = "md" }: AirlineLogoProps) {
  if (size === "sm") {
    // Small circular icon for sidebar filter list
    switch (airlineId) {
      case "uzbekistan":
        return (
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 via-teal-600 to-amber-400 border border-amber-400 shadow-xs">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-yellow-200" fill="currentColor">
              <path d="M3 15c5-1 9-4 13-9 1 4-1 8-6 10 4 0 7-1 10-3-3 4-8 6-14 5l-3-3z" />
            </svg>
          </span>
        );
      case "turkish":
        return (
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E30A17] shadow-xs">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-white" fill="currentColor">
              <path d="M18.5 6.5c-3.5 1-6.5 3.5-8 7-1.5-1-3.5-1.5-5.5-1 2.5 1.8 4.2 3.8 5 6 2-4.2 5-7.8 8.5-12z" />
            </svg>
          </span>
        );
      case "flydubai":
        return (
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-[7px] font-extrabold tracking-tighter text-[#005999]">
            fly
          </span>
        );
      case "aeroflot":
        return (
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-200">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#003399]" fill="currentColor">
              <path d="M2 14l10-6 10 2-8 5-12-1z" />
            </svg>
          </span>
        );
      default:
        return (
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
            ✈
          </span>
        );
    }
  }

  // Medium / Large card logos matching screenshot 1
  switch (airlineId) {
    case "uzbekistan":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 via-yellow-400 to-orange-400 p-0.5 shadow-sm">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#008351] via-[#006847] to-[#004D36]">
            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
              <path
                d="M6 20C12 19 17 15 23 8C23 14 20 19 14 21C18 21 22 20 26 17C22 22 15 24 7 23L6 20Z"
                fill="#FACC15"
              />
              <path
                d="M8 16C13 15 17 12 21 7C20 11 17 15 12 17L8 16Z"
                fill="#38BDF8"
              />
            </svg>
          </div>
        </div>
      );

    case "turkish":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E30A17] shadow-sm">
          <svg viewBox="0 0 32 32" className="h-7 w-7 text-white" fill="currentColor">
            <path d="M23.5 8.5C18.2 10.4 14 14.3 11.8 19.6C9.6 18.1 6.8 17.5 4.2 18.2C7.8 20.4 10.3 23.1 11.6 26.2C14.3 19.8 18.7 14.2 23.5 8.5Z" />
          </svg>
        </div>
      );

    case "flydubai":
      return (
        <div className="flex h-11 items-center">
          <div className="flex items-center select-none">
            <span className="text-[11px] font-bold tracking-tight text-[#0073BD] mr-1.5 hidden sm:inline">
              fly<span className="text-[#F7941D]">dubai</span>
            </span>
            <span className="text-[20px] font-extrabold tracking-tight leading-none text-[#005B9A]">
              fly<span className="text-[#00437A]">dubai</span>
              <span className="text-[#F7941D] ml-0.5">•</span>
            </span>
          </div>
        </div>
      );

    case "aeroflot":
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center">
          <svg viewBox="0 0 48 32" className="h-9 w-12" fill="none">
            <path
              d="M4 22C12 16 22 11 36 8L44 10C32 14 20 19 8 25L4 22Z"
              fill="#003399"
            />
            <path
              d="M12 23C20 19 30 15 42 13L45 16C33 19 22 22 14 26L12 23Z"
              fill="#E31E24"
            />
            <circle cx="24" cy="14" r="2.5" fill="#E31E24" />
          </svg>
        </div>
      );

    default:
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0066FF] to-[#0047B3] text-white shadow-sm">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
        </div>
      );
  }
}
