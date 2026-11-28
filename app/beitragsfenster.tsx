"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import type { Beitrag, Details, Medium } from "@/instagram";

/*
 * Der Instagram-Streifen mit Beitragsfenster (seit 28.11.2026).
 * Jede Kachel ist ein gewöhnlicher Link zu Instagram. Mit JavaScript öffnet ein Klick stattdessen ein Fenster auf
 * der Seite: großes Bild, alle Bilder eines Albums, das Video und der ganze Text, alles von der eigenen Domain.
 * Mit Strg-, Umschalt- oder Mittelklick und ohne JavaScript führt die Kachel wie bisher zu Instagram.
 */

const ruhig = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Instagramstreifen({ beitraege }: { beitraege: Beitrag[] }) {
  const fenster = useRef<HTMLDialogElement>(null);
  const [bereit, setBereit] = useState(false);
  const [offen, setOffen] = useState<Beitrag | null>(null);

  // Erst wenn der Browser das Fenster kann, fangen die Kacheln den Klick ab.
  useEffect(() => setBereit(typeof HTMLDialogElement === "function" && "showModal" in HTMLDialogElement.prototype), []);

  useEffect(() => {
    const dialog = fenster.current;
    if (offen && dialog && !dialog.open) {
      dialog.showModal();
      // Am Handy rollt das Fenster selbst. Jeder Beitrag beginnt oben, nicht dort, wo der letzte aufhörte.
      dialog.scrollTop = 0;
    }
  }, [offen]);

  function oeffnen(ereignis: MouseEvent<HTMLAnchorElement>, beitrag: Beitrag) {
    if (!bereit || ereignis.defaultPrevented || ereignis.button !== 0) return;
    if (ereignis.metaKey || ereignis.ctrlKey || ereignis.shiftKey || ereignis.altKey) return;
    ereignis.preventDefault();
    setOffen(beitrag);
  }

  // Das Seitenverhältnis des Beitrags bestimmt die Größe des Fensters: 4:5 für Bilder, 9:16 für Reels.
  const format = offen ? ({ "--r": String(offen.breite / offen.hoehe) } as CSSProperties) : undefined;

  return (
    <>
      <ul className="raster" aria-label="Neueste Beiträge auf Instagram">
        {beitraege.map((beitrag) => (
          <li key={beitrag.id}>
            <a href={beitrag.link} target="_blank" rel="noopener" aria-haspopup={bereit ? "dialog" : undefined} onClick={(e) => oeffnen(e, beitrag)}>
              <img src={beitrag.bild} srcSet={beitrag.auswahl} sizes="(min-width: 56rem) 17vw, 34vw" alt={beitrag.text} width={beitrag.breite} height={beitrag.hoehe} loading="lazy" decoding="async" />
            </a>
          </li>
        ))}
      </ul>
      {/* Escape, der Knopf oben rechts und ein Klick auf den abgedunkelten Grund schließen das Fenster. */}
      <dialog
        ref={fenster}
        className="beitrag"
        aria-label="Beitrag auf Instagram"
        style={format}
        onClose={() => setOffen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) fenster.current?.close();
        }}
      >
        {offen ? <Fensterinhalt key={offen.id} beitrag={offen} schliessen={() => fenster.current?.close()} /> : null}
      </dialog>
    </>
  );
}

function Pfeil({ richtung }: { richtung: "zurueck" | "vor" | "zu" }) {
  const pfad = richtung === "zu" ? "M6 6l12 12M18 6L6 18" : richtung === "zurueck" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6";
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={pfad} />
    </svg>
  );
}

function Fensterinhalt({ beitrag, schliessen }: { beitrag: Beitrag; schliessen: () => void }) {
  const [details, setDetails] = useState<Details | null>(null);
  const [stelle, setStelle] = useState(0);
  const [kaputt, setKaputt] = useState<number[]>([]);
  const leiste = useRef<HTMLDivElement>(null);

  // Text und große Bilder kommen erst beim Öffnen, damit die Startseite nicht schwerer wird.
  useEffect(() => {
    const abbruch = new AbortController();
    fetch(`/feed/beitrag/${beitrag.id}`, { signal: abbruch.signal })
      .then((antwort) => (antwort.ok ? (antwort.json() as Promise<Details>) : null))
      .then((daten) => {
        if (daten) setDetails(daten);
      })
      .catch(() => {});
    return () => abbruch.abort();
  }, [beitrag.id]);

  // Bis die Daten da sind, steht das Kachelbild im Fenster. Fehlen sie, bleibt es dabei, mit dem Link zu Instagram.
  const medien: Medium[] = details?.medien.length
    ? details.medien
    : [{ art: "bild", bild: beitrag.bild, auswahl: beitrag.auswahl, breite: beitrag.breite, hoehe: beitrag.hoehe }];
  const mehrere = medien.length > 1;
  const einzelvideo = !mehrere && medien[0].art === "video";

  // Ein einzelnes Video startet, sobald es geladen ist: Der Klick auf die Kachel war der Wunsch, es zu sehen.
  // Bei reduzierter Bewegung startet es nicht von selbst.
  useEffect(() => {
    if (!einzelvideo || ruhig()) return;
    leiste.current?.querySelector("video")?.play().catch(() => {});
  }, [einzelvideo]);

  // Beim Blättern hält ein Video an, sobald es aus dem Bild rutscht.
  useEffect(() => {
    leiste.current?.querySelectorAll<HTMLVideoElement>("video[data-stelle]").forEach((video) => {
      if (Number(video.dataset.stelle) !== stelle) video.pause();
    });
  }, [stelle]);

  function gehe(ziel: number) {
    const streifen = leiste.current;
    if (!streifen) return;
    const neu = Math.max(0, Math.min(medien.length - 1, ziel));
    streifen.scrollTo({ left: neu * streifen.clientWidth, behavior: ruhig() ? "auto" : "smooth" });
  }

  function tasten(ereignis: KeyboardEvent<HTMLElement>) {
    if (!mehrere || (ereignis.target as HTMLElement).tagName === "VIDEO") return;
    if (ereignis.key === "ArrowRight") {
      ereignis.preventDefault();
      gehe(stelle + 1);
    }
    if (ereignis.key === "ArrowLeft") {
      ereignis.preventDefault();
      gehe(stelle - 1);
    }
  }

  return (
    <article className="beitrag__rahmen" onKeyDown={tasten}>
      <header className="beitrag__kopf">
        <p className="label">{details?.datum}</p>
        <button type="button" className="beitrag__knopf" onClick={schliessen} aria-label="Schließen">
          <Pfeil richtung="zu" />
        </button>
      </header>

      {/* Am Handy steht die Kopfzeile fest, nur das hier darunter rollt. Ab 56 rem ordnet das Raster die Teile direkt. */}
      <div className="beitrag__inhalt">
      <div className="beitrag__medien">
        <div
          className="beitrag__leiste"
          ref={leiste}
          onScroll={(e) => setStelle(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        >
          {medien.map((medium, i) => {
            const alt = mehrere ? `${beitrag.text} (Bild ${i + 1} von ${medien.length})` : beitrag.text;
            return (
              // Bilder außerhalb des Ausschnitts sind für Tastatur und Bildschirmleser ausgeblendet.
              <figure className="beitrag__bild" key={`${medium.bild}-${i}`} inert={mehrere && i !== stelle}>
                {medium.art === "video" && medium.video && !kaputt.includes(i) ? (
                  <video
                    src={medium.video}
                    poster={medium.bild}
                    controls
                    playsInline
                    preload="none"
                    data-stelle={i}
                    aria-label={alt}
                    onError={() => setKaputt((liste) => [...liste, i])}
                  />
                ) : (
                  <img src={medium.bild} srcSet={medium.auswahl} sizes="(min-width: 56rem) 45vw, 100vw" alt={alt} width={medium.breite} height={medium.hoehe} decoding="async" />
                )}
              </figure>
            );
          })}
        </div>
        {mehrere ? (
          <>
            <button type="button" className="beitrag__knopf beitrag__blaettern beitrag__blaettern--zurueck" aria-label="Vorheriges Bild" aria-disabled={stelle === 0} onClick={() => gehe(stelle - 1)}>
              <Pfeil richtung="zurueck" />
            </button>
            <button type="button" className="beitrag__knopf beitrag__blaettern beitrag__blaettern--vor" aria-label="Nächstes Bild" aria-disabled={stelle === medien.length - 1} onClick={() => gehe(stelle + 1)}>
              <Pfeil richtung="vor" />
            </button>
          </>
        ) : null}
      </div>

      {mehrere ? (
        <p className="beitrag__stelle label" aria-live="polite">
          Bild {stelle + 1} von {medien.length}
        </p>
      ) : null}

      <div className="beitrag__text">
        {details?.absaetze.map((absatz, i) => (
          <p key={i}>
            {absatz.split("\n").map((zeile, j) => (
              <Fragment key={j}>
                {j ? <br /> : null}
                {zeile}
              </Fragment>
            ))}
          </p>
        ))}
        <p className="beitrag__link">
          <a className="textlink" href={beitrag.link} target="_blank" rel="noopener">
            Beitrag auf Instagram ansehen
          </a>
        </p>
      </div>
      </div>
    </article>
  );
}
