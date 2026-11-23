// READ 8.6 (READ-R18.6, WCAG 2.3.1; READ-P31; fright-and-safety "Flash limit", not configurable upward): every flash
// stays under 3 per second. For any flicker parameters and any one-second window, the flicker that effects.js draws
// has fewer than 3 flashes; a clip that declares a flash rate of 3 or more is refused; the counter itself is checked
// against series whose flash count is known, so a counter that always says 0 cannot pass.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { flickerLevel, countFlashes, flashRateSafe, clampFlashMs, flashDurationOk, MAX_FLASH_MS, MAX_FLASHES_PER_SEC, MAX_FLICKER_HZ, FLASH_DELTA } from "../../src/stage/flash.js";
import { clipValid } from "../../src/stage/clips.js";

const STEP = 1 / 240; // finer than any display refresh, so no swing is missed between samples
const series = (from: number, seconds: number, f: (t: number) => number) =>
  Array.from({ length: Math.round(seconds / STEP) + 1 }, (_, i) => f(from + i * STEP));

describe("countFlashes", () => {
  it("counts a known square wave: n full cycles of a big swing are n flashes", () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 12 }), (n) => {
      const s = series(0, 1, (t) => (Math.floor(t * n * 2) % 2 === 0 ? 0.9 : 0.2));
      return Math.abs(countFlashes(s) - n) <= 1;
    }));
  });
  it("ignores swings smaller than the flash threshold", () => {
    const s = series(0, 1, (t) => 0.5 + (FLASH_DELTA * 0.4) * Math.sign(Math.sin(2 * Math.PI * 10 * t)));
    expect(countFlashes(s)).toBe(0);
  });
  it("counts 10 big swings per second as unsafe", () => {
    const s = series(0, 1, (t) => 0.5 + 0.3 * Math.sin(2 * Math.PI * 10 * t));
    expect(countFlashes(s)).toBeGreaterThanOrEqual(MAX_FLASHES_PER_SEC);
  });
});

describe("the effects flicker", () => {
  it("has fewer than 3 flashes in any one-second window, whatever the tale's params", () => {
    fc.assert(fc.property(
      fc.record({ rate: fc.double({ min: -5, max: 100, noNaN: true }), depth: fc.double({ min: -1, max: 5, noNaN: true }) }),
      fc.double({ min: 0, max: 3600, noNaN: true }),
      (params, from) => countFlashes(series(from, 1, (t) => flickerLevel(t, params))) < MAX_FLASHES_PER_SEC,
    ), { numRuns: 300 });
  });
  it("clamps the cycle rate, so a tale cannot ask for a fast flicker", () => {
    const fast = series(0, 1, (t) => flickerLevel(t, { rate: 50, depth: 0.6 }));
    const capped = series(0, 1, (t) => flickerLevel(t, { rate: MAX_FLICKER_HZ, depth: 0.6 }));
    expect(fast).toEqual(capped);
  });
  it("stays in [0, 1] with missing or bad params", () => {
    fc.assert(fc.property(fc.double({ noNaN: false }), fc.anything(), (t, p) => {
      const v = flickerLevel(t, (p && typeof p === "object" ? p : {}) as { rate?: number; depth?: number });
      return v >= 0 && v <= 1;
    }));
  });
});

describe("a single flash lasts at most 150 ms (FRIGHT-R5.3)", () => {
  it("clampFlashMs never returns more than MAX_FLASH_MS, and flashDurationOk agrees", () => {
    fc.assert(fc.property(fc.double({ min: -100, max: 100000, noNaN: true }), (ms) => {
      const c = clampFlashMs(ms);
      return c >= 0 && c <= MAX_FLASH_MS && flashDurationOk(ms) === (ms >= 0 && ms <= MAX_FLASH_MS);
    }));
    expect(MAX_FLASH_MS).toBe(150);
    expect(clampFlashMs(Number.NaN)).toBe(0);
  });
});

describe("clips that flash", () => {
  const CFG = { clipMaxBytes: 1000000, clipMaxSeconds: 6 };
  const CLIP = { src: "./art/c.webm", poster: "./art/c.webp", bytes: 1000, durationSec: 3, loop: true, maskedByLamp: true, beat: 2, flashes: true, flashMs: 100 };
  it("are accepted only with a declared rate strictly under 3 per second", () => {
    fc.assert(fc.property(fc.double({ min: -10, max: 30, noNaN: true }), (rate) => {
      return clipValid({ ...CLIP, flashRatePerSec: rate }, CFG) === (rate >= 0 && rate < 3) && flashRateSafe(rate) === (rate >= 0 && rate < 3);
    }));
  });
});
