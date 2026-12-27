/*
 * ============================================================
 *  INHALTE ZUM SELBST ÄNDERN
 * ============================================================
 *  Katharina, das hier ist die einzige Datei, die du für Zahlen
 *  und Beispielbeiträge anfassen musst.
 *
 *  So geht es:
 *  1. Ändere nur den Text zwischen den Anführungszeichen "…".
 *  2. Lass Kommas, Klammern und die Wörter vor dem Doppelpunkt stehen.
 *  3. Speichern, hochladen, fertig. Die Seite baut sich neu.
 *
 *  Alle anderen Texte der Seite sind fest und stehen in app/page.tsx.
 * ============================================================
 */

/** Steht klein und kursiv bei den Zahlen. Format: Monat/Jahr. Gilt für die Zahlen, die du von Hand pflegst. */
export const stand = "12/2026";

/**
 * Die drei großen Zahlen direkt nach den drei Leistungen. Sie eröffnen den dunklen Teil der Seite, darunter steht der Button.
 * zahl        = die große Zahl
 * label       = die Beschriftung (erscheint so, wie sie hier steht)
 * zusatz      = kleine Zeile darunter, darf leer bleiben: ""
 * automatisch = true: Die Seite holt diese Zahl jede Stunde selbst von Instagram.
 *               Was bei „zahl" steht, erscheint dann nur, wenn Instagram gerade nicht antwortet.
 *               Das geht nur für die Follower. Engagement Rate und Anteil der Frauen gibt Instagram
 *               nicht heraus, die trägst du weiter hier ein.
 *               Die Frauenquote gilt für alle Follower, deren Geschlecht Instagram kennt.
 */
export const zahlen = [
  { zahl: "28,3k", label: "Follower", zusatz: "", automatisch: true },
  { zahl: "8 %", label: "Engagement Rate", zusatz: "auf die Reichweite", automatisch: false },
  { zahl: "95 %", label: "Frauen", zusatz: "die meisten zwischen 25 und 44", automatisch: false },
];

/**
 * Die vier Beispielbeiträge im Abschnitt „Was es bei mir gibt".
 * name   = Rubrik in Großbuchstaben
 * satz   = der eine Satz unter dem Namen
 * hook   = erste Zeile des Beitrags. Steht kursiv unter dem Namen der Rubrik.
 * zahlen = die beiden Zahlen. Der Punkt · trennt sie. Am Desktop stehen sie links im Rand untereinander.
 * link   = Adresse des Beitrags auf Instagram
 * bild   = freiwillig: Dateiname eines Titelbilds im Ordner bilder, zum Beispiel "klartext.webp".
 *          Das Bild muss zusätzlich in bilder/index.ts eingetragen sein, dort steht wie.
 *          Es erscheint klein rechts am Eintrag. Ohne Bild leer lassen: ""
 */
export const formate = [
  {
    name: "KLARTEXT",
    satz: "Buchmarkt und Lesekultur: meine größten Diskussionsthemen.",
    hook: "Wir haben so lange dafür gekämpft, niemandem zu gehören …",
    zahlen: "41.087 erreicht · 177 Shares",
    link: "https://www.instagram.com/p/DdLetuDiMt1/",
    bild: "klartext.jpg",
  },
  {
    name: "HYPE CHECK",
    satz: "Gehypte Bücher, ehrlich geprüft.",
    hook: "Ein gefeierter Bestseller, den ich nicht empfehlen kann.",
    zahlen: "29.220 erreicht · 151 Shares",
    link: "https://www.instagram.com/reel/Dc_njNHIVPs/",
    bild: "hype-check.jpg",
  },
  {
    name: "UNGEHYPED",
    satz: "Bücher ohne Verlag, über die sonst kaum jemand spricht.",
    hook: "Es gibt Bücher, über die redet niemand.",
    zahlen: "20.559 erreicht · 215 neue Follower",
    link: "https://www.instagram.com/p/DbWCwzKjE6R/",
    bild: "ungehyped.jpg",
  },
  {
    name: "WAS BLEIBT",
    satz: "Meine Rezensionen, gemessen an dem, was nach der letzten Seite bleibt.",
    hook: "Er störte beim Atmen. Also weg mit ihm.",
    zahlen: "18.225 erreicht · 336 Saves",
    link: "https://www.instagram.com/p/Da0ly6Osvsh/",
    bild: "was-bleibt.jpg",
  },
];

/**
 * Die Fragen und Antworten über dem Kontaktformular.
 * Sie stehen sichtbar auf der Seite und helfen Suchmaschinen und KI-Assistenten, dich richtig zu beschreiben.
 * frage   = die Frage, so wie ein Partner sie stellen würde
 * antwort = deine Antwort, kurz und in deinen Worten
 * Du kannst Einträge ändern, löschen oder einen neuen Block { frage: "…", antwort: "…" }, anhängen.
 */
export const fragen = [
  {
    frage: "Wer steckt hinter pagesandicedcoffee?",
    antwort:
      "Katharina Soennecken. Ich bin Literaturkritikerin für alle, denen Bookstagram zu schnell und das Feuilleton zu weit weg ist. Seit 2023 berichte ich auf Instagram über Bücher und unsere Lesekultur. Mein Kanal heißt @pagesandicedcoffee.",
  },
  {
    frage: "Mit wem arbeitest du zusammen?",
    antwort: "Mit Verlagen, Marken, Agenturen, Buchhandlungen und Veranstalter*innen.",
  },
  {
    frage: "Was kann man bei dir buchen?",
    antwort: "Beiträge auf meinem Kanal, UGC für deinen Kanal und Lesungen, Messen oder Moderationen vor Ort.",
  },
  {
    frage: "Worüber schreibst du?",
    antwort: "Vor allem über Gegenwartsliteratur. Dazu über unsere Lesekultur, aktuelle Themen der Buchwelt und meine aktuellen Bücher.",
  },
  {
    frage: "Bleibst du in Kooperationen ehrlich?",
    antwort: "Ja. Meine Urteile sind ehrlich, auch in bezahlten Kooperationen.",
  },
  {
    frage: "Wo finde ich Preise?",
    antwort: "Im Mediakit. Das schicke ich dir auf Anfrage.",
  },
  {
    frage: "Wie erreiche ich dich für eine Kooperation?",
    antwort:
      "Über das Formular auf dieser Seite oder per Mail an katharina@pagesandicedcoffee.de.",
  },
];

/**
 * Das Raster mit deinen neuesten Instagram-Beiträgen unter den vier Formaten.
 * anzahl       = wie viele Beiträge erscheinen (höchstens 6)
 * ausgeblendet = Beiträge, die nicht erscheinen sollen, zum Beispiel ein Gewinnspiel.
 *                Trag einfach die Adresse des Beitrags ein:
 *                ausgeblendet: ["https://www.instagram.com/p/ABC123/", "https://www.instagram.com/reel/XYZ789/"]
 * feedId       = Kennung deines Feeds beim Dienst Behold. Nur ändern, wenn du dort einen neuen Feed anlegst.
 *                Leer lassen ("") schaltet das Raster ab.
 */
export const instagramFeed = {
  feedId: "xhcBFnFcstZbv0zE5hlH",
  anzahl: 6,
  ausgeblendet: [] as string[],
};

/**
 * Die Seite der Buchkultur zur Ausgabe 228. Dort steht dein Porträt im Inhaltsverzeichnis (Seite 71).
 * Das Wort „Buchkultur" unter dem Zitat führt dorthin. Zieht die Seite um, hier die neue Adresse eintragen.
 */
export const buchkulturAusgabe = "https://www.buchkultur.net/iwb_buk_issues/ausgabe-228/";

/** Feste Adressen. Nur ändern, wenn sich Profil oder Postfach ändern. */
export const instagramProfil = "https://www.instagram.com/pagesandicedcoffee/";
export const kontaktMail = "katharina@pagesandicedcoffee.de";
