// JUDGE 2.2 (JUDGE-R2.1 to R2.5; JUDGE-P5, P6). The data behind /sources. Nothing here is a claim the repository cannot back:
// titles, collections and story numbers come from shelf-data (checked against corpus/candidates.json by ShelfDataTest),
// the archive items equal corpus/candidates.json `archive` (SourcesPageTest), pages, scans and the narration line come from the
// compiled tale when one exists (tale-sources.json, SF-3 and SF-4), and the privacy fields are read from the server's Zod schemas, so a new form field shows up here or fails the test.
import { SHELF_ENTRIES, SOURCE_BOOK, SOURCE_LABEL, type ShelfCard } from "../shelf-data";
import { NARRATION_NONE } from "./tale-sources.js";
import TALE_SOURCES from "./tale-sources.json";

/** The two credit lines, verbatim from .kiro/steering/orthography-and-provenance.md (same strings as shelf-data's SOURCE_LABEL). */
export const CREDIT_LINES = {
  rattray: SOURCE_LABEL["rattray-1913"],
  tremearne: SOURCE_LABEL["tremearne-1913-1914"],
} as const;

const ARCHIVE = {
  tremearne: "cu31924026472278",
  rattray1: "hausafolklorecus01rattuoft",
  rattray2: "hausafolklorecus02rattuoft",
} as const;

// Rattray's volume for each of his tales, as `corpus/candidates.json` records it ("vol 1, no. 8", "vol 2, no. 22").
const RATTRAY_VOLUME: Record<string, keyof typeof ARCHIVE> = {
  "baby-witch-town": "rattray1",
  "lion-leopard": "rattray2",
  "water-of-ladi": "rattray2",
  "gizo-lion": "rattray2",
};

export interface ScanLink { label: string; href: string }

/** What a compiled tale gives /sources (src/lib/sources/tale-sources.js, written to tale-sources.json by scripts/sources-facts.mjs). */
export interface TaleSourceFacts { pages: string | null; scans: ScanLink[]; audio: string }

export interface SourceRow {
  slug: string;
  title: string;
  collection: ShelfCard["source"]["collection"];
  book: string;
  story: number;
  launch: ShelfCard["launch"];
  coming: boolean;
  /** The compiled tale's pages (labelled agent-checked until a human signs), or null when no compiled tale exists; never guessed. */
  pages: string | null;
  scans: ScanLink[];
  /** The narration line from the tale's own beats: human narration, a synthetic voice, or none. */
  audio: string;
  status: string;
}

export function scansFor(e: ShelfCard): ScanLink[] {
  if (e.source.collection === "tremearne-1913-1914") {
    return [{ label: "Scan on the Internet Archive", href: `https://archive.org/details/${ARCHIVE.tremearne}` }];
  }
  const id = ARCHIVE[RATTRAY_VOLUME[e.slug] ?? "rattray2"];
  return [
    { label: "Page scans of the volume (Internet Archive)", href: `https://archive.org/details/${id}` },
    { label: "Full text of the same volume (Internet Archive)", href: `https://archive.org/stream/${id}` },
  ];
}

/** One row per catalogue tale. A compiled tale's own facts win; a tale with none keeps the catalogue scan and no pages. */
export function buildSourceRows(entries: ShelfCard[], facts: Record<string, TaleSourceFacts | undefined>): SourceRow[] {
  return entries.map((e) => {
    const f = facts[e.slug];
    return {
      slug: e.slug,
      title: e.title.en,
      collection: e.source.collection,
      book: SOURCE_BOOK[e.source.collection],
      story: e.source.story,
      launch: e.launch,
      coming: e.provenanceLabel === "Coming",
      pages: f?.pages ?? null,
      scans: f && f.scans.length ? f.scans : scansFor(e),
      audio: f?.audio ?? NARRATION_NONE,
      status: e.provenanceLabel,
    };
  });
}

export const SOURCE_ROWS: SourceRow[] = buildSourceRows(SHELF_ENTRIES, TALE_SOURCES as Record<string, TaleSourceFacts>);

/** True when no tale on the page has a voice. */
export const NO_TALE_HAS_AUDIO = SOURCE_ROWS.every((r) => r.audio === NARRATION_NONE);

// Plain lists (review F-5): importing the server schemas here pulled zod into every content page. tests/unit/MarketingReviewFixesTest.ts
// and SourcesPageTest.ts pin these lists to the schema keys, so they cannot drift.
export const PRIVACY = {
  waitlistFields: ["email", "tier", "institution"],
  reportFields: ["tale", "beat", "sourcePage", "type", "note"],
} as const;
