// MKT 4.1 (MKT-R2.1, MKT-R2.2; MKT-P4). The hero lamp is never lost.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { lampPosition, LAMP_MODES, type LampMode } from "../../src/lib/marketing/lamp-position";

const num = fc.double({ min: -1e4, max: 1e4, noNaN: true });
const anyNum = fc.oneof(num, fc.constantFrom(NaN, Infinity, -Infinity));
const mode = fc.constantFrom(...LAMP_MODES);
const bounds = fc.record({ x0: num, y0: num, w: fc.double({ min: 0, max: 2000, noNaN: true }), h: fc.double({ min: 0, max: 2000, noNaN: true }) })
  .map(({ x0, y0, w, h }) => ({ x0, y0, x1: x0 + w, y1: y0 + h }));
const input = fc.option(fc.record({ x: anyNum, y: anyNum }), { nil: null });
const inside = (p: { x: number; y: number }, b: { x0: number; y0: number; x1: number; y1: number }) =>
  Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= b.x0 - 1e-9 && p.x <= b.x1 + 1e-9 && p.y >= b.y0 - 1e-9 && p.y <= b.y1 + 1e-9;

describe("MKT-P4 lampPosition", () => {
  it("has the four modes", () => { expect([...LAMP_MODES]).toEqual(["idle-drift", "hint", "idle-sweep", "user-control"]); });

  it("stays inside the bounds for any time, mode, input (even NaN) and bounds", () => {
    fc.assert(fc.property(anyNum, mode, input, bounds, (t, m, i, b) => { expect(inside(lampPosition(t, m, i, b), b)).toBe(true); }));
  });

  it("stays inside a 360x640 stage in every mode", () => {
    const b = { x0: 0, y0: 0, x1: 360, y1: 640 };
    fc.assert(fc.property(num, mode, input, (t, m, i) => { expect(inside(lampPosition(t, m, i, b), b)).toBe(true); }));
  });

  it("moves on its own with no input in the three automatic modes", () => {
    const b = { x0: 0, y0: 0, x1: 360, y1: 640 };
    for (const m of ["idle-drift", "hint", "idle-sweep"] as LampMode[]) {
      fc.assert(fc.property(fc.double({ min: 1, max: 600, noNaN: true }), (t) => {
        const a = lampPosition(t, m, null, b), c = lampPosition(t + 0.5, m, null, b);
        expect(a.x !== c.x || a.y !== c.y).toBe(true);
      }));
    }
  });

  it("an input takes control: user-control returns the input, clamped, whatever the time", () => {
    fc.assert(fc.property(num, bounds, fc.record({ x: num, y: num }), (t, b, i) => {
      const p = lampPosition(t, "user-control", i, b);
      expect(p.x).toBe(Math.min(b.x1, Math.max(b.x0, i.x)));
      expect(p.y).toBe(Math.min(b.y1, Math.max(b.y0, i.y)));
    }));
  });

  it("user-control without an input holds still at the centre", () => {
    const b = { x0: 0, y0: 0, x1: 360, y1: 640 };
    expect(lampPosition(5, "user-control", null, b)).toEqual({ x: 180, y: 320 });
    expect(lampPosition(50, "user-control", null, b)).toEqual({ x: 180, y: 320 });
  });

  it("is pure: the same arguments give the same point", () => {
    const b = { x0: 0, y0: 0, x1: 360, y1: 640 };
    fc.assert(fc.property(num, mode, input, (t, m, i) => { expect(lampPosition(t, m, i, b)).toEqual(lampPosition(t, m, i, b)); }));
  });
});

describe("review N-2: overflowing bounds still give a finite point", () => {
  it("returns finite numbers for bounds near the double limit, in every mode", () => {
    const big = { x0: 1e308, y0: -1.7e308, x1: 1.7e308, y1: 1.7e308 };
    for (const m of LAMP_MODES) {
      for (const inp of [null, { x: 1, y: 2 }]) {
        const p = lampPosition(3, m as LampMode, inp, big);
        expect(Number.isFinite(p.x), `${m} x`).toBe(true);
        expect(Number.isFinite(p.y), `${m} y`).toBe(true);
      }
    }
  });
});
