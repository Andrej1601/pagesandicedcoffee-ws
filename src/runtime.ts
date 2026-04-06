export type VariantWebsiteRuntime = {
  mode: "hub" | "standalone";
  siteSlug?: string;
  variantSlug?: string;
  siteName?: string;
  variantName?: string;
  assetBasePath?: string;
};

export const standaloneRuntime: VariantWebsiteRuntime = {
  mode: "standalone",
  assetBasePath: ""
};

export function assetUrl(runtime: VariantWebsiteRuntime | undefined, assetPath: string) {
  const cleanPath = assetPath.split("/").filter(Boolean).join("/");

  if (!cleanPath) {
    return runtime?.mode === "hub" ? runtime.assetBasePath || "" : "/";
  }

  if (runtime?.mode === "hub") {
    return (runtime.assetBasePath || "") + "/" + cleanPath;
  }

  return "/" + cleanPath;
}

export function pageUrl(runtime: VariantWebsiteRuntime | undefined, href: string) {
  if (!href) {
    return runtime?.mode === "hub" && runtime.siteSlug && runtime.variantSlug
      ? `/sites/${runtime.siteSlug}/variants/${runtime.variantSlug}`
      : "/";
  }

  if (
    href.startsWith("#") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return href;
  }

  if (runtime?.mode === "hub" && runtime.siteSlug && runtime.variantSlug && href.startsWith("/")) {
    return `/sites/${runtime.siteSlug}/variants/${runtime.variantSlug}${href}`;
  }

  return href;
}
