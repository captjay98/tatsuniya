// READ 7.4. Property READ-P30. Requirements READ-R17.2, READ-R17.3.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { placeMenu } from "../../src/stage/place-menu.js";

type R = { x: number; y: number; w: number; h: number };
const hit = (a: R, b: R) => a.h > 0 && b.h > 0 && a.w > 0 && b.w > 0 && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const views = [
  { w: 360, h: 640, top: 56, bottom: 56 },
  { w: 360, h: 800, top: 56, bottom: 56 },
  { w: 390, h: 844, top: 56, bottom: 56 },
  { w: 1440, h: 900, top: 56, bottom: 72 },
];

describe("READ-P30 placeMenu", () => {
  it("never intersects a caption rect and stays inside the view", () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...views),
        fc.record({ w: fc.integer({ min: 160, max: 260 }), h: fc.integer({ min: 120, max: 400 }) }),
        fc.array(fc.record({ fx: fc.double({ min: 0, max: 0.5, noNaN: true }), fw: fc.double({ min: 0.4, max: 1, noNaN: true }), fy: fc.double({ min: 0, max: 1, noNaN: true }), fh: fc.double({ min: 0, max: 0.3, noNaN: true }) }), { maxLength: 2 }),
        (view, menu, caps) => {
          const captions: R[] = caps.map((c) => ({ x: Math.round(c.fx * view.w), w: Math.round(Math.min(c.fw, 1 - c.fx) * view.w), y: Math.round(view.top + c.fy * (view.h - view.top - view.bottom) * 0.7), h: Math.round(c.fh * view.h) }));
          const r = placeMenu(menu, captions, view);
          expect(r.w).toBeLessThanOrEqual(menu.w);
          expect(r.x).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w).toBeLessThanOrEqual(view.w);
          expect(r.y).toBeGreaterThanOrEqual(0);
          expect(r.y + r.h).toBeLessThanOrEqual(view.h);
          if (r.h > 0) for (const c of captions) expect(hit(r, c)).toBe(false);
        },
      ),
    );
  });
  it("prefers the top right when it is free", () => {
    const r = placeMenu({ w: 200, h: 200 }, [], views[1]!);
    expect(r.x + r.w).toBeLessThanOrEqual(360);
    expect(r.h).toBe(200);
    expect(r.y).toBe(56);
  });
  it("moves above the player bar when captions occupy the top", () => {
    const r = placeMenu({ w: 200, h: 200 }, [{ x: 0, y: 56, w: 360, h: 300 }], views[1]!);
    expect(r.y).toBeGreaterThanOrEqual(356);
    expect(r.h).toBe(200);
  });
  it("shrinks (internal scroll) when no band is tall enough", () => {
    const r = placeMenu({ w: 200, h: 700 }, [{ x: 0, y: 300, w: 360, h: 100 }], views[1]!);
    expect(r.h).toBeLessThan(700);
    expect(r.h).toBeGreaterThan(0);
  });
});
