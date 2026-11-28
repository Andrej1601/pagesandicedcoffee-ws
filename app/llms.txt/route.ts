import { buchkulturAusgabe, formate, fragen, instagramProfil, kontaktMail, stand, zahlen } from "@/inhalte";
import { followerAnzahl } from "@/instagram";

/*
 * /llms.txt: die Startseite in Kurzform für KI-Assistenten und Agenten, im Format von llmstxt.org.
 * Alles kommt aus inhalte.ts, damit die Datei nie von der Seite abweicht. Neue Texte stehen hier keine.
 * Überschrift und Zusammenfassung sind Seitentitel und Beschreibung aus app/layout.tsx, wortgleich.
 * Ändern sie sich dort, hier mitziehen.
 * Die Follower-Zahl kommt aus demselben stündlichen Abruf wie auf der Seite, genau statt gerundet,
 * wie in den strukturierten Daten. Antwortet Instagram nicht, gilt der Wert aus inhalte.ts.
 */
const adresse = "https://pagesandicedcoffee.de";

export async function GET() {
  const follower = await followerAnzahl();

  const zeilen = [
    "# Katharina Soennecken · pagesandicedcoffee · Literaturkritik auf Instagram",
    "",
    "> Haltung statt Hype. Gegenwartsliteratur auf @pagesandicedcoffee. Kooperationen mit Verlagen, Marken und Agenturen, Mediakit auf Anfrage.",
    "",
    // Die Fragen und Antworten wie auf der Seite. Das Format erlaubt vor den Abschnitten keine Überschriften, deshalb fett.
    ...fragen.flatMap((eintrag) => [`**${eintrag.frage}** ${eintrag.antwort}`, ""]),
    ...zahlen.map((z) => {
      const wert = z.automatisch && follower ? follower.toLocaleString("de-DE") : z.zahl;
      return `- ${wert} ${z.label}${z.zusatz ? `, ${z.zusatz}` : ""}`;
    }),
    "",
    `Stand ${stand}`,
    "",
    "## Formate",
    "",
    ...formate.map((f) => `- [${f.name}](${f.link}): ${f.satz} ${f.zahlen}`),
    "",
    "## Medienecho",
    "",
    `- [Buchkultur](${buchkulturAusgabe}): Porträt im Heft und auf Instagram`,
    "",
    "## Kontakt",
    "",
    `- [Mediakit anfragen](${adresse}/#kontakt)`,
    `- [${kontaktMail}](mailto:${kontaktMail})`,
    `- [@pagesandicedcoffee](${instagramProfil})`,
    "",
    // „Optional" ist im Format von llmstxt.org ein fester Name: Was hier steht, dürfen Assistenten weglassen.
    "## Optional",
    "",
    `- [Impressum](${adresse}/impressum)`,
    `- [Datenschutz](${adresse}/datenschutz)`,
    "",
  ];

  return new Response(zeilen.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
