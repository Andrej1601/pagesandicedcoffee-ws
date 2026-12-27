import { Fragment, type ReactNode } from "react";
import { auswahl, fotos } from "@/bilder";

/*
 * Gemeinsamer Rahmen für Impressum, Datenschutz und die Seite für Adressen, die es nicht gibt:
 * schlanke Kopfzeile, Text, Fußzeile. Die Rechtstexte selbst liegen als Daten im Ordner recht/.
 */

type Abschnitt = { titel: string; text: string };

export function Seitenrahmen({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="sprung" href="#inhalt">Zum Inhalt springen</a>
      <header className="kopf">
        <div className="kopf__innen">
          <a className="wortmarke" href="/">
            {/* Wie auf der Startseite: Der Browser wählt nach der Größe im Kopf, die kleine Datei reicht fast überall. */}
            <img className="siegel" src={fotos.siegel.standard.src} srcSet={auswahl(fotos.siegel)} sizes="(max-width: 30rem) 28px, (min-width: 100rem) 55px, 44px" width={44} height={44} alt="" />
            pagesandicedcoffee
          </a>
          <a className="btn btn--gelb" href="/#kontakt">Mediakit anfragen</a>
        </div>
      </header>

      {/* Derselbe Aufbau wie die Startseite: Der Text steht im Satzspiegel, der Rand bleibt leer. */}
      <main id="inhalt">
        <div className="seite">{children}</div>
      </main>

      <footer className="fuss">
        <div className="fuss__innen">
          <p className="fuss__gruppe"><span>Katharina Soennecken</span><span>@pagesandicedcoffee</span></p>
          <p className="fuss__gruppe"><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></p>
        </div>
      </footer>
    </>
  );
}

export function Rechtsseite({ titel, abschnitte }: { titel: string; abschnitte: Abschnitt[] }) {
  return (
    <Seitenrahmen>
      <article className="recht">
        <h1>{titel}</h1>
        {abschnitte.map((abschnitt) => (
          <section key={abschnitt.titel}>
            <h2>{abschnitt.titel}</h2>
            {abschnitt.text.split("\n\n").map((absatz, i) => (
              <p key={i} className={absatz.startsWith("PRÜFEN:") ? "recht__offen" : undefined}>
                {absatz.split("\n").map((zeile, j) => (
                  <Fragment key={j}>
                    {j > 0 ? <br /> : null}
                    {zeile}
                  </Fragment>
                ))}
              </p>
            ))}
          </section>
        ))}
      </article>
    </Seitenrahmen>
  );
}
