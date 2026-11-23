// FRIGHT 2.4 carry-over (review SF-D). Requirement FRIGHT-R5.3: a single flash lasts at most 150 ms, not configurable upward.
// clipValid and effectValid are the two places a flash can be declared; both must refuse a longer one.
import { describe, expect, it } from "vitest";
import { clipValid } from "../../src/stage/clips.js";
import { effectValid } from "../../src/stage/effects.js";
import { clampFlashMs, flashDurationOk, MAX_FLASH_MS } from "../../src/stage/flash.js";

const CFG = { clipMaxBytes: 2_000_000, clipMaxSeconds: 6 };
const CLIP = { src: "./clips/a.webm", poster: "./clips/a.webp", bytes: 1000, durationSec: 3, loop: true, maskedByLamp: true, beat: 2 };

describe("FRIGHT-R5.3 a single flash is at most 150 ms", () => {
  it("the limit is 150", () => {
    expect(MAX_FLASH_MS).toBe(150);
    expect(flashDurationOk(150)).toBe(true);
    expect(flashDurationOk(151)).toBe(false);
  });

  it("clipValid refuses a declared flash longer than 150 ms, or a non-numeric one", () => {
    expect(clipValid({ ...CLIP, flashes: true, flashRatePerSec: 1, flashMs: 150 }, CFG)).toBe(true);
    expect(clipValid({ ...CLIP, flashes: true, flashRatePerSec: 1, flashMs: 151 }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, flashes: true, flashRatePerSec: 1, flashMs: 400 }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, flashes: true, flashRatePerSec: 1, flashMs: "100" }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, flashes: true, flashRatePerSec: 1, flashMs: -5 }, CFG)).toBe(false);
  });

  it("clipValid refuses a clip that declares flashes but not how long one lasts (review SF-2)", () => {
    expect(clipValid({ ...CLIP, flashes: true, flashRatePerSec: 1 }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, flashes: false }, CFG)).toBe(true);
    expect(clipValid({ ...CLIP }, CFG)).toBe(true);
  });

  it("effectValid refuses an effect that asks for a flash over 150 ms", () => {
    expect(effectValid({ kind: "flicker", ref: "flicker", params: { rate: 1, flashMs: 120 } })).toBe(true);
    expect(effectValid({ kind: "flicker", ref: "flicker", params: { rate: 1, flashMs: 900 } })).toBe(false);
  });

  it("clampFlashMs clamps what is asked for", () => {
    expect(clampFlashMs(900)).toBe(150);
    expect(clampFlashMs(-3)).toBe(0);
    expect(clampFlashMs(Number.NaN)).toBe(0);
  });
});
