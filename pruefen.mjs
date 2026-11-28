/*
 * Prüfung vor dem Hochladen. Aufruf:  npm run build  und danach  npm run pruefen
 * Das Skript liest nur und ändert nichts. „FEHLER" muss vor dem Veröffentlichen weg sein,
 * „HINWEIS" ist eine Erinnerung.
 */
import { existsSync, readFileSync } from "node:fs";

const fehler = [];
const hinweise = [];
const lies = (pfad) => (existsSync(pfad) ? readFileSync(pfad, "utf8") : null);

// 1 · Rechtstexte: keine offenen Stellen
for (const datei of ["recht/datenschutz.json", "recht/impressum.json"]) {
  const inhalt = lies(datei);
  if (!inhalt) {
    fehler.push(`${datei} fehlt.`);
    continue;
  }
  for (const abschnitt of JSON.parse(inhalt).abschnitte) {
    for (const absatz of abschnitt.text.split("\n\n")) {
      if (absatz.startsWith("PRÜFEN:")) fehler.push(`${datei}, Abschnitt „${abschnitt.titel}": ${absatz}`);
    }
  }
}

// 2 · Beispielbeiträge ohne Titelbild
const inhalte = lies("inhalte.ts") ?? "";
const ohneBild = (inhalte.match(/bild: ""/g) ?? []).length;
if (ohneBild > 0) hinweise.push(`${ohneBild} Beispielbeiträge haben noch kein Titelbild (inhalte.ts, Feld „bild").`);
// Ein Titelbild erscheint nur, wenn es auch in bilder/index.ts eingetragen ist.
const bilderListe = lies("bilder/index.ts") ?? "";
for (const [, name] of inhalte.matchAll(/bild: "([^"]+)"/g)) {
  if (!existsSync(`bilder/${name}`)) fehler.push(`Titelbild „${name}" fehlt im Ordner bilder.`);
  else if (!bilderListe.includes(`"${name}"`)) fehler.push(`Titelbild „${name}" ist nicht in bilder/index.ts eingetragen (Liste titelbilder).`);
}
// Die Fotos liegen im Ordner bilder, nicht in public. Hostinger liefert Unterordner von public nicht aus.
if (existsSync("public/bilder")) fehler.push("Der Ordner public/bilder existiert wieder. Fotos gehören nach bilder/ und werden in bilder/index.ts importiert.");

// 3 · Testmodus darf nicht mit hochgeladen werden
if (existsSync(".env.local")) hinweise.push(".env.local liegt im Ordner. Die Datei gehört nicht auf den Server.");

// 4 · Die gebaute Startseite
const seite = lies(".next/server/app/index.html");
if (!seite) {
  fehler.push("Die gebaute Startseite fehlt. Erst den Befehl npm run build ausführen.");
} else {
  const sichtbar = seite
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ");

  const verboten = { Verlagswesen: /verlagswesen/i, Buchbloggerin: /buchbloggerin/i, Durchblick: /durchblick/i, Gedankenstrich: /[–—]/, Preis: /€/, Emoji: /\p{Extended_Pictographic}/u };
  for (const [name, muster] of Object.entries(verboten)) {
    if (muster.test(sichtbar)) fehler.push(`Auf der Seite steht etwas Verbotenes: ${name}.`);
  }

  const h1 = (seite.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) fehler.push(`Die Seite hat ${h1} Hauptüberschriften statt einer.`);

  const fremd = [...seite.matchAll(/\ssrc(?:set)?="(https?:\/\/[^"/]+)/g)].map((treffer) => treffer[1]);
  if (fremd.length > 0) fehler.push(`Die Seite lädt Inhalte von fremden Servern: ${[...new Set(fremd)].join(", ")}`);

  if (!seite.includes('lang="de"')) fehler.push("Die Sprachangabe der Seite fehlt.");
  if (!seite.includes("application/ld+json")) fehler.push("Die strukturierten Daten für Suchmaschinen fehlen.");
}

for (const zeile of hinweise) console.log(`HINWEIS  ${zeile}`);
for (const zeile of fehler) console.log(`FEHLER   ${zeile}`);
console.log(fehler.length === 0 ? "\nAlles in Ordnung. Die Seite kann hochgeladen werden." : `\n${fehler.length} Punkt(e) müssen vor dem Hochladen geklärt werden.`);
process.exit(fehler.length === 0 ? 0 : 1);
