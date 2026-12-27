import type { NextConfig } from "next";

const entwicklung = process.env.NODE_ENV === "development";

/*
 * Nur die eigene Domain darf Inhalte liefern. Damit kann die Seite beim Aufruf
 * keine Verbindung zu Instagram, Google oder Tracking-Servern aufbauen.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${entwicklung ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${entwicklung ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(entwicklung ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Schutz vor Fehler 500: Next.js 16.4 verlängert den Link-Header sonst bei jeder Erneuerung der Startseite, vercel/next.js Issue 100959.
  reactMaxHeadersLength: 0,

  /* Das Mediakit gibt es nur auf Anfrage. Die alte Unterseite führt zum Formular. */
  async redirects() {
    return [
      // Die Adresse mit www führt auf die Hauptadresse, damit es jede Seite nur einmal gibt.
      { source: "/:path*", has: [{ type: "host", value: "www.pagesandicedcoffee.de" }], destination: "https://pagesandicedcoffee.de/:path*", statusCode: 301 },
      { source: "/mediakit", destination: "/#kontakt", statusCode: 301 },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Browser merken sich ein Jahr lang, die Seite nur verschlüsselt aufzurufen. Lokal bleibt das aus.
          ...(entwicklung ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
        ],
      },
      {
        // Die Startseite nennt im HTTP-Kopf ihre Kurzfassung für KI-Assistenten und die Sitemap (Link-Header nach RFC 8288).
        // So finden Agenten beides, ohne die Seite zu lesen. Die Verweise auf die Schriften schickt Next.js weiter in einer eigenen Link-Zeile.
        source: "/",
        headers: [{ key: "Link", value: '</llms.txt>; rel="describedby"; type="text/plain", </sitemap.xml>; rel="sitemap"; type="application/xml"' }],
      },
    ];
  },
};

export default nextConfig;
