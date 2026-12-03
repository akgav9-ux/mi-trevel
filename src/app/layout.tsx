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
      <Script id="travelpayouts-drive" strategy="afterInteractive" data-noptimize="1" data-cfasync="false" data-wpfc-render="false" seraph-accel-crit="1" data-no-defer="1" data-cmp-ab="2" nowprocket>
        {`(function () {
          var script = document.createElement("script");
          script.async = 1;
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
