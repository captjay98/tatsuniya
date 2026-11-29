import type { ShelfCard } from "../shelf-data";
import type { ScanLink, SourceRow } from "../sources/sources-data";
import type { Preview } from "./TalePreview";

// MKT 6.4 (MKT-R6.7; MKT-P17). The counts and per-tale rows of How it's made, derived from the catalogue, the compiled tales' review fields
// and the source rows; anything with no source prints "not recorded". Its own module (28 Nov 2026) so the FAQ, which reads the same counts,
// does not bundle the How it's made page and its journey data.

export const NOT_RECORDED = "not recorded";

export interface HowRow { slug: string; title: string; launch: ShelfCard["launch"]; text: string; pages: string; reviewer: string; brief: string; narration: string }
export interface HowModel { launchCount: number; withTextCount: number; namedReviewers: number; rows: HowRow[]; scans: ScanLink[] }

export function howItsMadeModel(entries: readonly ShelfCard[], previews: Record<string, Preview>, sources: readonly SourceRow[]): HowModel {
  const rows: HowRow[] = entries.map((e) => {
    const p = previews[e.slug];
    const s = sources.find((x) => x.slug === e.slug);
    const by = p?.review.by?.trim() || null;
    return {
      slug: e.slug,
      title: e.title.en,
      launch: e.launch,
      text: !p ? "Coming" : by ? "Hausa reviewed" : "Modern Boko draft",
      pages: p && s?.pages ? s.pages : NOT_RECORDED,
      reviewer: by ?? NOT_RECORDED,
      brief: p?.plate?.brief ?? NOT_RECORDED,
      narration: s?.audio ?? NOT_RECORDED,
    };
  });
  const launch = rows.filter((r) => r.launch === "locked");
  const seen = new Set<string>();
  const scans: ScanLink[] = [];
  for (const s of sources) for (const l of s.scans) if (!seen.has(l.href) && l.href.includes("/details/")) { seen.add(l.href); scans.push(l); }
  return {
    launchCount: launch.length,
    withTextCount: launch.filter((r) => r.text !== "Coming").length,
    namedReviewers: launch.filter((r) => r.reviewer !== NOT_RECORDED).length,
    rows,
    scans,
  };
}
