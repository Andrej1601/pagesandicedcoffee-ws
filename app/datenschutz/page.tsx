import type { Metadata } from "next";
import content from "../../src/content.json";
import { absoluteUrl } from "../../src/seo";
import LegalPage from "../../src/legal-page";

export const metadata: Metadata = {
  title: `Datenschutz – pagesandicedcoffee`,
  description: "Datenschutzerklaerung von pagesandicedcoffee.",
  alternates: {
    canonical: "/datenschutz",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: `Datenschutz – pagesandicedcoffee`,
    description: "Datenschutzerklaerung von pagesandicedcoffee.",
    url: absoluteUrl("/datenschutz"),
  },
};

export default function DatenschutzPage() {
  const { title, sections } = content.legal.datenschutz;
  return <LegalPage title={title} sections={sections} />;
}
