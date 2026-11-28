import type { Metadata } from "next";
import { Seitenrahmen } from "./rahmen";

/*
 * Die Seite für Adressen, die es nicht gibt, zum Beispiel alte Links auf die frühere Website.
 * Next.js antwortet dafür mit dem Status 404 und setzt selbst „noindex", damit sie nicht in Suchergebnissen landet.
 * Text freigegeben am 28.11.2026. Der Rahmen ist derselbe wie bei Impressum und Datenschutz.
 */
export const metadata: Metadata = {
  title: "Seite nicht gefunden",
};

export default function NichtGefunden() {
  return (
    <Seitenrahmen>
      <article className="recht">
        <h1>Diese Seite gibt es hier nicht.</h1>
        <p>
          Vielleicht ist sie mit der alten Website verschwunden. Alles über mich und eine Zusammenarbeit steht auf der
          Startseite.
        </p>
        <p className="aktionen">
          <a className="btn btn--haupt" href="/">Zur Startseite</a>
          <a className="textlink" href="/#kontakt">Mediakit anfragen</a>
        </p>
      </article>
    </Seitenrahmen>
  );
}
