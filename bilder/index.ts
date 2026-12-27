import type { StaticImageData } from "next/image";

/*
 * Die Fotos der Seite. Sie werden importiert und nicht aus public/ geladen: Next.js legt sie beim Bauen
 * unter /_next/static/media/ ab, mit einer Prüfsumme im Dateinamen. Dort liegen auch die Schriften.
 *
 * Warum: Hostinger liefert Dateien aus Unterordnern von public/ nicht aus. Am 28.11.2026 antworteten alle
 * Fotos unter /bilder/ auf der Live-Seite mit 404 vom Webserver, auch nach einer Neubereitstellung.
 * /_next/static/media/ dagegen funktioniert. Nebenbei darf der Browser die Fotos so ein Jahr behalten:
 * Ein ausgetauschtes Foto bekommt eine neue Prüfsumme und damit eine neue Adresse.
 *
 * Ein Foto austauschen: die Datei in diesem Ordner durch eine neue mit demselben Namen ersetzen.
 */

import siegel96 from "./siegel-96.webp";
import siegel192 from "./siegel-192.webp";
import sonnenblumen480 from "./sonnenblumen-480.webp";
import sonnenblumen960 from "./sonnenblumen-960.webp";
import portraet640 from "./portraet-640.webp";
import portraet1080 from "./portraet-1080.webp";
import portraet1600 from "./portraet-1600.webp";
import schatten640 from "./schatten-640.webp";
import schatten1080 from "./schatten-1080.webp";
import tee480 from "./tee-480.webp";
import tee960 from "./tee-960.webp";
import lampenlicht480 from "./lampenlicht-480.webp";
import lampenlicht960 from "./lampenlicht-960.webp";
import buchkultur720 from "./buchkultur-ganz-720.webp";
import buchkultur1080 from "./buchkultur-ganz-1080.webp";
import klartext from "./klartext.jpg";
import hypeCheck from "./hype-check.jpg";
import ungehyped from "./ungehyped.jpg";
import wasBleibt from "./was-bleibt.jpg";

/** Ein Foto in mehreren Breiten. „standard" steht im src, alle zusammen im srcset. */
export type Foto = { standard: StaticImageData; fassungen: StaticImageData[] };

/** Die Liste für das Attribut srcset, zum Beispiel „…-480.webp 480w, …-960.webp 960w". */
export const auswahl = (foto: Foto) => foto.fassungen.map((f) => `${f.src} ${f.width}w`).join(", ");

export const fotos = {
  siegel: { standard: siegel96, fassungen: [siegel96, siegel192] },
  sonnenblumen: { standard: sonnenblumen960, fassungen: [sonnenblumen480, sonnenblumen960] },
  portraet: { standard: portraet1080, fassungen: [portraet640, portraet1080, portraet1600] },
  schatten: { standard: schatten640, fassungen: [schatten640, schatten1080] },
  tee: { standard: tee480, fassungen: [tee480, tee960] },
  lampenlicht: { standard: lampenlicht480, fassungen: [lampenlicht480, lampenlicht960] },
  buchkultur: { standard: buchkultur720, fassungen: [buchkultur720, buchkultur1080] },
} satisfies Record<string, Foto>;

/** Das größte Porträt, für die strukturierten Daten. */
export const portraetGross = portraet1600;

/*
 * Titelbilder der Beispielbeiträge (inhalte.ts, Feld „bild"). Ein neues Titelbild braucht zwei Schritte:
 * 1. Die Datei in diesen Ordner legen, zum Beispiel klartext.webp.
 * 2. Oben eine Zeile ergänzen:  import klartext from "./klartext.webp";
 *    und unten eintragen:       "klartext.webp": klartext,
 * Steht ein Name in inhalte.ts, aber nicht hier, meldet npm run pruefen das als FEHLER.
 */
export const titelbilder: Record<string, StaticImageData> = {
  "klartext.jpg": klartext,
  "hype-check.jpg": hypeCheck,
  "ungehyped.jpg": ungehyped,
  "was-bleibt.jpg": wasBleibt,
};
