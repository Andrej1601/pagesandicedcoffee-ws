import { VIDEO_HOST, videoQuelle } from "@/instagram";

/*
 * Reicht ein Video aus dem Instagram-Streifen von der eigenen Domain aus weiter.
 * Die Adresse bei Instagram kennt nur der Server, sie kommt aus dem stündlich geholten Feed.
 * Der Browser der Besucher nimmt dabei keine Verbindung zu Instagram auf.
 *
 * Videos werden in Stücken abgespielt (Range-Anfragen). Die Anfrage des Browsers wird dafür weitergegeben.
 * Schließt jemand das Fenster, bricht auch die Übertragung von Instagram ab.
 */
export async function GET(anfrage: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{5,30}$/.test(id)) return new Response(null, { status: 404 });

  const quelle = await videoQuelle(id);
  const ziel = quelle ? new URL(quelle) : null;
  if (!ziel || ziel.protocol !== "https:" || !VIDEO_HOST.test(ziel.hostname)) return new Response(null, { status: 404 });

  const kopf: Record<string, string> = {};
  const bereich = anfrage.headers.get("range");
  if (bereich && /^bytes=\d*-\d*$/.test(bereich)) kopf.range = bereich;

  // Höchstens zehn Sekunden bis zur Antwort von Instagram. Danach läuft die Übertragung ohne Zeitgrenze.
  const warten = new AbortController();
  const uhr = setTimeout(() => warten.abort(), 10_000);
  try {
    const antwort = await fetch(ziel, {
      headers: kopf,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.any([anfrage.signal, warten.signal]),
    });
    clearTimeout(uhr);
    const typ = (antwort.headers.get("content-type") ?? "").split(";")[0].trim();
    if (![200, 206].includes(antwort.status) || !typ.startsWith("video/")) return new Response(null, { status: 502 });

    const raus = new Headers({ "content-type": typ, "accept-ranges": "bytes", "cache-control": "public, max-age=3600" });
    // Content-Length lässt Next.js bei Antworten aus Routen grundsätzlich weg (send-response.js), das Video kommt
    // deshalb in Stücken ohne Längenangabe. Der Bereich steht in Content-Range. Chrome und Firefox spielen so ab.
    // Klappt es in einem Browser nicht, zeigt das Fenster das Titelbild und den Link zu Instagram.
    const stueck = antwort.headers.get("content-range");
    if (stueck) raus.set("content-range", stueck);
    return new Response(antwort.body, { status: antwort.status, headers: raus });
  } catch {
    clearTimeout(uhr);
    return new Response(null, { status: 502 });
  }
}
