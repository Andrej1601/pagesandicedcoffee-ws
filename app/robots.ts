import type { MetadataRoute } from "next";

/*
 * Suchmaschinen und KI-Assistenten dürfen die Seite lesen. Die KI-Crawler stehen ausdrücklich dabei,
 * damit die Erlaubnis nicht nur stillschweigend gilt. Der Formular-Endpunkt bleibt außen vor.
 *
 * Content-Signal (Content Signals Policy, ein Vorschlag von Cloudflare) sagt zusätzlich, wofür die Inhalte genutzt
 * werden dürfen: search = Suchergebnisse, ai-input = Antworten von KI-Assistenten, die die Seite als Quelle nehmen.
 * Zum Training (ai-train) steht bewusst nichts da, bis die Entscheidung in ANLEITUNG.md Abschnitt 7 gefallen ist.
 * Die Zeile steht in beiden Gruppen, weil ein Crawler mit eigener Gruppe nur diese liest.
 * Es ist ein Wunsch, keine Sperre. Google richtet sich nach eigener Aussage nicht danach.
 */
const signale = { "Content-Signal": "search=yes, ai-input=yes" };

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/", other: signale },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended"],
        allow: "/",
        disallow: "/api/",
        other: signale,
      },
    ],
    sitemap: "https://pagesandicedcoffee.de/sitemap.xml",
  };
}
