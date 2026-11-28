import type { MetadataRoute } from "next";

/*
 * Die drei Seiten, die es gibt. Mehr soll die Website bewusst nicht haben.
 * Als Änderungsdatum steht der Tag, an dem die Seite zuletzt gebaut wurde. Er kommt fest aus next.config.ts,
 * damit die Sitemap nicht bei jedem Abruf das heutige Datum nennt.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const adresse = "https://pagesandicedcoffee.de";
  const gebaut = process.env.BAUDATUM;
  return [
    { url: `${adresse}/`, lastModified: gebaut, priority: 1 },
    { url: `${adresse}/impressum`, lastModified: gebaut, priority: 0.1 },
    { url: `${adresse}/datenschutz`, lastModified: gebaut, priority: 0.1 },
  ];
}
