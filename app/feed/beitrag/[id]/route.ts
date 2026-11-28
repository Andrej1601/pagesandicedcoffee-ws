import { beitragDetails } from "@/instagram";

/*
 * Datum, ganzer Text und Bilder eines Beitrags aus dem Instagram-Streifen, für das Beitragsfenster.
 * Kommt aus demselben stündlich geholten Feed wie die Kacheln. Die Startseite trägt diese Daten nicht mit,
 * damit sie nicht schwerer wird: Das Fenster holt sie erst beim Öffnen.
 */
export async function GET(_anfrage: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{5,30}$/.test(id)) return new Response(null, { status: 404 });
  const details = await beitragDetails(id);
  if (!details) return new Response(null, { status: 404 });
  return Response.json(details, { headers: { "cache-control": "public, max-age=300, stale-while-revalidate=3600" } });
}
