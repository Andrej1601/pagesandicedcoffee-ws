import type { Metadata } from "next";
import content from "../../src/content.json";
import LegalPage from "../../src/legal-page";

export const metadata: Metadata = {
  title: `Datenschutz – pagesandicedcoffee`,
};

export default function DatenschutzPage() {
  const { title, sections } = content.legal.datenschutz;
  return <LegalPage title={title} sections={sections} />;
}
