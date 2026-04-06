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
