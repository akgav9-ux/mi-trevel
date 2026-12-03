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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function () {
              var script = document.createElement("script");
              script.async = 1;
              script.setAttribute("data-cmp-ab", "2");
              script.src = "https://emrldco.com/NjEwOTk2.js?t=610996";
              document.head.appendChild(script);
            })();`,
          }}
        />
      </head>
      <body className="bg-[#EEF4FC] text-[#0D1B36] antialiased">
        {children}
      </body>
    </html>
  );
}
