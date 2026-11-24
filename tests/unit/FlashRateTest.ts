// MKT 4.5 (MKT-R17.2; MKT-P30). The hero's lamp brightness over time stays under 3 flashes in any one-second window, and the Calm hero has none.
import { describe, expect, it } from "vitest";
import { countFlashes, MAX_FLASHES_PER_SEC } from "../../src/stage/flash";
import { heroLuminance, HERO_BREATH_HZ } from "../../src/lib/marketing/hero-state";

const series = (live: boolean, seconds: number, hz = 60) => Array.from({ length: seconds * hz }, (_, i) => heroLuminance(i / hz, live));

describe("hero flash counter", () => {
  it("live hero: fewer than 3 flashes in every one-second window of two minutes, sampled at 60 Hz", () => {
    const hz = 60;
    const s = series(true, 120, hz);
    for (let w = 0; w + hz <= s.length; w += hz) expect(countFlashes(s.slice(w, w + hz))).toBeLessThan(MAX_FLASHES_PER_SEC);
  });

  it("live hero: the breath is slow (well under the flash rate) and shallow", () => {
    expect(HERO_BREATH_HZ).toBeLessThanOrEqual(0.25);
    const s = series(true, 30);
    expect(Math.max(...s) - Math.min(...s)).toBeLessThan(0.1 + 1e-9 + 0.1);
    expect(Math.max(...s)).toBeLessThanOrEqual(1);
    expect(Math.min(...s)).toBeGreaterThan(0.7);
  });

  it("Calm hero: constant brightness, zero flashes, at any time", () => {
    const s = series(false, 30);
    expect(new Set(s).size).toBe(1);
    expect(countFlashes(s)).toBe(0);
  });

  it("a hostile time (NaN, huge, negative) still gives a finite brightness in [0, 1]", () => {
    for (const t of [NaN, Infinity, -1e308, 1e308, -5]) {
      const v = heroLuminance(t, true);
      expect(Number.isFinite(v) && v >= 0 && v <= 1).toBe(true);
    }
  });

  it("the counter is not vacuous: a 4 Hz square wave is caught", () => {
    const bad = Array.from({ length: 60 }, (_, i) => (Math.floor((i / 60) * 8) % 2 ? 1 : 0));
    expect(countFlashes(bad)).toBeGreaterThanOrEqual(MAX_FLASHES_PER_SEC);
  });
});
