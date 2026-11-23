// Shelf logic: grouping, honest badges, "Continue tonight". Pure. LIB 1.3.
// Requirements LIB-R1.1 to LIB-R1.4, LIB-R1.7, LIB-R2.2, LIB-R2.3. Properties LIB-P1, LIB-P2, LIB-P5.
import type { Progress, ProgressEntry } from "./storage";

/** The fields of an `IndexEntry` (docs/interfaces.md 1.2) the shelf reads. */
export interface ShelfEntry {
  slug: string;
  night: 1 | 2 | 3;
  frightLevel: "gentle" | "night" | "full-dark";
  launch: "locked" | "stretch";
  order: number;
  free: boolean;
  audioBadge: string;
  provenanceLabel: string;
  packBytes: number;
}

export const FILTERS = ["All", "Dusk", "Evening", "Late Night"] as const;
export type ShelfFilter = (typeof FILTERS)[number];
const FILTER_NIGHT: Record<Exclude<ShelfFilter, "All">, 1 | 2 | 3> = { Dusk: 1, Evening: 2, "Late Night": 3 };
export const TIER_LABEL: Record<1 | 2 | 3, string> = { 1: "Dusk", 2: "Evening", 3: "Late Night" };

export interface TierGroup<E extends ShelfEntry> { night: 1 | 2 | 3; label: string; entries: E[] }

const byOrder = (a: ShelfEntry, b: ShelfEntry): number => a.order - b.order;

/**
 * The seven launch tales grouped by `night`, each group in build order. Stretch tales are never in a group
 * (see `comingEntries`). Family Mode keeps only tales known to be gentle or night, so an unknown level fails closed.
 * A filter keeps one tier. The result always has the groups the filter selects, possibly empty.
 */
export function groupByTier<E extends ShelfEntry>(entries: readonly E[], familyMode: boolean, filter: ShelfFilter = "All"): TierGroup<E>[] {
  const nights: (1 | 2 | 3)[] = filter === "All" || !(filter in FILTER_NIGHT) ? [1, 2, 3] : [FILTER_NIGHT[filter] as 1 | 2 | 3];
  const visible = entries.filter((e) => e.launch === "locked" && (!familyMode || e.frightLevel === "gentle" || e.frightLevel === "night"));
  return nights.map((night) => ({
    night,
    label: TIER_LABEL[night],
    entries: visible.filter((e) => e.night === night).sort(byOrder),
  }));
}

/** The stretch tales in stretch order, shown after the seven as "Coming". */
export function comingEntries<E extends ShelfEntry>(entries: readonly E[]): E[] {
  return entries.filter((e) => e.launch === "stretch").sort(byOrder);
}

export const launchCount = (entries: readonly ShelfEntry[]): number => entries.filter((e) => e.launch === "locked").length;
/** Free tales are those flagged on a launch entry; a stretch tale is never counted. */
export const freeCount = (entries: readonly ShelfEntry[]): number => entries.filter((e) => e.launch === "locked" && e.free).length;

export interface Badge {
  /** The status text on the card. */
  status: string;
  audio: string;
  free: boolean;
  readable: boolean;
  downloadable: boolean;
}

/**
 * The honest card badge. A launch tale shows the catalogue's own labels. A stretch tale shows `Coming`
 * (`Coming · Text Preview` where only its draft text exists, `Complete` only for a finished reviewed tale),
 * with no Read link, no download and no free marker.
 */
export function badgeFor(entry: ShelfEntry): Badge {
  if (entry.launch !== "locked") {
    let status = "Coming";
    if (entry.provenanceLabel === "Complete") status = "Complete";
    else if (entry.provenanceLabel !== "Coming" && entry.audioBadge === "Text preview") status = "Coming · Text Preview";
    return { status, audio: entry.audioBadge, free: false, readable: false, downloadable: false };
  }
  return { status: entry.provenanceLabel, audio: entry.audioBadge, free: entry.free === true, readable: true, downloadable: true };
}

export interface ContinueCandidate { slug: string; beatIdx: number; frightMode: ProgressEntry["frightMode"] }

/**
 * The unfinished tale with the greatest `updatedAt`, or null. A tie goes to `lastTaleId`, then the smaller slug.
 * `knownSlugs` limits it to tales the shelf shows.
 */
export function continueCandidate(progress: Progress, knownSlugs?: Iterable<string>): ContinueCandidate | null {
  const known = knownSlugs ? new Set(knownSlugs) : null;
  let best: { slug: string; t: number; rec: ProgressEntry } | null = null;
  for (const [slug, rec] of Object.entries(progress.tales)) {
    if (rec.completed || (known && !known.has(slug))) continue;
    const t = Date.parse(rec.updatedAt);
    if (Number.isNaN(t)) continue;
    const better = !best || t > best.t
      || (t === best.t && ((slug === progress.lastTaleId && best.slug !== progress.lastTaleId)
        || ((slug === progress.lastTaleId) === (best.slug === progress.lastTaleId) && slug < best.slug)));
    if (better) best = { slug, t, rec };
  }
  return best ? { slug: best.slug, beatIdx: best.rec.beatIdx, frightMode: best.rec.frightMode } : null;
}

/**
 * The Continue banner's tale: `continueCandidate` limited to readable tales the shelf is showing. With Family Mode on, a
 * full-dark tale is never offered (LIB-R1.4), even when it is the most recent one.
 */
export function bannerCandidate(progress: Progress, entries: readonly ShelfEntry[], readableSlugs: Iterable<string>, familyMode: boolean): ContinueCandidate | null {
  const readable = new Set(readableSlugs);
  const allowed = entries
    .filter((e) => readable.has(e.slug) && e.launch === "locked" && (!familyMode || e.frightLevel === "gentle" || e.frightLevel === "night"))
    .map((e) => e.slug);
  return continueCandidate(progress, allowed);
}
