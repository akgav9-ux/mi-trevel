"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  AIRPORTS_DB,
  AirportCity,
  LanguageCode,
  TRANSLATIONS,
} from "@/lib/travel-data";
import { Plane, MapPin, Search, X, ChevronDown } from "lucide-react";

interface CityAutocompleteProps {
  valueCode: string;
  onSelect: (airport: AirportCity) => void;
  lang: LanguageCode;
  variant: "pc" | "mobile";
  label?: string;
}

export function CityAutocomplete({
  valueCode,
  onSelect,
  lang,
  variant,
  label,
}: CityAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = TRANSLATIONS[lang];

  const selectedAirport = useMemo(() => {
    return (
      AIRPORTS_DB.find((a) => a.code === valueCode) ||
      AIRPORTS_DB[0]
    );
  }, [valueCode]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredAirports = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AIRPORTS_DB;

    return AIRPORTS_DB.filter((item) => {
      const codeMatch = item.code.toLowerCase().includes(q);
      const cityValues = Object.values(item.city).map((v) => v.toLowerCase());
      const countryValues = Object.values(item.country).map((v) =>
        v.toLowerCase()
      );
      const airportValues = Object.values(item.airport).map((v) =>
        v.toLowerCase()
      );
      const keywordMatch = item.keywords.some((k) => k.includes(q));

      return (
        codeMatch ||
        keywordMatch ||
        cityValues.some((c) => c.includes(q)) ||
        countryValues.some((c) => c.includes(q)) ||
        airportValues.some((a) => a.includes(q))
      );
    });
  }, [query]);

  const handleOpen = () => {
    setOpen(true);
    setQuery("");
    setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
  };

  if (variant === "mobile") {
    return (
      <div ref={containerRef} className="relative flex-1 min-w-0">
        <div
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleOpen()}
          className="flex min-h-[64px] w-full flex-col justify-center rounded-xl border border-[#DCE8F8] bg-gradient-to-br from-white to-[#F4F8FF] px-2.5 py-2 text-left shadow-[0_2px_8px_rgba(22,76,140,0.04)] transition hover:border-blue-300 cursor-pointer"
        >
          <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400 leading-tight">
            {label}
          </div>
          <div className="mt-1 flex min-w-0 items-center justify-between gap-1.5">
            <span className="truncate text-[13px] font-extrabold text-[#0B1B36] leading-tight">
              {selectedAirport.city[lang]}
            </span>
            <span className="shrink-0 rounded-md bg-[#EAF2FF] px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-[#1764C0]">
              {selectedAirport.code}
            </span>
          </div>
        </div>

        {open && (
          <div className="fixed inset-x-3 top-20 z-50 mx-auto max-w-md rounded-2xl bg-white p-3 shadow-2xl border border-blue-100">
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5">
              <Search className="h-4 w-4 text-blue-600 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.citySearchHint}
                className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-1 rounded-lg bg-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-slate-100">
              {filteredAirports.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-500">
                  {t.noCitiesFound}
                </div>
              ) : (
                filteredAirports.map((item) => {
                  const isSelected = item.code === selectedAirport.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        onSelect(item);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition rounded-xl ${
                        isSelected
                          ? "bg-blue-50/90 text-blue-700"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg shrink-0">{item.flag}</span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-slate-900">
                            {item.city[lang]}{" "}
                            <span className="font-normal text-slate-500">
                              — {item.country[lang]}
                            </span>
                          </div>
                          <div className="truncate text-xs text-slate-400 flex items-center gap-1">
                            <Plane className="h-3 w-3 text-blue-500" />
                            {item.airport[lang]}
                          </div>
                        </div>
                      </div>
                      <span className="ml-2 shrink-0 rounded-lg bg-blue-50 px-2 py-1 text-xs font-bold text-blue-600 border border-blue-100">
                        {item.code}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // PC Version matching Image 1
  return (
    <div ref={containerRef} className="relative flex-1 min-w-[180px]">
      {!open ? (
        <div
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleOpen()}
          className="flex h-[54px] w-full items-center justify-between rounded-xl bg-[#F5F8FC] border border-[#E5ECF6] px-4 transition hover:border-blue-300 hover:bg-white cursor-pointer"
        >
          <span className="truncate text-[15px] font-medium text-[#121F3E]">
            {selectedAirport.city[lang]}
          </span>
          <span className="ml-2 shrink-0 text-[13px] font-semibold text-slate-400">
            {selectedAirport.code}
          </span>
        </div>
      ) : (
        <div className="flex h-[54px] w-full items-center justify-between rounded-xl bg-white border-2 border-[#0066FF] px-3.5 shadow-sm">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.citySearchHint}
            className="w-full bg-transparent text-[15px] font-medium text-[#121F3E] placeholder:text-slate-400 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="ml-2 shrink-0 text-[12px] font-bold text-[#0066FF]">
              {selectedAirport.code}
            </span>
          )}
        </div>
      )}

      {open && (
        <div className="absolute left-0 top-[60px] z-50 w-[340px] rounded-2xl bg-white p-2 shadow-2xl border border-slate-200/90">
          <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#0066FF]" />
            {t.citySearchHint}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {filteredAirports.length === 0 ? (
              <div className="py-5 px-3 text-center text-sm text-slate-500">
                {t.noCitiesFound}
              </div>
            ) : (
              filteredAirports.map((item) => {
                const isSelected = item.code === selectedAirport.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left transition rounded-xl ${
                      isSelected
                        ? "bg-blue-50/90 text-[#0066FF]"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{item.flag}</span>
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-semibold text-slate-900">
                          {item.city[lang]}
                          <span className="ml-1.5 font-normal text-slate-500">
                            {item.country[lang]}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {item.airport[lang]}
                        </div>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                      {item.code}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
