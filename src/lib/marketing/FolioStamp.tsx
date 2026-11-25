import type { ShelfCard } from "../shelf-data";

// D41 B: the rotated crimson archival stamp on quotes and sources. It prints only recorded facts: the story number from the
// catalogue, the beat's own page (SP-5) or the compiled tale's pages, and the year of the book. Nothing else.

const YEAR: Record<ShelfCard["source"]["collection"], string> = {
  "rattray-1913": "1913",
  "tremearne-1913-1914": "1913-1914",
};

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];

export function toRoman(n: number): string {
  let out = "";
  let left = Math.floor(n);
  for (const [v, s] of ROMAN) while (left >= v) { out += s; left -= v; }
  return out;
}

export interface StampFacts { story: number; page: string | null; collection: ShelfCard["source"]["collection"] }

export function folioStampText({ story, page, collection }: StampFacts): string {
  return [`STORY ${toRoman(story)}`, page ? page.toUpperCase() : null, YEAR[collection]].filter(Boolean).join(" · ");
}

export function FolioStamp(f: StampFacts) {
  return <p className="folio-stamp" data-folio-stamp>{folioStampText(f)}</p>;
}
