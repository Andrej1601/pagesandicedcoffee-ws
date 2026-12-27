/*
 * Liefert das Vorschaubild eines Instagram-Beitrags von der eigenen Domain aus.
 * Der Server holt das Bild selbst, und zwar ausschließlich vom Bildserver des Dienstes Behold.
 * Der Host steht fest im Code, der Pfad darf nur aus unverfänglichen Zeichen bestehen.
 * Andere Server lassen sich über diese Adresse also nicht ansprechen.
 */
const PFAD = /^(?=[^?]{20,800}(?:\?|$))[A-Za-z0-9_\-=.]+(?:\/[A-Za-z0-9_\-=.]+){0,3}(?:\?class=[A-Za-z0-9]{1,40})?$/;

export async function GET(_anfrage: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pfad = /^[A-Za-z0-9_-]{20,1200}$/.test(id) ? Buffer.from(id, "base64url").toString("utf8") : "";
  if (!PFAD.test(pfad) || pfad.includes("..")) return new Response(null, { status: 404 });

  try {
    // Keine Weiterleitungen, höchstens fünf Sekunden.
    const bild = await fetch(`https://behold.pictures/${pfad}`, { redirect: "error", signal: AbortSignal.timeout(5000) });
    const typ = (bild.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!bild.ok || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(typ)) return new Response(null, { status: 502 });
    return new Response(bild.body, {
      headers: {
        "content-type": typ,
        "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
