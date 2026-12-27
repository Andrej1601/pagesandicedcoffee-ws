import { readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { instagramFeed } from "@/inhalte";

/*
 * Holt die neuesten Instagram-Beiträge über den Dienst Behold. Das passiert nur auf dem Server
 * und höchstens einmal pro Stunde. Der Browser der Besucher spricht nie mit Instagram oder Behold:
 * Bilder liefert die eigene Domain über /feed/<id> aus, Videos über /feed/video/<id>,
 * Text und Datum für das Beitragsfenster über /feed/beitrag/<id>.
 */

/* `auswahl` nennt dem Browser zwei Bildgrößen. Er lädt die kleinere, wenn sie für den Bildschirm reicht. */
export type Beitrag = { id: string; link: string; text: string; bild: string; auswahl?: string; breite: number; hoehe: number };

/* Ein Bild oder Video im Beitragsfenster. Ein Video zeigt sein Titelbild, bis es läuft. */
export type Medium = { art: "bild" | "video"; bild: string; auswahl?: string; breite: number; hoehe: number; video?: string };

/* Was das Beitragsfenster beim Öffnen von der eigenen Domain lädt. */
export type Details = { id: string; link: string; datum: string; absaetze: string[]; medien: Medium[] };

type Groesse = { mediaUrl?: string; width?: number; height?: number };
type Groessen = Partial<Record<"small" | "medium" | "large" | "full", Groesse>>;
type BeholdKind = { id: string; mediaType?: "IMAGE" | "VIDEO"; mediaUrl?: string; sizes?: Groessen };
type BeholdBeitrag = {
  id: string;
  permalink: string;
  mediaType?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  mediaUrl?: string;
  caption?: string;
  prunedCaption?: string;
  timestamp?: string;
  sizes?: Groessen;
  children?: BeholdKind[];
};

/*
 * Macht aus der Bildadresse bei Behold eine Adresse auf der eigenen Domain: /feed/<verschlüsselter Pfad>.
 * Die Adresse bleibt gültig, auch wenn der Beitrag aus dem Raster rutscht. So zeigt eine ältere,
 * noch zwischengespeicherte Fassung der Seite nie eine leere Kachel.
 */
function eigeneAdresse(quelle?: string) {
  try {
    const ziel = new URL(quelle ?? "");
    if (ziel.protocol !== "https:" || ziel.hostname !== "behold.pictures") return "";
    return `/feed/${Buffer.from(ziel.pathname.slice(1) + ziel.search).toString("base64url")}`;
  } catch {
    return "";
  }
}

/*
 * Videos liegen nicht bei Behold, sondern auf den Servern von Instagram. Nur Adressen dieser Hosts werden
 * angenommen. Sie bleiben auf dem Server: Die Seite kennt nur /feed/video/<id>.
 */
export const VIDEO_HOST = /(^|\.)cdninstagram\.com$|(^|\.)fbcdn\.net$/;
function instagramVideo(quelle?: string) {
  try {
    const ziel = new URL(quelle ?? "");
    return ziel.protocol === "https:" && VIDEO_HOST.test(ziel.hostname) ? ziel.href : "";
  } catch {
    return "";
  }
}

/* Die Liste für das Attribut srcset aus den genannten Größen. Fehlt eine davon, gibt es keine Auswahl. */
function bildauswahl(sizes: Groessen | undefined, stufen: (keyof Groessen)[] = ["small", "medium"]) {
  const teile = stufen.map((stufe) => {
    const groesse = sizes?.[stufe];
    const adresse = eigeneAdresse(groesse?.mediaUrl);
    return adresse && groesse?.width ? `${adresse} ${groesse.width}w` : "";
  });
  return teile.every(Boolean) ? teile.join(", ") : undefined;
}

/* Die Kennung eines Beitrags aus seiner Adresse, zum Beispiel „DdLetuDiMt1". */
const kennung = (adresse: string) => adresse.match(/\/(?:p|reel|tv)\/([^/?#]+)/)?.[1] ?? adresse.trim();

/* Emojis und die Zeichen, die sie zusammensetzen. Auf der Seite gibt es keine Emojis. */
const EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{20E3}]/gu;

/* Bildbeschreibung aus der Bildunterschrift: ohne Emojis, nur der erste Satz. */
function beschreibung(text = "") {
  const sauber = text.replace(EMOJI, "").replace(/\s+/g, " ").trim();
  const satz = sauber.split(/(?<=[.!?])\s/)[0] ?? "";
  return (satz || "Beitrag auf Instagram").slice(0, 140);
}

/*
 * Der ganze Beitragstext für das Fenster, als Absätze. Am 28.11.2026 so entschieden: Emojis fallen weg,
 * ebenso die Zeilen mit Hashtags am Ende und Füllzeilen aus Punkten. Jedes andere Wort bleibt, wie es
 * auf Instagram steht. Innerhalb eines Absatzes bleiben die Zeilenumbrüche erhalten.
 */
function absaetze(text = "") {
  const zeilen = text
    .replace(EMOJI, "")
    .replace(/\r/g, "")
    .split("\n")
    .map((zeile) => zeile.replace(/[ \t]+/g, " ").trim())
    .map((zeile) => (/^[.·•]+$/.test(zeile) ? "" : zeile));
  while (zeilen.length && /^(?:[.·•\s]|#[\p{L}\p{N}_]+)*$/u.test(zeilen[zeilen.length - 1])) zeilen.pop();
  return zeilen
    .join("\n")
    .split(/\n{2,}/)
    .map((absatz) => absatz.trim())
    .filter(Boolean);
}

/* „28. November 2026", in deutscher Zeit. */
function datum(zeit?: string) {
  const tag = new Date(zeit ?? "");
  return Number.isNaN(tag.getTime())
    ? ""
    : tag.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });
}

/* Ein Bild oder Video für das Fenster. Videos merkt sich `videos` mit ihrer Instagram-Adresse. */
function medium(art: string | undefined, groessen: Groessen | undefined, quelle: string | undefined, id: string, videos: Record<string, string>): Medium | null {
  const bild = eigeneAdresse(groessen?.large?.mediaUrl);
  if (!bild) return null;
  const ergebnis: Medium = {
    art: "bild",
    bild,
    auswahl: bildauswahl(groessen, ["medium", "large", "full"]),
    breite: groessen?.large?.width ?? 800,
    hoehe: groessen?.large?.height ?? 1000,
  };
  const video = art === "VIDEO" ? instagramVideo(quelle) : "";
  if (video) {
    videos[id] = video;
    ergebnis.art = "video";
    ergebnis.video = `/feed/video/${id}`;
  }
  return ergebnis;
}

type Feed = { beitraege: Beitrag[]; follower: number | null; details: Record<string, Details>; videos: Record<string, string> };

/* Ohne Feed bleibt der Streifen weg, und die Follower-Zahl kommt aus inhalte.ts. */
const LEER: Feed = { beitraege: [], follower: null, details: {}, videos: {} };

/*
 * Die letzte gelungene Antwort liegt zusätzlich als Datei im Ordner für vorläufige Dateien. Der Arbeitsspeicher reicht
 * dafür nicht, weil Hostinger die App bei Ruhe beendet. In der Datei stehen nur die eigenen, öffentlichen Beiträge.
 * Lesen und Schreiben dürfen scheitern, dann verhält sich die Seite wie ohne die Datei.
 */
const GEMERKT = join(tmpdir(), "pagesandicedcoffee-feed.json");

async function merken(feed: Feed) {
  try {
    await writeFile(/* turbopackIgnore: true */ GEMERKT, JSON.stringify(feed), { mode: 0o600 });
  } catch {
    // Kein Platz oder keine Rechte: Dann gibt es eben keinen Ersatz.
  }
}

async function gemerkt(): Promise<Feed | null> {
  try {
    const feed = JSON.parse(await readFile(/* turbopackIgnore: true */ GEMERKT, "utf8")) as Feed;
    if (!Array.isArray(feed.beitraege) || !feed.details || !feed.videos) return null;
    // Wurde inzwischen einer der Beiträge ausgeblendet, gilt der alte Stand nicht mehr.
    const versteckt = instagramFeed.ausgeblendet.map(kennung);
    return feed.beitraege.some((beitrag) => versteckt.includes(kennung(beitrag.link))) ? null : feed;
  } catch {
    return null;
  }
}

/*
 * Lädt den Feed höchstens einmal pro Stunde. Kacheln, Beitragsfenster, Videos und die Zahl der Follower
 * kommen aus derselben Antwort, deshalb gibt es nur diesen einen Abruf.
 * Antwortet Behold nicht, gilt der letzte gelungene Stand, und nach fünf Minuten folgt der nächste Versuch.
 */
async function feedLaden(): Promise<Feed> {
  "use cache";
  const frisch = instagramFeed.feedId ? await feedHolen() : LEER;
  if (frisch) {
    cacheLife("hours");
    return frisch;
  }
  cacheLife({ stale: 300, revalidate: 300, expire: 86400 });
  return (await gemerkt()) ?? LEER;
}

/* Fragt Behold und bereitet die Antwort auf. Null, wenn keine brauchbare Antwort kam. */
async function feedHolen(): Promise<Feed | null> {
  try {
    // Höchstens acht Sekunden. Sonst könnte eine hängende Verbindung das Erneuern der Seite aufhalten.
    const antwort = await fetch(`https://feeds.behold.so/${instagramFeed.feedId}`, { signal: AbortSignal.timeout(8000) });
    if (!antwort.ok) return null;
    const daten = (await antwort.json()) as { posts?: BeholdBeitrag[]; followersCount?: number };
    if (!daten.posts?.length) return null;
    const versteckt = instagramFeed.ausgeblendet.map(kennung);

    const gezeigt = daten.posts
      .filter((beitrag) => eigeneAdresse(beitrag.sizes?.medium?.mediaUrl) && !versteckt.includes(kennung(beitrag.permalink)))
      .slice(0, instagramFeed.anzahl);

    const beitraege = gezeigt.map((beitrag) => ({
      id: beitrag.id,
      link: beitrag.permalink,
      text: beschreibung(beitrag.prunedCaption),
      bild: eigeneAdresse(beitrag.sizes?.medium?.mediaUrl),
      auswahl: bildauswahl(beitrag.sizes),
      breite: beitrag.sizes?.medium?.width ?? 400,
      hoehe: beitrag.sizes?.medium?.height ?? 500,
    }));

    // Nur für die gezeigten Beiträge gibt es ein Fenster und Videos. Ausgeblendete bleiben ganz draußen.
    const details: Record<string, Details> = {};
    const videos: Record<string, string> = {};
    for (const beitrag of gezeigt) {
      const kinder = beitrag.mediaType === "CAROUSEL_ALBUM" ? beitrag.children ?? [] : [];
      const medien = (kinder.length
        ? kinder.map((kind) => medium(kind.mediaType, kind.sizes, kind.mediaUrl, kind.id, videos))
        : [medium(beitrag.mediaType, beitrag.sizes, beitrag.mediaUrl, beitrag.id, videos)]
      ).filter((eintrag): eintrag is Medium => eintrag !== null);
      details[beitrag.id] = {
        id: beitrag.id,
        link: beitrag.permalink,
        datum: datum(beitrag.timestamp),
        absaetze: absaetze(beitrag.caption ?? beitrag.prunedCaption),
        medien,
      };
    }

    const follower = typeof daten.followersCount === "number" && daten.followersCount > 0 ? daten.followersCount : null;
    const feed: Feed = { beitraege, follower, details, videos };
    await merken(feed);
    return feed;
  } catch {
    return null;
  }
}

export async function neuesteBeitraege(): Promise<Beitrag[]> {
  return (await feedLaden()).beitraege;
}

/** Die aktuelle Zahl der Follower. Liefert null, wenn Instagram sie gerade nicht nennt. */
export async function followerAnzahl(): Promise<number | null> {
  return (await feedLaden()).follower;
}

/** Datum, Text und Bilder eines gezeigten Beitrags für das Fenster. Null, wenn er nicht (mehr) im Streifen steht. */
export async function beitragDetails(id: string): Promise<Details | null> {
  return (await feedLaden()).details[id] ?? null;
}

/** Die Instagram-Adresse eines Videos. Nur für den Server: /feed/video/<id> reicht es an den Browser weiter. */
export async function videoQuelle(id: string): Promise<string | null> {
  return (await feedLaden()).videos[id] ?? null;
}
