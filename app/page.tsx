import type { Metadata } from "next";
import { Fragment } from "react";
import { buchkulturAusgabe, formate, fragen, instagramProfil, kontaktMail, stand, zahlen } from "@/inhalte";
import { followerAnzahl, neuesteBeitraege } from "@/instagram";
import { auswahl, fotos, portraetGross, titelbilder } from "@/bilder";
import { Kontaktformular, Menue, Zaehler } from "./interaktiv";
import { Instagramstreifen } from "./beitragsfenster";

/* Die neuesten Beiträge als Streifen über die ganze Seitenbreite. Fällt die Quelle aus, bleibt er einfach weg.
   Ein Klick auf eine Kachel öffnet den Beitrag in einem Fenster auf der Seite (app/beitragsfenster.tsx). */
async function Instagramraster() {
  const beitraege = await neuesteBeitraege();
  if (beitraege.length === 0) return null;
  return <Instagramstreifen beitraege={beitraege} />;
}

/*
 * Startseite im Aufbau „Kritische Ausgabe": ein schmaler Satzspiegel, links daneben ein breiter Rand.
 * Was im Rand steht, trägt die Klasse „rand". Im Quelltext folgt es immer auf den Text, zu dem es gehört.
 *
 * Alle Texte sind von Katharina freigegeben und stehen wortgetreu hier (BUILD_BRIEFING.md Kap. 3).
 * Zahlen und Beispielbeiträge kommen aus inhalte.ts.
 */

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "de_DE", siteName: "pagesandicedcoffee", url: "/" },
};

/* „8 %" bleibt mit geschütztem Leerzeichen in einer Zeile. */
const fest = (text: string) => text.replace(/ %/g, " %");

/* Eine Mail-Adresse mit einer unsichtbaren Trennstelle nach dem „@". Auf schmalen Handys bricht sie dort um
   und nicht mitten im Wort. Der Text bleibt derselbe, auch für Bildschirmleser. */
function mitTrennstelle(adresse: string) {
  const at = adresse.indexOf("@");
  if (at < 0) return adresse;
  return (
    <>
      {adresse.slice(0, at + 1)}
      <wbr />
      {adresse.slice(at + 1)}
    </>
  );
}

/* Aus 27 834 wird „27,8k". Abgerundet, damit die Seite nie mehr nennt, als da ist.
   Eine Null nach dem Komma fällt weg: Aus 28 012 wird „28k", nicht „28,0k". Der Zähler zählt dann in ganzen Tausendern. */
const inTausend = (anzahl: number) => {
  if (anzahl < 1000) return String(anzahl);
  const tausend = Math.floor(anzahl / 100) / 10;
  return `${Number.isInteger(tausend) ? tausend : tausend.toFixed(1).replace(".", ",")}k`;
};

/*
 * Die drei Zahlen. Sie eröffnen das dunkle Kapitel direkt nach „Zusammenarbeit", jede sehr groß in einer eigenen Zeile.
 * Die Follower-Zahl kommt jede Stunde frisch von Instagram, die beiden anderen stehen in inhalte.ts.
 * Antwortet Instagram nicht, gilt auch für die Follower der Wert von dort.
 */
async function Kennzahlen() {
  const follower = await followerAnzahl();
  return (
    <aside className="zeile kennzahlen" aria-label="Zahlen">
      <ul className="zahlen">
        {zahlen.map((z) => (
          <li key={z.label}>
            {/* Die Leerzeichen zwischen den Teilen sieht man nicht. Sie halten Zahl, Beschriftung und Zusatz auch als reinen Text
                auseinander, etwa für Suchmaschinen und KI-Assistenten. Sonst stünde dort „Engagement Rateauf die Reichweite". */}
            <Zaehler wert={fest(z.automatisch && follower ? inTausend(follower) : z.zahl)} />{" "}
            {/* Beschriftung und Zusatz gehören zusammen: am Desktop stehen sie rechts neben der Zahl, am Handy darunter. */}
            <span className="zahl__text">
              <span className="label">{z.label}</span>{" "}
              {z.zusatz ? <span className="zusatz">{z.zusatz}</span> : null}
            </span>
          </li>
        ))}
      </ul>
      <p className="stand rand">Stand {stand}</p>
    </aside>
  );
}

/*
 * Strukturierte Daten für Suchmaschinen und KI-Assistenten: wer Katharina ist, wo ihr Kanal liegt
 * und wie man sie für Kooperationen erreicht. Enthält nur Angaben, die auch sichtbar auf der Seite stehen.
 * Die Follower-Zahl steht hier genau, auf der Seite gerundet. Antwortet Instagram nicht, fehlt sie hier.
 */
const adresse = "https://pagesandicedcoffee.de";
const strukturierteDaten = (follower: number | null) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${adresse}/#website`,
      url: `${adresse}/`,
      name: "pagesandicedcoffee",
      inLanguage: "de-DE",
      publisher: { "@id": `${adresse}/#katharina` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${adresse}/#seite`,
      url: `${adresse}/`,
      name: "Katharina Soennecken · Literaturkritik auf Instagram",
      description:
        "Haltung statt Hype. Gegenwartsliteratur auf @pagesandicedcoffee. Kooperationen mit Verlagen, Marken und Agenturen, Mediakit auf Anfrage.",
      inLanguage: "de-DE",
      // Aus „11/2026" wird 2026-11-01T00:00:00Z. Der Erste steht für den Monat. Google verlangt hier Datum und Uhrzeit
      // mit Zeitzone, ein reines Datum meldet der Test als ungültig. Z (UTC) erspart die Umstellung auf Sommerzeit.
      dateModified: `${stand.split("/").reverse().join("-")}-01T00:00:00Z`,
      isPartOf: { "@id": `${adresse}/#website` },
      mainEntity: { "@id": `${adresse}/#katharina` },
    },
    {
      "@type": "Person",
      "@id": `${adresse}/#katharina`,
      name: "Katharina Soennecken",
      alternateName: "pagesandicedcoffee",
      url: `${adresse}/`,
      image: `${adresse}${portraetGross.src}`,
      description: "Literaturkritik auf Instagram. Haltung statt Hype. Gegenwartsliteratur auf @pagesandicedcoffee.",
      knowsAbout: ["Literaturkritik", "Gegenwartsliteratur", "Buchmarkt und Lesekultur"],
      knowsLanguage: "de",
      sameAs: ["https://www.instagram.com/pagesandicedcoffee/"],
      ...(follower
        ? {
            interactionStatistic: {
              "@type": "InteractionCounter",
              interactionType: "https://schema.org/FollowAction",
              userInteractionCount: follower,
              interactionService: { "@type": "WebSite", name: "Instagram", url: "https://www.instagram.com/" },
            },
          }
        : {}),
      // Das Porträt in der Buchkultur als Beleg von außen: Ausgabe 228, Seite 71.
      // Die Überschrift steht so im Inhaltsverzeichnis des Hefts.
      subjectOf: {
        "@type": "Article",
        headline: "Die Welt von Bookstagram",
        name: "Die Welt von Bookstagram",
        pagination: "71",
        url: buchkulturAusgabe,
        about: { "@id": `${adresse}/#katharina` },
        isPartOf: {
          "@type": "PublicationIssue",
          issueNumber: "228",
          url: buchkulturAusgabe,
          isPartOf: { "@type": "Periodical", name: "Buchkultur", url: "https://www.buchkultur.net/" },
        },
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "Kooperationen",
        email: kontaktMail,
        url: `${adresse}/#kontakt`,
        availableLanguage: "de",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${adresse}/#fragen`,
      inLanguage: "de-DE",
      isPartOf: { "@id": `${adresse}/#seite` },
      mainEntity: fragen.map((eintrag) => ({
        "@type": "Question",
        name: eintrag.frage,
        acceptedAnswer: { "@type": "Answer", text: eintrag.antwort },
      })),
    },
  ],
});

/* Holt die Follower-Zahl aus demselben stündlichen Abruf wie die Zahlen auf der Seite. */
async function StrukturierteDaten() {
  const follower = await followerAnzahl();
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(strukturierteDaten(follower)).replace(/</g, "\\u003c") }}
    />
  );
}

/*
 * Die drei Einblicke als Bildreihe. Jedes Bild nimmt ein Drittel der Breite ein. Das erste steht links
 * der senkrechten Linie, die beiden anderen rechts davon. Die Dateien und ihre Breiten stehen in bilder/index.ts.
 */
const einblicke = [
  { name: "schatten", foto: fotos.schatten, alt: "Schatten einer lesenden Person an der Wand" },
  { name: "tee", foto: fotos.tee, alt: "Aufgeschlagenes Buch mit Tee und Wollsocken" },
  { name: "lampenlicht", foto: fotos.lampenlicht, alt: "Buch und Tasse auf einer Decke im Lampenlicht" },
];

export default function Startseite() {
  return (
    <>
      <StrukturierteDaten />
      {/* Nur mit der Tastatur sichtbar: Der erste Tabulator-Druck bietet an, das Menü zu überspringen. */}
      <a className="sprung" href="#top">Zum Inhalt springen</a>
      <header className="kopf">
        <div className="kopf__innen">
          {/* Das Siegel ist Schmuck: Der Name steht direkt daneben als Text. */}
          <a className="wortmarke" href="#top">
            {/* Der Browser wählt nach der Größe im Kopf (28, 44 oder 55 px). Die kleine Datei reicht fast überall, die große lädt nur ein sehr dichter Bildschirm. */}
            <img className="siegel" src={fotos.siegel.standard.src} srcSet={auswahl(fotos.siegel)} sizes="(max-width: 30rem) 28px, (min-width: 100rem) 55px, 44px" width={44} height={44} alt="" />
            pagesandicedcoffee
          </a>
          <nav className="navi" aria-label="Hauptnavigation">
            <a href="#ueber">Über mich</a>
            <a href="#formate">Formate</a>
            <a href="#zusammenarbeit">Zusammenarbeit</a>
            <a href="#kontakt">Kontakt</a>
          </nav>
          <a className="btn btn--gelb" href="#kontakt" data-anfrage="mediakit">Mediakit anfragen</a>
          <Menue />
        </div>
      </header>

      <main id="top">
        {/* 1 · Aussage. Im Rand steht ein Foto, so groß wie das Porträt in „Über mich". */}
        <section className="blatt" aria-labelledby="claim">
          <div className="seite aufmacher">
            {/* Die Rubrikzeile nennt Name und Tätigkeit. Am Handy steht sie ganz oben, am Desktop unter dem Foto. */}
            <p className="ressort">Katharina Soennecken, Literaturkritik auf Instagram</p>
            <div className="gestrichen">
              {/* „Gestrichen:" hört nur, wer die Seite vorgelesen bekommt oder als reinen Text liest. Ohne den Hinweis
                  klängen die drei Zeilen wie eine Selbstbeschreibung. Er steht im ersten Absatz, damit die Zeitfolge
                  der Animation (nth-child) gleich bleibt. */}
              <p><span className="sr">Gestrichen: </span><s>Sterne-Logik.</s></p>
              <p><s>Farbschnitt-Fetisch.</s></p>
              <p><s>Meinung auf halber Lautstärke.</s></p>
            </div>
            {/* Jede Zeile der Überschrift bekommt ihren eigenen Strich mit dem Textmarker. */}
            <h1 id="claim">
              <span className="marker">Haltung</span>{" "}
              <span className="umbruch"><span className="marker">statt Hype.</span></span>
            </h1>
            <p className="unterzeile">
              Weil Literatur mehr kann, <span className="zusammen">wenn wir sie lassen.</span>
            </p>
            <p className="aktionen">
              <a className="btn btn--haupt" href="#kontakt" data-anfrage="mediakit">Mediakit anfragen</a>
              <a className="textlink" href={instagramProfil} target="_blank" rel="noopener">Zu Instagram</a>
            </p>
            {/* Für alle, die nicht aus Instagram kommen: wofür man hier richtig ist. Der Satz stammt aus der Beschreibung der Seite. */}
            <p className="aufmacher__partner">Kooperationen mit Verlagen, Marken und Agenturen.</p>
            <figure className="aufmacher__bild">
              <img
                src={fotos.sonnenblumen.standard.src}
                srcSet={auswahl(fotos.sonnenblumen)}
                sizes="(min-width: 56rem) 34vw, 100vw"
                width={fotos.sonnenblumen.standard.width}
                height={fotos.sonnenblumen.standard.height}
                alt="Aufgeschlagenes Buch mit Sonnenblumen"
                decoding="async"
                // Das Foto ist das größte Element im ersten Bildschirm. Der Browser holt es deshalb vor allen anderen Bildern.
                fetchPriority="high"
              />
            </figure>
          </div>
        </section>

        {/* 3 · Über mich */}
        <section id="ueber" className="blatt" aria-labelledby="ueber-titel">
          <div className="seite">
            <div className="zeile">
              <h2 id="ueber-titel">Ich liebe Bücher, die etwas mit mir machen.</h2>
              <p className="marke rand">Über mich</p>
            </div>
            <div className="zeile zeile--bild">
              <div className="fliess fliess--initial">
                <p>
                  Seit 2023 erzähle ich auf @pagesandicedcoffee davon, vor allem von Gegenwartsliteratur. Dabei bin ich ehrlich,
                  auch wenn mir ein Buch mal nicht gefällt. Und ich freue mich über jede Diskussion, die daraus entsteht.
                </p>
                <p>
                  Lange war ich Teil einer Buchwelt, die stark von Trends und Ästhetik geprägt war. Ich habe vieles davon
                  mitgemacht. Dann kam zum ersten Mal ein Buch, von dem ich mich wirklich gesehen fühlte und das lange in mir
                  arbeitete. Seitdem weiß ich, wie viel mehr ein Buch sein kann.
                </p>
                <p>Heute lese ich anders. Aufmerksamer, ruhiger, kritischer.</p>
              </div>
              <figure className="tafel rand">
                <img
                  src={fotos.portraet.standard.src}
                  srcSet={auswahl(fotos.portraet)}
                  sizes="(min-width: 56rem) 34vw, 100vw"
                  width={fotos.portraet.standard.width}
                  height={fotos.portraet.standard.height}
                  alt="Katharina im Lesesessel vor ihrem Bücherregal, mit Buch und Brille"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          </div>
        </section>

        {/* 4 · Was es bei mir gibt */}
        <section id="formate" className="blatt" aria-labelledby="formate-titel">
          <div className="seite">
            <div className="zeile">
              <h2 id="formate-titel">Formate mit Namen. Damit man weiß, worauf man sich verlassen kann.</h2>
              <p className="marke rand">Was es bei mir gibt</p>
            </div>
            <ul className="register">
              {formate.map((f) => {
                // Das Titelbild kommt aus bilder/index.ts. Ein Name, der dort fehlt, zeigt kein Bild statt eines leeren Rahmens.
                const titel = f.bild ? titelbilder[f.bild] : undefined;
                return (
                <li key={f.name}>
                  <a className={titel ? "eintrag eintrag--bild" : "eintrag"} href={f.link} target="_blank" rel="noopener">
                    <h3>{f.name}</h3>
                    <p className="eintrag__hook">{f.hook}</p>
                    <p className="eintrag__satz">{f.satz}</p>
                    {/* Das Titelbild ist Schmuck: Die erste Zeile des Beitrags steht schon als Text daneben. */}
                    {titel ? <img className="eintrag__bild" src={titel.src} width={titel.width} height={titel.height} alt="" loading="lazy" decoding="async" /> : null}
                    <p className="eintrag__zahlen rand">
                      {/* Das Leerzeichen vor dem zweiten Teil sieht man nicht. Es trennt die beiden Zahlen auch als reinen Text. */}
                      {f.zahlen.split(" · ").map((teil, i) => (
                        <Fragment key={teil}>
                          {i > 0 ? " " : null}
                          <span>{teil}</span>
                        </Fragment>
                      ))}
                    </p>
                    <span className="eintrag__link">Beitrag auf Instagram ansehen</span>
                  </a>
                </li>
                );
              })}
            </ul>
            <Instagramraster />
            <p className="formate__alle">
              <a className="textlink" href={instagramProfil} target="_blank" rel="noopener">
                Alle Beiträge auf Instagram ansehen
              </a>
            </p>
          </div>
        </section>

        {/* 5 · Gelbes Band */}
        <section className="blatt band" aria-labelledby="band-titel">
          <div className="seite">
            <div className="zeile">
              <div>
                <h2 id="band-titel" className="band__zitat">„Was ich empfehle, finde ich wirklich gut.“</h2>
                <p className="band__unter">Ob ein Buch, ein Kalender oder die nächste Tasse.</p>
              </div>
              <p className="band__text rand">
                Meine Urteile sind ehrlich, auch in bezahlten Kooperationen. Genau deshalb sind die Leute bei mir.
              </p>
            </div>
          </div>
        </section>

        {/* 6 · Zusammenarbeit */}
        <section id="zusammenarbeit" className="blatt" aria-labelledby="zusammenarbeit-titel">
          <div className="seite">
            <div className="zeile">
              <div>
                <h2 id="zusammenarbeit-titel">Content, der ruhig aussieht und ehrlich klingt.</h2>
                <ul className="kreis">
                  <li>Verlage</li>
                  <li>Marken</li>
                  <li>Agenturen</li>
                  <li>Buchhandlungen</li>
                  <li>Veranstalter*innen</li>
                </ul>
              </div>
              <p className="marke rand">Zusammenarbeit</p>
            </div>
            {/* Drei Zeilen mit Linien: Titel und Satz im Satzspiegel, die Formate im Rand. */}
            <ol className="leistungen">
              <li className="leistung">
                <div className="leistung__inhalt">
                  <h3>Auf meinem Kanal</h3>
                  <p className="leistung__text">Dein Buch oder Produkt bei @pagesandicedcoffee.</p>
                </div>
                <ul className="leistung__formate rand">
                  <li>Karussell</li>
                  <li>Reel</li>
                  <li>Story</li>
                  <li>Rezension</li>
                </ul>
              </li>
              <li className="leistung">
                <div className="leistung__inhalt">
                  <h3>Für deinen Kanal</h3>
                  <p className="leistung__text">
                    UGC für deine Werbung, gedreht in meinem echten Alltag. Der Content erscheint nur bei dir. Beispiele
                    schicke ich dir mit dem Mediakit.
                  </p>
                </div>
                <ul className="leistung__formate rand">
                  <li>Video</li>
                  <li>Foto</li>
                </ul>
              </li>
              <li className="leistung">
                <div className="leistung__inhalt">
                  <h3>Vor Ort</h3>
                  <p className="leistung__text">Lesungen, Messen und Gespräche, begleitet oder moderiert.</p>
                </div>
                <ul className="leistung__formate rand">
                  <li>Lesung</li>
                  <li>Messe</li>
                  <li>Moderation</li>
                </ul>
              </li>
            </ol>
          </div>
        </section>

        {/* 7 · Das dunkle Kapitel: Zahlen, Button, Stimmen, Einblicke und Medienecho auf der Textfarbe des CD.
            Zahlen und Button folgen wie bisher direkt auf die drei Leistungen, stehen aber schon im dunklen Kapitel. */}
        <section className="blatt dunkel" aria-labelledby="stimmen-titel">
          <div className="seite">
            <h2 id="stimmen-titel" className="sr">Zahlen, Stimmen und Einblicke</h2>

            <Kennzahlen />
            <div className="anfrage">
              <a className="btn btn--haupt" href="#kontakt" data-anfrage="mediakit">Mediakit anfragen</a>
              <p>Preise und Pakete schicke ich dir mit dem Mediakit.</p>
            </div>

            {/* Dann die zwei Stimmen: das Zitat im Satzspiegel, die Herkunft im Rand. */}
            <figure className="zeile stimme">
              <blockquote>
                <p>
                  „Dein Beitrag hat mich gerade so berührt, dass ich dir direkt gefolgt bin, denn genau so einen Account
                  habe ich immer gesucht. Ohne das Gefühl haben zu müssen, zu kaufen oder den Hype mitmachen zu müssen.“
                </p>
              </blockquote>
              <figcaption className="label rand">Stimme aus der Community</figcaption>
            </figure>
            <figure className="zeile stimme">
              <blockquote>
                <p>
                  „Jetzt habe ich jedes Mal, wenn ich einen neuen Post von dir sehe, so ein Gefühl von Mehrwert, weil sich
                  das, was du schreibst und postest, dann doch stark von dem anderen Content in der Buch Bubble
                  unterscheidet.“
                </p>
              </blockquote>
              <figcaption className="label rand">Stimme aus der Community</figcaption>
            </figure>

            {/* Dann die Einblicke als eine Bildreihe von Rand zu Rand. Die senkrechte Linie läuft durch ihre erste Fuge. */}
            <ul className="einblicke">
              {einblicke.map(({ name, foto, alt }, i) => (
                <li key={name}>
                  <img
                    src={foto.standard.src}
                    srcSet={auswahl(foto)}
                    sizes={i === 0 ? "(min-width: 56rem) 34vw, 100vw" : "(min-width: 56rem) 34vw, 50vw"}
                    width={foto.standard.width}
                    height={foto.standard.height}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              ))}
            </ul>

            {/* Zuletzt das Medienecho: Heftfoto im Rand, das Zitat daneben auf halber Höhe. */}
            <div className="zeile zeile--bild echo">
              <div className="echo__text">
                <blockquote className="echo__zitat">
                  <p>
                    „Während vieles auf Social Media um Cover und Farbschnitte kreist, geht es bei ihr um das, was ein Buch
                    mit uns macht.“
                  </p>
                </blockquote>
                <p className="label echo__rubrik">Medienecho</p>
                <p className="echo__quelle">
                  {/* Das Komma kommt aus dem CSS. Das Leerzeichen trennt Name und Zeile auch als reinen Text. */}
                  <strong><a href={buchkulturAusgabe} target="_blank" rel="noopener">Buchkultur</a></strong>{" "}
                  <span>Porträt im Heft und auf Instagram</span>
                </p>
                {/* Ausgabe, Seite und Titel stehen auch in den strukturierten Daten oben (subjectOf). Ändert sich etwas, beide Stellen anpassen. */}
                <p className="echo__ausgabe">Ausgabe 228, Seite 71: Die Welt von Bookstagram</p>
              </div>
              <figure className="tafel rand">
                <img
                  src={fotos.buchkultur.standard.src}
                  srcSet={auswahl(fotos.buchkultur)}
                  sizes="(min-width: 56rem) 34vw, 100vw"
                  width={fotos.buchkultur.standard.width}
                  height={fotos.buchkultur.standard.height}
                  alt="Aufgeschlagenes Buchkultur-Heft mit Katharinas Porträt"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          </div>
        </section>

        {/* Fragen und Antworten. Die Texte kommen aus inhalte.ts. Die Frage steht im Rand, die Antwort im Satzspiegel. */}
        <section id="fragen" className="blatt" aria-labelledby="fragen-titel">
          <div className="seite">
            <div className="zeile">
              <h2 id="fragen-titel">Kurz gefragt.</h2>
              <p className="marke rand">Fragen</p>
            </div>
            <dl className="fragen">
              {fragen.map((eintrag) => (
                <div className="frage" key={eintrag.frage}>
                  <dt className="rand">{eintrag.frage}</dt>
                  <dd>{eintrag.antwort}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 8 · Kontakt. Der Schluss der Seite steht auf Salbei, zusammen mit der Fußzeile. */}
        <section id="kontakt" className="blatt salbei" aria-labelledby="kontakt-titel">
          <div className="seite">
            <div className="zeile">
              <div>
                <h2 id="kontakt-titel">Schreib mir.</h2>
                <p className="kontakt__zusage">Das Mediakit schicke ich dir per Mail, meist innerhalb von zwei Werktagen.</p>
              </div>
              <p className="marke rand">Kontakt</p>
            </div>
            <div className="zeile zeile--bild kontakt">
              <Kontaktformular />
              <div className="kontakt__wege rand">
                <p><a href={`mailto:${kontaktMail}`}>{mitTrennstelle(kontaktMail)}</a></p>
                <p><a href={instagramProfil} target="_blank" rel="noopener">@pagesandicedcoffee</a></p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Nur auf der Startseite steht die Fußzeile auf Salbei. Impressum und Datenschutz behalten die Fußzeile auf Papier. */}
      <footer className="fuss salbei">
        <div className="fuss__innen">
          <p className="fuss__gruppe"><span>Katharina Soennecken</span><span>@pagesandicedcoffee</span></p>
          <p className="fuss__gruppe"><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></p>
        </div>
      </footer>
    </>
  );
}
