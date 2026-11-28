import type { Metadata } from "next";
import datenschutz from "@/recht/datenschutz.json";
import { Rechtsseite } from "../rahmen";

/* Entwurf, abgeleitet aus den tatsächlichen Datenflüssen. Stellen mit „PRÜFEN:" müssen vor dem Start geklärt sein. */
export const metadata: Metadata = {
  title: "Datenschutz",
  // Eigene Beschreibung für Suchergebnisse, damit hier nicht der Text der Startseite steht.
  description: "Datenschutzerklärung von pagesandicedcoffee: welche Daten die Seite verarbeitet und welche Rechte du hast.",
  alternates: { canonical: "/datenschutz" },
};

export default function Datenschutz() {
  return <Rechtsseite titel={datenschutz.titel} abschnitte={datenschutz.abschnitte} />;
}
