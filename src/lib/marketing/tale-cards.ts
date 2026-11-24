import { FRIGHT_LABEL, SHELF_ENTRIES, SOURCE_LABEL, type ShelfCard } from "../shelf-data";

// MKT 6.2 (MKT-R4.2, MKT-R4.4; MKT-P14). The card model for the home page and /tales: pure, from the catalogue
// (`SHELF_ENTRIES` stands in for public/data/tales/index.json until compile-tales writes it; docs/spec-issues.md, 24 Nov 2026).
// "Ready" means the catalogue says the tale has text (its provenance label is not "Coming"); a stretch tale is never Ready.

export interface TaleCard {
  slug: string;
  title: string;
  /** The collector credit line, verbatim from the steering (shelf-data SOURCE_LABEL). */
  credit: string;
  frightLevel: ShelfCard["frightLevel"];
  frightLabel: string;
  contentNotes: string[];
  provenanceLabel: string;
  audioBadge: string;
  status: "Ready" | "Coming";
  launch: ShelfCard["launch"];
  readable: boolean;
  href: string;
}

/** Launch tales in build order, then the stretch tales, as the catalogue lists them. */
export function taleCards(entries: readonly ShelfCard[] = SHELF_ENTRIES): TaleCard[] {
  const sorted = [...entries].sort((a, b) => (a.launch === b.launch ? a.order - b.order : a.launch === "locked" ? -1 : 1));
  return sorted.map((e) => {
    const readable = e.launch === "locked" && e.provenanceLabel !== "Coming";
    return {
      slug: e.slug,
      title: e.title.en,
      credit: SOURCE_LABEL[e.source.collection],
      frightLevel: e.frightLevel,
      frightLabel: FRIGHT_LABEL[e.frightLevel],
      contentNotes: e.contentNotes,
      provenanceLabel: e.provenanceLabel,
      audioBadge: e.audioBadge,
      status: readable ? "Ready" : "Coming",
      launch: e.launch,
      readable,
      href: `/tales/${e.slug}`,
    };
  });
}

export const launchCards = (entries: readonly ShelfCard[] = SHELF_ENTRIES): TaleCard[] => taleCards(entries).filter((c) => c.launch === "locked");
export const stretchCards = (entries: readonly ShelfCard[] = SHELF_ENTRIES): TaleCard[] => taleCards(entries).filter((c) => c.launch === "stretch");
