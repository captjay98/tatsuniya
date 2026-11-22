// READ 1.1. Properties READ-P4 (pins never leave the viewport) and READ-P5 (clamp is idempotent).
// Requirements READ-R3.1, READ-R3.2, READ-R3.5. Seeded: fast-check prints the seed on failure.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { clampPin, coverCrop, plateToView } from "../../src/stage/stage.js";

const PLATE = { w: 1376, h: 768 };

const arbCase = fc.record({
  viewW: fc.integer({ min: 320, max: 1920 }),
  viewH: fc.integer({ min: 480, max: 1200 }),
  pinW: fc.integer({ min: 40, max: 320 }),
  pinH: fc.integer({ min: 30, max: 80 }),
  px: fc.double({ min: -2000, max: 4000, noNaN: true }),
  py: fc.double({ min: -2000, max: 4000, noNaN: true }),
  minY: fc.integer({ min: 0, max: 120 }),
  bottom: fc.integer({ min: 100, max: 400 }),
});

type Case = { viewW: number; viewH: number; pinW: number; pinH: number; px: number; py: number; minY: number; bottom: number };
const setup = (c: Case) => {
  const view = { w: c.viewW, h: c.viewH };
  const safe = { minY: c.minY, maxY: c.viewH - c.bottom };
  const halfW = Math.ceil(c.pinW / 2) + 8;
  const halfH = Math.ceil(c.pinH / 2) + 4;
  // A pin wider than the viewport minus both 8 px gutters cannot fit; CSS caps pin width, so those cases are not generated.
  const fitsX = 2 * halfW <= c.viewW;
  const fitsY = safe.maxY - safe.minY >= 2 * halfH;
  return { view, safe, halfW, halfH, fitsX, fitsY };
};

describe("READ-P4 clampPin keeps pins in the viewport", () => {
  it("box inside [8, W-8] horizontally and inside the safe band vertically", () => {
    fc.assert(
      fc.property(arbCase, (c) => {
        const s = setup(c);
        fc.pre(s.fitsX && s.fitsY);
        const r = clampPin(c.px, c.py, c.pinW, c.pinH, s.view, s.safe);
        expect(r.px - Math.ceil(c.pinW / 2)).toBeGreaterThanOrEqual(8);
        expect(r.px + Math.ceil(c.pinW / 2)).toBeLessThanOrEqual(c.viewW - 8);
        expect(r.py - Math.ceil(c.pinH / 2)).toBeGreaterThanOrEqual(s.safe.minY);
        expect(r.py + Math.ceil(c.pinH / 2)).toBeLessThanOrEqual(s.safe.maxY);
      }),
    );
  });

  it("is the identity when the unclamped pin already fits", () => {
    fc.assert(
      fc.property(arbCase, fc.double({ min: 0, max: 1, noNaN: true }), fc.double({ min: 0, max: 1, noNaN: true }), (c, u, v) => {
        const s = setup(c);
        fc.pre(s.fitsX && s.fitsY);
        const px = s.halfW + u * (c.viewW - 2 * s.halfW);
        const py = s.safe.minY + s.halfH + v * (s.safe.maxY - s.safe.minY - 2 * s.halfH);
        expect(clampPin(px, py, c.pinW, c.pinH, s.view, s.safe)).toEqual({ px, py });
      }),
    );
  });

  it("READ-R3.5: falls back to 180 x 38 when the pin has no measured size", () => {
    const view = { w: 360, h: 800 };
    const safe = { minY: 68, maxY: 600 };
    const unmeasured = clampPin(-50, -50, 0, 0, view, safe);
    expect(unmeasured).toEqual(clampPin(-50, -50, 180, 38, view, safe));
    expect(unmeasured.px).toBe(Math.ceil(180 / 2) + 8);
    expect(unmeasured.py).toBe(68 + Math.ceil(38 / 2) + 4);
  });

  it("an inverted safe band collapses to minY (maxY = max(minY, ...))", () => {
    const r = clampPin(100, 900, 100, 40, { w: 360, h: 800 }, { minY: 68, maxY: 80 });
    expect(r.py).toBe(68 + Math.ceil(40 / 2) + 4);
  });
});

describe("READ-P5 clampPin is idempotent", () => {
  it("clampPin(clampPin(p)) equals clampPin(p)", () => {
    fc.assert(
      fc.property(arbCase, (c) => {
        const s = setup(c);
        const once = clampPin(c.px, c.py, c.pinW, c.pinH, s.view, s.safe);
        expect(clampPin(once.px, once.py, c.pinW, c.pinH, s.view, s.safe)).toEqual(once);
      }),
    );
  });
});

describe("coverCrop and plateToView (docs/interfaces.md section 5)", () => {
  const arbCrop = fc.record({
    viewW: fc.integer({ min: 320, max: 1920 }),
    viewH: fc.integer({ min: 480, max: 1200 }),
    fx: fc.double({ min: 0, max: 1, noNaN: true }),
    fy: fc.double({ min: 0, max: 1, noNaN: true }),
    zoom: fc.double({ min: 1, max: 1.6, noNaN: true }),
  });

  it("covers the whole viewport: the drawn plate is never smaller than the view", () => {
    fc.assert(
      fc.property(arbCrop, (c) => {
        const view = { w: c.viewW, h: c.viewH };
        const crop = coverCrop(PLATE, view, [c.fx, c.fy], c.zoom);
        expect(PLATE.w * crop.scale).toBeGreaterThanOrEqual(view.w - 1e-6);
        expect(PLATE.h * crop.scale).toBeGreaterThanOrEqual(view.h - 1e-6);
      }),
    );
  });

  it("scale grows with zoom and plateToView maps plate fractions through the crop", () => {
    const view = { w: 360, h: 800 };
    const a = coverCrop(PLATE, view, [0.5, 0.5], 1);
    const b = coverCrop(PLATE, view, [0.5, 0.5], 1.5);
    expect(b.scale).toBeGreaterThan(a.scale);
    const p = plateToView({ x: 0.25, y: 0.75 }, a, PLATE);
    expect(p.px).toBeCloseTo(a.offsetX + 0.25 * PLATE.w * a.scale, 6);
    expect(p.py).toBeCloseTo(a.offsetY + 0.75 * PLATE.h * a.scale, 6);
  });

  it("a centred focus at zoom 1 keeps the plate centre at the view centre", () => {
    const view = { w: 360, h: 800 };
    const crop = coverCrop(PLATE, view, [0.5, 0.5], 1);
    const c = plateToView({ x: 0.5, y: 0.5 }, crop, PLATE);
    expect(c.px).toBeCloseTo(view.w / 2, 6);
    expect(c.py).toBeCloseTo(view.h / 2, 6);
  });
});
