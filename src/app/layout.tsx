import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ASIYA AIR — Путешествуйте без границ | Авиабилеты и путешествия",
  description:
    "Лучшие предложения на авиабилеты, ж/д билеты и туры на русском, узбекском, кыргызском, таджикском и казахском языках.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <Script id="travelpayouts-white-label" strategy="afterInteractive">
        {`(function () {
          var script = document.createElement("script");
          script.async = 1;
          script.type = "module";
          script.src = "https://tpscr.com/wl_web/main.js?wl_id=25426";
          document.head.appendChild(script);
        })();`}
      </Script>
      <Script id="travelpayouts-drive" strategy="afterInteractive">
        {`(function () {
          var script = document.createElement("script");
          script.async = 1;
          script.setAttribute("nowprocket", "");
          script.setAttribute("data-noptimize", "1");
          script.setAttribute("data-cfasync", "false");
          script.setAttribute("data-wpfc-render", "false");
          script.setAttribute("seraph-accel-crit", "1");
          script.setAttribute("data-no-defer", "1");
          script.setAttribute("data-cmp-ab", "2");
          script.src = "https://emrldco.com/NjExMDY4.js?t=611068";
          document.head.appendChild(script);
        })();`}
      </Script>
      <body className="bg-[#EEF4FC] text-[#0D1B36] antialiased">
        {children}
      </body>
    </html>
  );
}
