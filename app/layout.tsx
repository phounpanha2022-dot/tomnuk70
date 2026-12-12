import type { Metadata } from "next";
import { Noto_Sans_Khmer } from "next/font/google";
import Link from "next/link";
import { MODE } from "@/lib/camdx/config.ts";
import { currentLang, getMessages } from "@/lib/i18n/server.ts";
import "./globals.css";

/** Self-hosted at build time, so Khmer renders correctly even on a projector laptop without Khmer fonts. */
const khmer = Noto_Sans_Khmer({ subsets: ["khmer", "latin"], variable: "--font-khmer" });

export const metadata: Metadata = {
  title: "Tomnuk70 · product trust check",
  description: "Check whether a product is real, safe and where it came from, using CamDX ministry data.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [t, lang] = await Promise.all([getMessages(), currentLang()]);
  return (
    <html lang={lang} className={khmer.variable}>
      <body>
        <header className="top">
          <Link href="/" className="brand">Tomnuk70 <span lang="km">ទំនុក</span></Link>
          <nav className="nav">
            <Link href="/">{t.nav.check}</Link>
            <Link href="/shop">{t.nav.shop}</Link>
            <Link href="/report">{t.nav.report}</Link>
            <Link href="/privacy">{t.nav.privacy}</Link>
            <a href={`/lang?to=${lang === "en" ? "km" : "en"}`} className="lang">{t.switchLang}</a>
          </nav>
          <span className={`mode mode-${MODE}`}>{MODE === "live" ? t.modeLive : `${t.modeOffline} · ${t.simulated} data`}</span>
        </header>
        <main>{children}</main>
        <footer className="muted">
          CamDX Hackathon 2026 prototype. Uses the organiser sandbox or SIMULATED records only; no real citizen data.
        </footer>
      </body>
    </html>
  );
}
