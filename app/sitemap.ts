import type { MetadataRoute } from "next";
import { stand } from "@/inhalte";

/*
 * Die drei Seiten, die es gibt. Mehr soll die Website bewusst nicht haben.
 *
 * Das Änderungsdatum soll sich nur bewegen, wenn sich auf der Seite wirklich etwas ändert, nicht bei jedem Bau.
 * Suchmaschinen glauben dem Datum sonst nicht mehr.
 * Startseite: der Monat aus „stand" in inhalte.ts, derselbe wie in den strukturierten Daten. Aus „11/2026" wird 2026-11-01.
 * Impressum und Datenschutz: der Tag der letzten Textänderung. Wer dort etwas ändert, trägt hier den neuen Tag ein.
 */
const startseite = `${stand.split("/").reverse().join("-")}-01`;
const impressum = "2026-11-28";
const datenschutz = "2026-11-28";

export default function sitemap(): MetadataRoute.Sitemap {
  const adresse = "https://pagesandicedcoffee.de";
  return [
    { url: `${adresse}/`, lastModified: startseite, priority: 1 },
    { url: `${adresse}/impressum`, lastModified: impressum, priority: 0.1 },
    { url: `${adresse}/datenschutz`, lastModified: datenschutz, priority: 0.1 },
  ];
}
