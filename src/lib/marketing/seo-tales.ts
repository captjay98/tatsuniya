// MKT 7.1. The tale-page head, from the catalogue only. A route's `head` stays in the framework entry chunk (only the component is
// split), so this module imports nothing beyond shelf-data, which the home page loads anyway (home JS budget, D39).
// The tale's CreativeWork JSON-LD needs the scan list and lives in seo-tale-ld.ts, rendered by the landing component.
import { SHELF_ENTRIES, landingFor } from "../shelf-data";
import { SEO_PAGES, clip, type SeoPage } from "./seo";

/** The description of a tale landing page, from the catalogue only. */
export function taleSeo(slug: string): SeoPage | null {
  const t = landingFor(slug);
  if (!t) return null;
  const how = t.readHref ? `${t.status}. Read it beside the page scan.` : "Coming, not readable yet.";
  const SUFFIX = " · Tatsuniya";
  return { title: `${clip(t.title, 60 - SUFFIX.length)}${SUFFIX}`, description: clip(`${t.title}. ${how} A Hausa night tale, ${t.frightLabel} level. ${t.credit}.`, 155) };
}

export const INDEXABLE_PATHS: readonly string[] = [...Object.keys(SEO_PAGES), ...SHELF_ENTRIES.map((e) => `/tales/${e.slug}`)];
