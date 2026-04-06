import type { Metadata } from "next";
import content from "../../src/content.json";
import LegalPage from "../../src/legal-page";

export const metadata: Metadata = {
  title: `Impressum – pagesandicedcoffee`,
};

export default function ImpressumPage() {
  const { title, sections } = content.legal.impressum;
  return <LegalPage title={title} sections={sections} />;
}
