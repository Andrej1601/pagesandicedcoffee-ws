import type { MetadataRoute } from "next";

/*
 * Suchmaschinen und KI-Assistenten dürfen die Seite lesen. Die KI-Crawler stehen ausdrücklich dabei,
 * damit die Erlaubnis nicht nur stillschweigend gilt. Der Formular-Endpunkt bleibt außen vor.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended"],
        allow: "/",
        disallow: "/api/",
      },
    ],
    sitemap: "https://pagesandicedcoffee.de/sitemap.xml",
  };
}
