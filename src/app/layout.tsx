import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "mi-trevel — Путешествуйте без границ | Авиабилеты, ЖД-билеты, Туры",
  description:
    "Лучшие предложения на авиабилеты, ж/д билеты и туры на русском, узбекском, кыргызском, таджикском и казахском языках.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-[#EEF4FC] text-[#0D1B36] antialiased">
        {children}
      </body>
    </html>
  );
}
