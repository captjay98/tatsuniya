// MKT 7.2 (MKT-R12.4). A tale's CreativeWork JSON-LD: catalogue facts and `isBasedOn` the public scan of its source volume.
// Nothing is reviewed, rated or priced. Imported only by the tale landing component (code-split), never by a route `head`.
import { SHELF_ENTRIES, creditLine } from "../shelf-data";
import { scansFor } from "../sources/sources-data";
import { CONFIG_ORIGIN, originRoot, originSet } from "./seo";

export function creativeWorkLd(slug: string, origin: string = CONFIG_ORIGIN) {
  const e = SHELF_ENTRIES.find((x) => x.slug === slug);
  const scan = e && scansFor(e)[0];
  if (!e || !scan) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork" as const,
    name: e.title.en,
    inLanguage: "ha",
    isBasedOn: { "@type": "CreativeWork" as const, name: creditLine(e), url: scan.href },
    ...(originSet(origin) ? { url: `${originRoot(origin)}/tales/${e.slug}` } : {}),
  };
}
