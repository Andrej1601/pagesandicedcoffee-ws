import { signaturBilder } from "@/bilder/signatur-daten";

/*
 * Bilder für Katharinas E-Mail-Signatur, unter festen Adressen auf der eigenen Domain:
 *   https://pagesandicedcoffee.de/signatur/foto        das runde Porträt aus „Über mich", 148 × 148 px
 *   https://pagesandicedcoffee.de/signatur/instagram   Symbol, 36 × 36 px
 *   https://pagesandicedcoffee.de/signatur/tiktok      Symbol, 36 × 36 px
 *
 * Warum so:
 * - Mailprogramme laden die Bilder bei jeder geöffneten Mail, auch Jahre später. Die Adressen bleiben deshalb
 *   fest, ohne Prüfsumme im Namen wie bei den Fotos der Seite. Nie ändern oder löschen.
 * - PNG statt WebP, weil Outlook unter Windows kein WebP anzeigt.
 * - Eigene Domain statt fremder Server: Spamfilter werten Bilder von fremden Servern ab, und kein Dritter
 *   erfährt, wer die Mail öffnet.
 * - Keine Dateiendung in der Adresse und nicht aus public/: Hostinger liefert Dateien aus Unterordnern von
 *   public/ nicht aus (siehe bilder/index.ts). Adressen wie /feed/… gehen dagegen an die App.
 * - Die Bilder stehen als Text im Code (bilder/signatur-daten.ts), damit die Route kein Dateisystem braucht.
 *
 * Ein Bild austauschen: die PNG-Datei in bilder/ mit demselben Namen und derselben Größe ersetzen,
 * dann im Ordner der Website  node bilder/signatur-erzeugen.mjs  ausführen und die Seite hochladen.
 */
const BILDER = new Map(
  Object.entries(signaturBilder).map(([name, text]) => [name, new Uint8Array(Buffer.from(text, "base64"))]),
);

export async function GET(_anfrage: Request, { params }: { params: Promise<{ datei: string }> }) {
  const { datei } = await params;
  const bild = BILDER.get(datei);
  if (!bild) return new Response(null, { status: 404 });

  return new Response(bild, {
    headers: {
      "content-type": "image/png",
      "cache-control": "public, max-age=86400",
    },
  });
}
