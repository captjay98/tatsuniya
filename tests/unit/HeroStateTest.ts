// MKT 4.2, 4.3, 4.5 (MKT-R2.1, R2.2, R2.5; MKT-P4, MKT-P6). The hero's pure decisions: which phase, how arrows move, when it is Calm, and the copy.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { phaseAt, DRIFT_S, HINT_S, arrowMove, ARROW_STEP, smoothTo, calmReason, CALM_KEY } from "../../src/lib/marketing/hero-state";
import { HERO } from "../../src/content/marketing/hero";

const b = { x0: 0, y0: 0, x1: 400, y1: 200 };

describe("phaseAt", () => {
  it("drifts for 4 s, hints for 3 s, then sweeps until input", () => {
    expect(DRIFT_S).toBe(4);
    expect(HINT_S).toBe(3);
    expect(phaseAt(0, { input: false, lit: false })).toBe("idle-drift");
    expect(phaseAt(3.99, { input: false, lit: false })).toBe("idle-drift");
    expect(phaseAt(4, { input: false, lit: false })).toBe("hint");
    expect(phaseAt(6.99, { input: false, lit: false })).toBe("hint");
    expect(phaseAt(7, { input: false, lit: false })).toBe("idle-sweep");
    expect(phaseAt(500, { input: false, lit: false })).toBe("idle-sweep");
  });
  it("any input cancels the drift for good; Light the lamp starts the sweep at once", () => {
    expect(phaseAt(1, { input: true, lit: false })).toBe("user-control");
    expect(phaseAt(500, { input: true, lit: true })).toBe("user-control");
    expect(phaseAt(1, { input: false, lit: true })).toBe("idle-sweep");
  });
  it("a hostile clock still gives a phase", () => {
    expect(phaseAt(NaN, { input: false, lit: false })).toBe("idle-drift");
  });
});

describe("arrowMove", () => {
  it("moves 8 percent of the stage per press and stays inside the bounds", () => {
    expect(ARROW_STEP).toBe(0.08);
    expect(arrowMove({ x: 200, y: 100 }, "ArrowRight", b)).toEqual({ x: 232, y: 100 });
    expect(arrowMove({ x: 200, y: 100 }, "ArrowLeft", b)).toEqual({ x: 168, y: 100 });
    expect(arrowMove({ x: 200, y: 100 }, "ArrowDown", b)).toEqual({ x: 200, y: 116 });
    expect(arrowMove({ x: 200, y: 100 }, "ArrowUp", b)).toEqual({ x: 200, y: 84 });
    expect(arrowMove({ x: 399, y: 0 }, "ArrowRight", b)).toEqual({ x: 400, y: 0 });
    expect(arrowMove({ x: 0, y: 0 }, "ArrowUp", b)).toEqual({ x: 0, y: 0 });
  });
  it("returns null for any other key", () => {
    expect(arrowMove({ x: 1, y: 1 }, "Enter", b)).toBeNull();
    expect(arrowMove({ x: 1, y: 1 }, "Tab", b)).toBeNull();
  });
});

describe("smoothTo", () => {
  it("is exponential with an 80 ms time constant and never overshoots", () => {
    const p = smoothTo({ x: 0, y: 0 }, { x: 100, y: 0 }, 80);
    expect(p.x).toBeGreaterThan(55);
    expect(p.x).toBeLessThan(70);
    expect(smoothTo({ x: 0, y: 0 }, { x: 100, y: 0 }, 100000).x).toBeLessThanOrEqual(100);
    expect(smoothTo({ x: 5, y: 5 }, { x: 100, y: 0 }, 0)).toEqual({ x: 5, y: 5 });
    expect(smoothTo({ x: 5, y: 5 }, { x: 100, y: 0 }, NaN)).toEqual({ x: 5, y: 5 });
  });
});

describe("calmReason", () => {
  const base = { prefersReducedMotion: false, settingsJson: null as string | null, stored: null as string | null };
  it("is null (live) for a fresh profile", () => { expect(calmReason(base)).toBeNull(); });
  it("is Calm for reduced data (MKT 7.7, MKT-R13.5), and Reduced Motion still wins the label", () => {
    expect(calmReason({ ...base, prefersReducedData: true })).toBe("reduced-data");
    expect(calmReason({ ...base, prefersReducedData: true, prefersReducedMotion: true })).toBe("reduced-motion");
  });
  it("Reduced Motion in the system, in the app settings, Gentle and the stored Calm control each give Calm", () => {
    expect(calmReason({ ...base, prefersReducedMotion: true })).toBe("reduced-motion");
    expect(calmReason({ ...base, settingsJson: JSON.stringify({ reducedMotion: true }) })).toBe("reduced-motion");
    expect(calmReason({ ...base, settingsJson: JSON.stringify({ frightMode: "gentle" }) })).toBe("gentle");
    expect(calmReason({ ...base, stored: "1" })).toBe("chosen");
  });
  it("fails closed: a corrupt settings record gives Calm, not motion", () => {
    expect(calmReason({ ...base, settingsJson: "{not json" })).toBe("unreadable-settings");
  });
  it("other settings do not make it Calm", () => {
    expect(calmReason({ ...base, settingsJson: JSON.stringify({ frightMode: "night", reducedMotion: "system" }) })).toBeNull();
  });
  it("the Calm key is one local-storage key outside the settings record", () => { expect(CALM_KEY).toBe("tatsuniya.hero.calm"); });
});

describe("hero copy and plate", () => {
  const tale = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
  it("the content notes are the tale's own (PL-9 style drift guard)", () => { expect(HERO.notes).toEqual(tale.contentNotes); });
  it("the plate alt is the compiled lair scene's alt text, and the files exist (PL-9)", () => {
    expect(HERO.plate.alt).toBe(tale.scenes.lair.alt);
    expect(HERO.plate.alt).not.toMatch(/not yet made/i);
    for (const f of [HERO.plate.avif, HERO.plate.webp, HERO.creature.avif, HERO.creature.webp]) expect(() => readFileSync(`public/${f}`)).not.toThrow();
  });
  it("the creature is the lair scene's own cutout", () => {
    expect(tale.scenes.lair.layers.map((l: { src: string }) => l.src)).toContain(HERO.creature.avif);
  });
  it("names the product and offers the primary action", () => {
    expect(HERO.name).toBe("Tatsuniya");
    expect(HERO.primary).toBe("Read a tale free");
  });
});
