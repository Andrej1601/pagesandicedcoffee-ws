import type { Metadata } from "next";
import variant from "../variant.json";
import Site from "../src/site";
import { standaloneRuntime } from "../src/runtime";

export const metadata: Metadata = {
  title: variant.metaTitle ?? variant.name,
  description: variant.summary
};

export default function Page() {
  return <Site runtime={standaloneRuntime} />;
}
