"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { kontaktMail } from "@/inhalte";

/* Die Auswahl im Formular. Die Reihenfolge ist fest, der erste Eintrag ist die Standardauswahl.
   Dieselbe Liste steht in app/api/kontakt/route.ts. Ändert sich ein Eintrag, dort genauso ändern, sonst landet er unter „Etwas anderes". */
const ANLIEGEN = [
  "Mediakit anfragen",
  "Beitrag bei @pagesandicedcoffee",
  "UGC für unseren Kanal",
  "Lesung, Messe, Moderation",
  "Presse und Interview",
  "Etwas anderes",
];

/* Freigegebene Texte aus dem Briefing, Kap. 4. */
const LEER = "Das brauche ich noch von dir.";
const MAIL_FALSCH = "Diese E-Mail-Adresse stimmt noch nicht.";
const MAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LINKS = [
  ["#ueber", "Über mich"],
  ["#formate", "Formate"],
  ["#zusammenarbeit", "Zusammenarbeit"],
  ["#kontakt", "Kontakt"],
] as const;

/** Mobiles Menü. Öffnet und schließt ohne JavaScript, mit JavaScript schließt es sich nach der Auswahl. */
export function Menue() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const beiTaste = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) ref.current.open = false;
    };
    document.addEventListener("keydown", beiTaste);
    return () => document.removeEventListener("keydown", beiTaste);
  }, []);

  return (
    <details className="menue" ref={ref}>
      <summary aria-label="Menü">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M4 8.5h16M4 15.5h16" />
        </svg>
      </summary>
      <div className="menue__liste" onClick={() => { if (ref.current) ref.current.open = false; }}>
        {LINKS.map(([ziel, name]) => (
          <a key={ziel} href={ziel}>{name}</a>
        ))}
      </div>
    </details>
  );
}

/* So lange zählt eine Zahl hoch, in Millisekunden. */
const ZAEHLDAUER = 1600;

/**
 * Eine Zahl, die von null hochzählt, sobald sie ins Bild kommt. Versteht Werte wie „27,8k", „8 %" oder „97 %".
 * Ohne JavaScript und bei reduzierter Bewegung steht der Endwert da. Auch davor und danach steht immer
 * der Endwert im Text, damit Druck und Aufnahmen nie eine halbe Zahl zeigen.
 */
export function Zaehler({ wert }: { wert: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const feld = ref.current;
    const teile = wert.match(/^(\d+(?:,\d+)?)(.*)$/);
    if (!feld || !teile) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const ziel = Number(teile[1].replace(",", "."));
    const stellen = teile[1].split(",")[1]?.length ?? 0;
    const zeigen = (zahl: number) => {
      feld.textContent = zahl.toFixed(stellen).replace(".", ",") + teile[2];
    };
    let bild = 0;

    // Die Zahl startet, sobald sie am unteren Bildrand auftaucht. So sieht man den Sprung auf null kaum.
    const beobachter = new IntersectionObserver(
      (eintraege) => {
        if (!eintraege[0].isIntersecting) return;
        beobachter.disconnect();
        const start = performance.now();
        const schritt = (jetzt: number) => {
          const anteil = Math.min(1, (jetzt - start) / ZAEHLDAUER);
          zeigen(ziel * (1 - Math.pow(1 - anteil, 3)));
          if (anteil < 1) bild = requestAnimationFrame(schritt);
          else feld.textContent = wert;
        };
        zeigen(0);
        bild = requestAnimationFrame(schritt);
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    beobachter.observe(feld);

    return () => {
      beobachter.disconnect();
      cancelAnimationFrame(bild);
      feld.textContent = wert;
    };
  }, [wert]);

  return <span className="zahl" ref={ref}>{wert}</span>;
}

type FeldName = "name" | "email" | "nachricht";

function Feld({ name, label, fehler, breit, children }: { name: string; label: string; fehler?: string; breit?: boolean; children: ReactNode }) {
  return (
    <div className={breit ? "feld feld--breit" : "feld"}>
      <label className="label" htmlFor={`feld-${name}`}>{label}</label>
      {children}
      {fehler ? <p className="feld__fehler" id={`fehler-${name}`}>{fehler}</p> : null}
    </div>
  );
}

/** Kontaktformular. Ohne JavaScript schickt der Browser es direkt ab, mit JavaScript prüft es am Feld. */
export function Kontaktformular() {
  const form = useRef<HTMLFormElement>(null);
  const [mitJs, setMitJs] = useState(false);
  const start = useRef(0);
  const [fehler, setFehler] = useState<Partial<Record<FeldName, string>>>({});
  const [status, setStatus] = useState<"bereit" | "sendet" | "gesendet" | "panne">("bereit");

  useEffect(() => {
    setMitJs(true);
    start.current = performance.now();
    // Jeder „Mediakit anfragen"-Button wählt im Formular wieder „Mediakit anfragen" vor.
    const vorwahl = (e: MouseEvent) => {
      const ziel = e.target instanceof Element ? e.target.closest('a[data-anfrage="mediakit"]') : null;
      const auswahl = form.current?.elements.namedItem("anliegen");
      if (ziel && auswahl instanceof HTMLSelectElement) auswahl.value = ANLIEGEN[0];
    };
    document.addEventListener("click", vorwahl);
    return () => document.removeEventListener("click", vorwahl);
  }, []);

  async function senden(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formular = e.currentTarget;
    const daten = new FormData(formular);
    const wert = (feld: string) => String(daten.get(feld) ?? "").trim();

    const neu: Partial<Record<FeldName, string>> = {};
    if (!wert("name")) neu.name = LEER;
    if (!wert("email")) neu.email = LEER;
    else if (!MAIL_MUSTER.test(wert("email"))) neu.email = MAIL_FALSCH;
    if (!wert("nachricht")) neu.nachricht = LEER;
    setFehler(neu);

    const erstes = (Object.keys(neu) as FeldName[])[0];
    if (erstes) {
      const feld = formular.elements.namedItem(erstes);
      if (feld instanceof HTMLElement) feld.focus();
      return;
    }

    // Spamschutz: wie lange das Formular offen war. Der Browser misst die Dauer selbst, seine Uhrzeit spielt keine Rolle.
    daten.set("dauer", String(Math.round(performance.now() - start.current)));

    setStatus("sendet");
    try {
      const antwort = await fetch("/api/kontakt", { method: "POST", body: daten, headers: { Accept: "application/json" } });
      setStatus(antwort.ok ? "gesendet" : "panne");
    } catch {
      setStatus("panne");
    }
  }

  if (status === "gesendet") {
    return <p className="danke" role="status">Danke dir. Deine Nachricht ist angekommen.</p>;
  }

  const pruefen = (feld: FeldName) => ({
    "aria-invalid": fehler[feld] ? true : undefined,
    "aria-describedby": fehler[feld] ? `fehler-${feld}` : undefined,
  });

  return (
    <form ref={form} className="formular" action="/api/kontakt" method="post" noValidate={mitJs} onSubmit={senden}>
      <Feld name="name" label="Name" fehler={fehler.name}>
        <input id="feld-name" name="name" type="text" autoComplete="name" required maxLength={120} {...pruefen("name")} />
      </Feld>
      <Feld name="email" label="E-Mail" fehler={fehler.email}>
        <input id="feld-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200} {...pruefen("email")} />
      </Feld>
      <Feld name="firma" label="Verlag, Firma oder Agentur">
        <input id="feld-firma" name="firma" type="text" autoComplete="organization" maxLength={160} />
      </Feld>
      <Feld name="anliegen" label="Worum geht es?">
        <select id="feld-anliegen" name="anliegen" required defaultValue={ANLIEGEN[0]}>
          {ANLIEGEN.map((eintrag) => (
            <option key={eintrag}>{eintrag}</option>
          ))}
        </select>
      </Feld>
      <Feld name="nachricht" label="Nachricht" fehler={fehler.nachricht} breit>
        <textarea id="feld-nachricht" name="nachricht" rows={5} required maxLength={5000} {...pruefen("nachricht")} />
      </Feld>

      {/* Spamschutz: Dieses Feld sehen Menschen nicht. Wer es ausfüllt, ist ein Bot. */}
      <div className="falle" aria-hidden="true">
        {/* Der Feldname „website" lockt einfache Spam-Programme. Die Beschriftung sagt Agenten, die Formulare für andere ausfüllen,
            dass hier nichts hingehört. Sonst trügen sie die Website der Firma ein, und die Anfrage ginge still verloren. */}
        <label htmlFor="feld-website">Dieses Feld bitte leer lassen</label>
        <input id="feld-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="formular__senden">
        <button className="btn btn--haupt" type="submit" disabled={status === "sendet"}>Nachricht senden</button>
      </p>
      {status === "panne" ? (
        <p className="formular__meldung" role="alert">
          Deine Nachricht ist nicht angekommen. Schreib mir bitte direkt an <a href={`mailto:${kontaktMail}`}>{kontaktMail}</a>.
        </p>
      ) : null}
      <p className="formular__hinweis">
        Was mit deinen Daten passiert, steht in der <a href="/datenschutz">Datenschutzerklärung</a>.
      </p>
    </form>
  );
}
