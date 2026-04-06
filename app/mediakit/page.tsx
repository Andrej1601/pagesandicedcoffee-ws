import type { Metadata } from "next";
import { absoluteUrl } from "../../src/seo";

export const metadata: Metadata = {
  title: `Mediakit – pagesandicedcoffee`,
  description: "Mediakit von pagesandicedcoffee fuer Verlage, Buchhandlungen und Marken.",
  alternates: {
    canonical: "/mediakit",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: `Mediakit – pagesandicedcoffee`,
    description: "Mediakit von pagesandicedcoffee fuer Verlage, Buchhandlungen und Marken.",
    url: absoluteUrl("/mediakit"),
  },
};

export default function MediakitPage() {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-serif)",
      color: "var(--forest)",
    }}>
      <p style={{ opacity: 0.4, fontSize: "1rem", letterSpacing: "0.08em" }}>
        Mediakit — coming soon
      </p>
    </main>
  );
}
