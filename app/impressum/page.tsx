import type { Metadata } from "next";
import content from "../../src/content.json";
import { absoluteUrl } from "../../src/seo";
import LegalPage from "../../src/legal-page";

export const metadata: Metadata = {
  title: `Impressum – pagesandicedcoffee`,
  description: "Impressum von pagesandicedcoffee.",
  alternates: {
    canonical: "/impressum",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: `Impressum – pagesandicedcoffee`,
    description: "Impressum von pagesandicedcoffee.",
    url: absoluteUrl("/impressum"),
  },
};

export default function ImpressumPage() {
  const { title, sections } = content.legal.impressum;
  return <LegalPage title={title} sections={sections} />;
}
