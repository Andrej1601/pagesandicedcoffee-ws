export const siteName = "pagesandicedcoffee";
export const personName = "Katharina Soennecken";
export const instagramUrl = "https://instagram.com/pagesandicedcoffee";
export const inferredSiteUrl = "https://pagesandicedcoffee.de";
export const siteUrl = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || inferredSiteUrl,
);

export const defaultTitle = siteName;
export const defaultDescription =
  "pagesandicedcoffee ist die Website von Katharina Soennecken: Buchbloggerin, Literaturkritik, Rezensionen und Content Creation fuer Verlage, Buchhandlungen und Marken.";
export const defaultOgImage = "/hero-bookscape.webp";

function normalizeSiteUrl(value: string) {
  return value.replace(/\/+$/, "");
}

export function absoluteUrl(pathname = "/") {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${siteUrl}${normalizedPath}`;
}

export function buildPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personName,
    url: absoluteUrl("/"),
    image: absoluteUrl(defaultOgImage),
    sameAs: [instagramUrl],
    jobTitle: "Buchbloggerin und Content Creatorin",
    worksFor: {
      "@type": "Organization",
      name: siteName,
      url: absoluteUrl("/"),
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: absoluteUrl("/"),
    description: defaultDescription,
    inLanguage: "de-DE",
    publisher: {
      "@type": "Person",
      name: personName,
      sameAs: [instagramUrl],
    },
  };
}
