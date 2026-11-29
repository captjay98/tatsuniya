// Owner ruling, 28 Nov 2026: Family Mode is removed everywhere. This pins that it stays gone (TE-1).
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { groupByTier, bannerCandidate } from "../../src/lib/library";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|js|css|html|json)$/.test(name)) out.push(p);
  }
  return out;
}

describe("Family Mode is gone", () => {
  it("has no module, no switch, no setting and no data attribute anywhere in src", () => {
    expect(existsSync("src/lib/family-mode.js")).toBe(false);
    const hits = walk("src").filter((f) => /family[-_ ]?mode|familyMode|data-family|familyCap/i.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });

  it("does not store or offer the setting", () => {
    expect(readFileSync("src/lib/storage.ts", "utf8")).not.toMatch(/familyMode/);
    expect(readFileSync("src/routes/shelf/index.tsx", "utf8")).not.toMatch(/Family Mode|shelf-switch/);
  });

  it("groupByTier takes (entries, filter) and shows every launch tale, dark ones included", () => {
    const e = (slug: string, frightLevel: string, night: 1 | 2 | 3, order: number) =>
      ({ slug, frightLevel, night, order, launch: "locked" }) as never;
    const entries = [e("a", "gentle", 1, 1), e("b", "full-dark", 3, 2), e("c", "night", 2, 3)];
    const shown = groupByTier(entries, "All").flatMap((g) => g.entries.map((x: { slug: string }) => x.slug));
    expect(shown.sort()).toEqual(["a", "b", "c"]);
    expect(groupByTier.length).toBe(1); // (entries, filter = "All"): a defaulted parameter is not counted
    expect(bannerCandidate.length).toBe(3); // (progress, entries, readableSlugs)
  });
});
