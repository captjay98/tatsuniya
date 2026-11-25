// The shelf's list until `compile-tales` writes public/data/tales/index.json (docs/interfaces.md 1.2). LIB 2.1.
// Every value below comes from corpus/candidates.json (title, night, minutes, flags, launch) or from the D22 pins in
// scripts/lib/catalogue.mjs (order, free tier); tests/unit/ShelfDataTest.ts fails if they drift apart.
// Nothing here is a claim the build cannot back: only tales in HAS_READER (each passed its tale-auditor audit) have a reader (a Modern Boko draft);
// every other tale is "Coming". The Hausa title is empty for every tale: the only one on disk (public/demo/auta-dodo.json) is an
// unreviewed Modern Boko draft, and the label guard (MKT 1.3) allows lang="ha" text only as a signed or catalogue line it is given.
// Fright levels are placeholders pending corpus/launch.json (docs/spec-issues.md, 23 Nov 2026).
import type { ShelfEntry } from "./library";
import TALE_SOURCES from "./sources/tale-sources.json" with { type: "json" };

export interface ShelfCard extends ShelfEntry {
  title: { ha: string; en: string };
  source: { collection: "tremearne-1913-1914" | "rattray-1913"; story: number };
  minutes: number;
  contentNotes: string[];
}

type Seed = Pick<ShelfCard, "slug" | "night" | "frightLevel" | "minutes" | "contentNotes"> & { en: string; ha?: string; collection: ShelfCard["source"]["collection"]; story: number };

const LAUNCH: Seed[] = [
  { slug: "auta-dodo", en: "How Auta Killed Dodo", collection: "tremearne-1913-1914", story: 86, night: 3, frightLevel: "full-dark", minutes: 10, contentNotes: ["killing", "eating people", "slavery", "beating", "marriage/wives", "death"] },
  { slug: "gizo-greedy-birds", en: "The Greedy Spider and the Birds", collection: "tremearne-1913-1914", story: 36, night: 1, frightLevel: "gentle", minutes: 3, contentNotes: ["death"] },
  { slug: "lion-leopard", en: "The Lion and the Leopard", collection: "rattray-1913", story: 22, night: 1, frightLevel: "gentle", minutes: 2, contentNotes: ["killing"] },
  { slug: "dodo-magic-door", en: "Dodo, the Robber and the Magic Door", collection: "tremearne-1913-1914", story: 14, night: 3, frightLevel: "full-dark", minutes: 6, contentNotes: ["killing", "eating people", "marriage/wives"] },
  { slug: "water-of-ladi", en: "The Water of Ladi", collection: "rattray-1913", story: 23, night: 3, frightLevel: "night", minutes: 7, contentNotes: ["eating people", "death"] },
  { slug: "cheated-death", en: "The Boy Who Cheated Death", collection: "tremearne-1913-1914", story: 96, night: 3, frightLevel: "full-dark", minutes: 14, contentNotes: ["killing", "eating people", "slavery", "marriage/wives", "death"] },
  { slug: "baby-witch-town", en: "The Baby Who Outwitted the Witch and Built the First Walled Town", collection: "rattray-1913", story: 8, night: 3, frightLevel: "full-dark", minutes: 17, contentNotes: ["killing", "beating", "death"] },
];
const STRETCH: Seed[] = [
  { slug: "goat-hyena", en: "The Goat Frightens the Hyena", collection: "tremearne-1913-1914", story: 23, night: 2, frightLevel: "night", minutes: 4, contentNotes: ["killing"] },
  { slug: "gizo-hyena-cubs", en: "How the Spider Ate the Hyena-Cubs' Food", collection: "tremearne-1913-1914", story: 18, night: 2, frightLevel: "gentle", minutes: 4, contentNotes: [] },
  { slug: "gizo-lion", en: "The Spider and the Lion", collection: "rattray-1913", story: 27, night: 2, frightLevel: "night", minutes: 9, contentNotes: ["killing", "beating", "death"] },
];
const FREE = new Set(["auta-dodo", "gizo-greedy-birds", "lion-leopard"]);

// Tales with a reader (a Modern Boko draft, never reviewed or complete). Gate for the reader link; a tale-auditor verdict per tale lives in
// docs/RUN-LEDGER.json, and this list claims none (baby-witch-town has no recorded audit verdict yet). The audio badge is not listed here: it is derived
// from the compiled tale's own beats (scripts/sources-facts.mjs writes `shelfBadge`; PR-9), the same rule the reader badge follows.
export const HAS_READER = new Set(["auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"]);
const FACTS = TALE_SOURCES as Record<string, { shelfBadge?: string } | undefined>;

const card = (s: Seed, i: number, launch: "locked" | "stretch"): ShelfCard => ({
  slug: s.slug,
  night: s.night,
  frightLevel: s.frightLevel,
  launch,
  order: i + 1,
  free: launch === "locked" && FREE.has(s.slug),
  audioBadge: FACTS[s.slug]?.shelfBadge ?? "Text preview",
  provenanceLabel: HAS_READER.has(s.slug) ? "Modern Boko draft" : "Coming",
  packBytes: 0,
  title: { ha: s.ha ?? "", en: s.en },
  source: { collection: s.collection, story: s.story },
  minutes: s.minutes,
  contentNotes: s.contentNotes,
});

export const SHELF_ENTRIES: ShelfCard[] = [
  ...LAUNCH.map((s, i) => card(s, i, "locked")),
  ...STRETCH.map((s, i) => card(s, LAUNCH.length + i, "stretch")),
];

export const FRIGHT_LABEL: Record<ShelfCard["frightLevel"], string> = { gentle: "Gentle", night: "Night", "full-dark": "Full Dark" };
/** One line on what each level means to the reader (screens.md S2). Descriptive, not an age bracket. */
export const FRIGHT_MEANING: Record<ShelfCard["frightLevel"], string> = {
  gentle: "Wide lamp, no timers and no sudden sounds.",
  night: "The lamp narrows and sound builds, with no peak scares.",
  "full-dark": "The lamp closes in as the tale darkens; sound and shadow carry the fear.",
};
// Credit lines, verbatim from .kiro/steering/orthography-and-provenance.md (review SF-3). The teller is named (cultural-respect rule).
// The steering wording "(author)" is kept; see docs/spec-issues.md for the teller/author question.
export const SOURCE_LABEL: Record<ShelfCard["source"]["collection"], string> = {
  "tremearne-1913-1914": "Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914",
  "rattray-1913": "Malam Shaihu (author), R. S. Rattray (translator), 1913",
};
// The printed book, shown after the credit: the Tremearne English is in Hausa Superstitions and Customs (1913), the Hausa text in Hausa Folk-Tales (1914).
export const SOURCE_BOOK: Record<ShelfCard["source"]["collection"], string> = {
  "tremearne-1913-1914": "Hausa Superstitions and Customs (1913) and Hausa Folk-Tales (1914)",
  "rattray-1913": "Hausa Folk-Lore (1913)",
};

/** The credit, book and story number for a card: `<credit> · <book>, story <n>`. */
export const creditLine = (e: Pick<ShelfCard, "source">): string => `${SOURCE_LABEL[e.source.collection]} · ${SOURCE_BOOK[e.source.collection]}, story ${e.source.story}`;

export interface Landing {
  slug: string;
  title: string;
  credit: string;
  status: string;
  frightLabel: string;
  frightLevel: ShelfCard["frightLevel"];
  /** One line saying what the level does to the reader (screens.md S2). */
  frightMeaning: string;
  /** Text-only until a tale has audio: the shelf's own badge. */
  audioBadge: string;
  /** True for a full-dark tale: the "told in the dark" notice shows before Read. */
  toldInDark: boolean;
  minutes: number;
  contentNotes: string[];
  /** Null unless the tale has a reader. */
  readHref: string | null;
  shelfHref: "/shelf";
}

/** What a tale's landing page shows (SF-1): never blank, and a Read link only where a reader exists. */
export function landingFor(slug: string): Landing | null {
  const e = SHELF_ENTRIES.find((x) => x.slug === slug);
  if (!e) return null;
  const readable = e.launch === "locked" && e.provenanceLabel !== "Coming";
  return {
    slug: e.slug,
    title: e.title.en,
    credit: creditLine(e),
    status: e.launch === "locked" ? e.provenanceLabel : "Coming",
    frightLabel: FRIGHT_LABEL[e.frightLevel],
    frightLevel: e.frightLevel,
    frightMeaning: FRIGHT_MEANING[e.frightLevel],
    audioBadge: e.audioBadge,
    toldInDark: e.frightLevel === "full-dark",
    minutes: e.minutes,
    contentNotes: e.contentNotes,
    readHref: readable ? `/tales/${e.slug}/read` : null,
    shelfHref: "/shelf",
  };
}
