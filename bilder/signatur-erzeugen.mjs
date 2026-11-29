/*
 * Schreibt die drei Signaturbilder als Text in bilder/signatur-daten.ts.
 * Aufruf im Ordner der Website:  node bilder/signatur-erzeugen.mjs
 *
 * Warum: Die Route app/signatur/[datei]/route.ts soll die Bilder ohne Dateizugriff ausliefern.
 * Ob Hostinger beim Betrieb den Ordner bilder/ mitliefert, ist nicht belegt. Was im Code steht, ist immer da.
 * Nach jedem Austausch einer der drei PNG-Dateien dieses Skript einmal ausführen.
 */
import { readFileSync, writeFileSync } from "node:fs";

const ordner = new URL("./", import.meta.url);
const bilder = { foto: "signatur-foto.png", instagram: "signatur-instagram.png", tiktok: "signatur-tiktok.png" };

const zeilen = Object.entries(bilder).map(([name, datei]) => {
  const daten = readFileSync(new URL(datei, ordner));
  if (daten.subarray(1, 4).toString() !== "PNG") throw new Error(`${datei} ist keine PNG-Datei.`);
  return `  ${name}: "${daten.toString("base64")}",`;
});

writeFileSync(
  new URL("signatur-daten.ts", ordner),
  [
    "// Erzeugt von bilder/signatur-erzeugen.mjs aus den PNG-Dateien daneben. Nicht von Hand ändern.",
    "export const signaturBilder = {",
    ...zeilen,
    "} as const;",
    "",
  ].join("\n"),
);
console.log("bilder/signatur-daten.ts geschrieben.");
