import nodemailer from "nodemailer";
import { kontaktMail } from "@/inhalte";

/*
 * Kontaktformular: nimmt die Anfrage entgegen und schickt sie als E-Mail an Katharina.
 * Die Mail geht über das eigene Hostinger-Postfach an katharina@pagesandicedcoffee.de.
 * Kein fremder Dienst ist beteiligt, gespeichert wird nichts.
 *
 * Pflicht ist nur das Passwort. Es steht nie im Code, sondern als Umgebungsvariable
 * im Hostinger-Panel (lokal in .env.local):
 *   SMTP_PASS  das Passwort des Postfachs katharina@pagesandicedcoffee.de
 * Freiwillig, nur wenn etwas abweichen soll:
 *   SMTP_HOST  Standard smtp.hostinger.com
 *   SMTP_PORT  Standard 465 (SSL). Klappt das nicht, 587 (STARTTLS)
 *   SMTP_USER  Standard katharina@pagesandicedcoffee.de, zugleich die Absenderadresse
 *   KONTAKT_AN Standard katharina@pagesandicedcoffee.de
 *   KONTAKT_TESTMODUS=1 nimmt Anfragen an, verschickt aber nichts (nur zum lokalen Testen,
 *                       wirkungslos, sobald SMTP_PASS gesetzt ist)
 */

/* Dieselbe Liste wie im Formular (app/interaktiv.tsx). Beide müssen gleich sein. */
const ANLIEGEN = [
  "Mediakit anfragen",
  "Beitrag bei @pagesandicedcoffee",
  "UGC für unseren Kanal",
  "Lesung, Messe, Moderation",
  "Presse und Interview",
  "Etwas anderes",
];
const MAX = { name: 120, email: 200, firma: 160, anliegen: 60, nachricht: 5000 } as const;
const MAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DANKE = "Danke dir. Deine Nachricht ist angekommen.";
const PANNE = "Deine Nachricht ist nicht angekommen. Schreib mir bitte direkt an katharina@pagesandicedcoffee.de.";

/* Einfache Bremse je Absender-IP: höchstens fünf Anfragen in zehn Minuten. Liegt nur im Arbeitsspeicher.
   Zehn Minuten nach der letzten Anfrage verschwindet die IP-Adresse wieder, so steht es in der Datenschutzerklärung. */
const ZEHN_MINUTEN = 10 * 60_000;
const versuche = new Map<string, number[]>();
/* Obergrenze für alle zusammen: höchstens 30 Anfragen pro Stunde. Schützt das Postfach vor Überflutung. */
const gesamt: number[] = [];

/* Liest höchstens `grenze` Bytes ein. Größere Anfragen brechen ab, auch wenn keine Längenangabe mitkommt. */
async function begrenzt(request: Request, grenze: number): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > grenze) return null;
  if (!request.body) return new Uint8Array();
  const leser = request.body.getReader();
  const teile: Uint8Array[] = [];
  let summe = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    summe += value.byteLength;
    if (summe > grenze) {
      await leser.cancel();
      return null;
    }
    teile.push(value);
  }
  const alles = new Uint8Array(summe);
  let stelle = 0;
  for (const teil of teile) {
    alles.set(teil, stelle);
    stelle += teil.byteLength;
  }
  return alles;
}

function feld(daten: FormData, name: keyof typeof MAX) {
  return String(daten.get(name) ?? "").replace(/\r/g, "").trim().slice(0, MAX[name]);
}
const einzeilig = (wert: string) => wert.replace(/\n+/g, " ");

/* Antwort für Browser ohne JavaScript: eine schlichte Seite mit dem Satz und dem Weg zurück. */
function seite(status: number, meldung: string) {
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>pagesandicedcoffee</title><style>body{margin:0;min-height:100svh;display:grid;place-content:center;gap:1.5rem;padding:1.5rem;background:#F8F6F1;color:#2B2A27;font:400 1.125rem/1.6 Georgia,serif;text-align:center}p{margin:0;font-size:1.75rem;line-height:1.25}a{color:inherit}</style></head><body><p>${meldung}</p><a href="/#kontakt">pagesandicedcoffee</a></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

export async function POST(request: Request) {
  const willJson = (request.headers.get("accept") ?? "").includes("application/json");
  const ok = () => (willJson ? Response.json({ ok: true }) : seite(200, DANKE));
  const nein = (status: number) => (willJson ? Response.json({ ok: false }, { status }) : seite(status, PANNE));

  // Eine echte Anfrage ist klein. Alles deutlich Größere wird abgebrochen, auch ohne Längenangabe.
  const roh = await begrenzt(request, 20_000);
  if (!roh) return nein(413);

  let daten: FormData;
  try {
    daten = await new Response(roh, { headers: { "content-type": request.headers.get("content-type") ?? "" } }).formData();
  } catch {
    return nein(400);
  }

  // Spamschutz ohne Captcha: verstecktes Feld und Mindestzeit. Bots sehen eine Erfolgsmeldung, es geht aber keine Mail raus.
  // Die Dauer misst der Browser selbst, vom Laden bis zum Absenden. Eine falsch gehende Uhr kann so keine echte Anfrage verschlucken.
  const dauer = daten.has("dauer") ? Number(daten.get("dauer")) : NaN;
  const zuSchnell = Number.isFinite(dauer) && dauer >= 0 && dauer < 2500;
  if (String(daten.get("website") ?? "") !== "" || zuSchnell) return ok();

  const ip = (request.headers.get("x-forwarded-for") ?? "unbekannt").split(",")[0].trim();
  const jetzt = Date.now();
  const letzte = (versuche.get(ip) ?? []).filter((zeit) => jetzt - zeit < ZEHN_MINUTEN);
  if (letzte.length >= 5) return nein(429);
  // Die Absender-IP lässt sich fälschen. Deshalb gilt zusätzlich eine Obergrenze für alle zusammen.
  while (gesamt.length > 0 && jetzt - gesamt[0] >= 60 * 60_000) gesamt.shift();
  if (gesamt.length >= 30) return nein(429);
  // Abgelaufene Einträge fliegen bei jeder Anfrage raus. Bei Überfüllung wird die Liste ganz geleert.
  for (const [adresse, zeiten] of versuche) {
    if (zeiten.every((zeit) => jetzt - zeit >= ZEHN_MINUTEN)) versuche.delete(adresse);
  }
  if (versuche.size > 2000) versuche.clear();
  versuche.set(ip, [...letzte, jetzt]);
  // Auch wenn danach keine Anfrage mehr kommt: Zehn Minuten nach dieser Anfrage ist der Eintrag abgelaufen und wird gelöscht.
  // Kam inzwischen eine weitere Anfrage von derselben Adresse, bleibt sie, bis deren eigene Frist abläuft.
  setTimeout(() => {
    const noch = (versuche.get(ip) ?? []).filter((zeit) => Date.now() - zeit < ZEHN_MINUTEN);
    if (noch.length > 0) versuche.set(ip, noch);
    else versuche.delete(ip);
  }, ZEHN_MINUTEN);

  const name = einzeilig(feld(daten, "name"));
  const email = einzeilig(feld(daten, "email"));
  const firma = einzeilig(feld(daten, "firma"));
  const gewaehlt = feld(daten, "anliegen");
  const anliegen = ANLIEGEN.includes(gewaehlt) ? gewaehlt : ANLIEGEN[ANLIEGEN.length - 1];
  const nachricht = feld(daten, "nachricht");
  if (!name || !nachricht || !MAIL_MUSTER.test(email)) return nein(422);
  // Erst eine vollständige Anfrage zählt für die Obergrenze. Leere Anfragen können das Formular so nicht für alle sperren.
  gesamt.push(jetzt);

  // Leere Variablen im Panel zählen wie nicht gesetzt, damit nie eine leere Adresse entsteht.
  const env = (name: string) => process.env[name]?.trim() || undefined;
  const pass = env("SMTP_PASS");
  const host = env("SMTP_HOST") ?? "smtp.hostinger.com";
  const user = env("SMTP_USER") ?? kontaktMail;
  const an = env("KONTAKT_AN") ?? kontaktMail;
  const port = Number(env("SMTP_PORT") ?? 465);

  // Der Testmodus gilt nur, solange kein Passwort gesetzt ist. Auf dem Server kann er so keine echte Anfrage schlucken.
  if (env("KONTAKT_TESTMODUS") === "1" && !pass) {
    console.info(`[kontakt] Testmodus: Anfrage angenommen (${anliegen}), keine Mail verschickt.`);
    return ok();
  }
  if (!pass) {
    console.error("[kontakt] SMTP_PASS fehlt. Anfrage nicht zugestellt.");
    return nein(503);
  }

  try {
    const post = nodemailer.createTransport({
      host,
      port,
      // 465 verschlüsselt von Anfang an. Auf jedem anderen Port muss der Server auf Verschlüsselung umschalten,
      // sonst bricht der Versand ab. Das Passwort geht so nie im Klartext über die Leitung.
      secure: port === 465,
      requireTLS: port !== 465,
      tls: { minVersion: "TLSv1.2", servername: host },
      auth: { user, pass },
      // Hängt der Mailserver, bleibt die Anfrage nicht ewig offen.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    await post.sendMail({
      from: { name: "pagesandicedcoffee.de", address: user },
      to: an,
      replyTo: { name, address: email },
      subject: `${anliegen}: ${name}${firma ? `, ${firma}` : ""}`,
      text: [
        `Name: ${name}`,
        `E-Mail: ${email}`,
        `Verlag, Firma oder Agentur: ${firma || "keine Angabe"}`,
        `Worum geht es: ${anliegen}`,
        "",
        nachricht,
      ].join("\n"),
    });
    return ok();
  } catch (fehler) {
    // Der Code zeigt die Ursache: EAUTH = Passwort oder Benutzer falsch, ECONNECTION/ETIMEDOUT = Server oder Port nicht erreichbar.
    const code = fehler instanceof Error && "code" in fehler ? String(fehler.code) : "ohne Code";
    console.error(`[kontakt] Versand fehlgeschlagen (${code}):`, fehler instanceof Error ? fehler.message : fehler);
    return nein(502);
  }
}
