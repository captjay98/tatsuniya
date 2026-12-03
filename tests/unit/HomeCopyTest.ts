// Review S-3, S-7, N-4 of marketing-site 6.x. The home steps say only what is true of the shipped plate, the first-run level
// (D16: the first open is at Night) and the printed page of beat 1.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HOME } from "../../src/content/marketing/home";

const tale = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8")) as { beats: { sourcePage: string }[] };
const step = (n: string) => HOME.how.steps.find((s) => s.n === n)!;

describe("home step copy", () => {
  it("S-3 (3 Dec 2026, re-pinned after the 14:01 lair.webp re-render): step three's alt describes the base plate only, which is now an empty porch, never the lamp-revealed cutout", () => {
    expect(step("Three").media.webp).toContain("lair");
    expect(step("Three").media.alt).toMatch(/empty/i);
    expect(step("Three").media.alt).not.toMatch(/night-ogre|horned|beast|when it does|when the lamp finds it/i);
  });
  it("S-7: step one does not say the tale's own level is the start (a first open starts at Night)", () => {
    expect(step("One").text).not.toMatch(/own level is the start/i);
    expect(step("One").text).toMatch(/first (visit|open)[^.]*Night/i);
  });
  it("N-4: the scan page of step four is beat 1's own source page", () => {
    const page = /EN p\. (\d+)/.exec(tale.beats[0]!.sourcePage)?.[1];
    expect(step("Four").media.webp).toContain(`p${page}.webp`);
  });
});
