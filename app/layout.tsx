import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

/* Die Schriften liegen im Projekt und kommen von der eigenen Domain. Nur die Schnitte aus dem Corporate Design. */
const display = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
});

const lese = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/source-serif-4-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-lese",
  display: "swap",
});

/* Seitentitel und Beschreibung sind freigegeben (Briefing Kap. 4) und stehen wortgetreu hier.
   Der Titel ist am 29.11.2026 auf 52 Zeichen gekürzt worden, weil Bing ab etwa 70 und Google ab etwa 60 abschneidet.
   „pagesandicedcoffee" steht weiter in der Adresse, und Google zeigt es als Seitenname über dem Titel.
   Dieselbe Zeile steht auch in app/page.tsx (strukturierte Daten) und in app/llms.txt/route.ts. */
export const metadata: Metadata = {
  metadataBase: new URL("https://pagesandicedcoffee.de"),
  title: {
    default: "Katharina Soennecken · Literaturkritik auf Instagram",
    template: "%s · pagesandicedcoffee",
  },
  description:
    "Haltung statt Hype. Gegenwartsliteratur auf @pagesandicedcoffee. Kooperationen mit Verlagen, Marken und Agenturen, Mediakit auf Anfrage.",
  openGraph: { type: "website", locale: "de_DE", siteName: "pagesandicedcoffee" },
};

export const viewport: Viewport = { themeColor: "#F8F6F1" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${display.variable} ${lese.variable}`}>
      <body>{children}</body>
    </html>
  );
}
