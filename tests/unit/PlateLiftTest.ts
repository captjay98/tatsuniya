import { describe, expect, it } from "vitest";
import { coverCrop, plateLift } from "../../src/stage/geometry.js";

// auta-dodo r5 F3: on a portrait phone the cover-fit plate fills the full height, so artFocus[1] had no vertical slack and
// figures in the lower half of the plate sat behind the caption. plateLift() moves the stage up so the focus point sits in
// the clear band between the header and the HUD, never so far that the plate's bottom edge shows above the opaque HUD.
const plate = { w: 1376, h: 768 };
const phone = { w: 360, h: 800 };
const band = { top: 48, bottom: 420 };

describe("plateLift (F3)", () => {
  it("is 0 on a landscape view", () => {
    expect(plateLift(plate, { w: 1440, h: 900 }, [0.5, 0.7], 1, { top: 64, bottom: 600 })).toBe(0);
  });

  it("puts a low focus point at the centre of the clear band on a portrait phone", () => {
    const f: [number, number] = [0.4, 0.6];
    const lift = plateLift(plate, phone, f, 1, band);
    expect(lift).toBeGreaterThan(0);
    const c = coverCrop(plate, phone, f, 1);
    const y = c.offsetY + f[1] * plate.h * c.scale - lift;
    expect(Math.abs(y - (band.top + band.bottom) / 2)).toBeLessThan(1);
  });

  it("never lifts a high focus point (no negative lift)", () => {
    expect(plateLift(plate, phone, [0.5, 0.1], 1, band)).toBe(0);
  });

  it("is capped so the plate's bottom edge stays inside the lower, opaque part of the HUD", () => {
    const lift = plateLift(plate, phone, [0.5, 1], 1, band);
    const c = coverCrop(plate, phone, [0.5, 1], 1);
    const bottom = c.offsetY + plate.h * c.scale - lift;
    expect(bottom).toBeGreaterThanOrEqual(band.bottom + 0.4 * (phone.h - band.bottom) - 0.5);
  });

  it("returns 0 for a missing or empty band", () => {
    expect(plateLift(plate, phone, [0.5, 0.7], 1, { top: 0, bottom: 0 })).toBe(0);
  });
});
