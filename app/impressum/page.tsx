import type { Metadata } from "next";
import impressum from "@/recht/impressum.json";
import { Rechtsseite } from "../rahmen";

/* Der Text ist aus der bisherigen Seite übernommen und liegt in recht/impressum.json. Drei Änderungen (28.11.2026):
   Komma statt Gedankenstrich zwischen „pagesandicedcoffee" und dem Namen, weil die Seite keine Gedankenstriche verwendet,
   der Name klein geschrieben wie die Wortmarke, und die Domain-Adresse statt des privaten Postfachs,
   wie im Kontakt und in der Datenschutzerklärung. */
export const metadata: Metadata = {
  title: "Impressum",
  // Eigene Beschreibung für Suchergebnisse, damit hier nicht der Text der Startseite steht.
  description: "Impressum von pagesandicedcoffee: Anbieterin, Anschrift und Kontakt.",
  alternates: { canonical: "/impressum" },
};

export default function Impressum() {
  return <Rechtsseite titel={impressum.titel} abschnitte={impressum.abschnitte} />;
}
