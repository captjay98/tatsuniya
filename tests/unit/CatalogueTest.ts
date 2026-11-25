// TATSU 1.2 (TATSU-R1.1, R1.2, R1.3, R1.7; TATSU-P2). The built public/data/tales/index.json equals corpus/candidates.json:
// seven locked ids in build order, the three stretch ids after them, no reserve, titles from the file.
// Moved here from the unrunnable path tests/catalogue.test.ts (docs/spec-issues.md, 24 Nov 2026; owner ruling 25 Nov).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { LAUNCH_ORDER, STRETCH_ORDER, FREE_TIER } from "../../scripts/lib/catalogue.mjs";

const ROOT = path.resolve(__dirname, "../..");
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

type Cand = { id: string; title: string; launch: string | null };
type Entry = { id: string; launch: string; order: number; free: boolean; title: { en: string } };
const candidates: Cand[] = json("corpus/candidates.json");
const index: { tales: Entry[] } = json("public/data/tales/index.json");

describe("catalogue equality (TATSU 1.2)", () => {
  it("lists the seven locked ids in build order, then the three stretch ids, and nothing else", () => {
    expect(index.tales.map((t) => t.id)).toEqual([...LAUNCH_ORDER, ...STRETCH_ORDER]);
  });

  it("agrees with corpus/candidates.json on the launch value of every entry", () => {
    for (const t of index.tales) {
      const c = candidates.find((x) => x.id === t.id);
      expect(c, t.id).toBeDefined();
      expect(t.launch, t.id).toBe(c?.launch);
    }
    expect(index.tales.filter((t) => t.launch === "locked")).toHaveLength(7);
    expect(index.tales.filter((t) => t.launch === "stretch")).toHaveLength(3);
  });

  it("carries no reserve tale", () => {
    expect(index.tales.some((t) => t.launch === "reserve")).toBe(false);
    for (const c of candidates.filter((x) => x.launch === "reserve")) expect(index.tales.map((t) => t.id)).not.toContain(c.id);
  });

  it("takes English titles from the file", () => {
    for (const t of index.tales) expect(t.title.en, t.id).toBe(candidates.find((x) => x.id === t.id)?.title);
  });

  it("numbers entries 1..10 in order and marks exactly the free tier free", () => {
    expect(index.tales.map((t) => t.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(index.tales.filter((t) => t.free).map((t) => t.id)).toEqual(FREE_TIER);
  });
});
