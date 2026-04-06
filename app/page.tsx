import type { Metadata } from "next";
import variant from "../variant.json";
import Site from "../src/site";
import { absoluteUrl, buildPersonJsonLd, buildWebsiteJsonLd, defaultDescription, defaultOgImage } from "../src/seo";
import { standaloneRuntime } from "../src/runtime";

export const metadata: Metadata = {
  title: variant.metaTitle ?? variant.name,
  description: defaultDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: variant.metaTitle ?? variant.name,
    description: defaultDescription,
    url: absoluteUrl("/"),
    images: [
      {
        url: absoluteUrl(defaultOgImage),
        width: 1200,
        height: 630,
        alt: "pagesandicedcoffee",
      },
    ],
  },
  twitter: {
    title: variant.metaTitle ?? variant.name,
    description: defaultDescription,
    images: [absoluteUrl(defaultOgImage)],
  },
};

export default function Page() {
  const personJsonLd = buildPersonJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Site runtime={standaloneRuntime} />
    </>
  );
}
