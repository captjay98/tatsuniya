// READ 6.1. Property READ-P24. Requirements READ-R12.1, READ-R12.3, READ-R12.5.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { firstBeatPath, idleSweep, createIdleTimer } from "../../src/stage/lamp-motion.js";

const inUnit = (p: { x: number; y: number }) => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;

describe("READ-P24 lamp motion", () => {
  it("firstBeatPath stays in [0,1]^2 for any time", () => {
    fc.assert(fc.property(fc.double({ min: -100, max: 1e5, noNaN: true }), (t) => { expect(inUnit(firstBeatPath(t))).toBe(true); }));
  });
  it("idleSweep stays in [0,1]^2 and inside the bounds", () => {
    fc.assert(
      fc.property(
        fc.double({ min: -100, max: 1e5, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (t, a, b, c, d) => {
          const bounds = { x0: Math.min(a, b), x1: Math.max(a, b), y0: Math.min(c, d), y1: Math.max(c, d) };
          const p = idleSweep(t, bounds);
          expect(inUnit(p)).toBe(true);
          expect(p.x).toBeGreaterThanOrEqual(bounds.x0 - 1e-9);
          expect(p.x).toBeLessThanOrEqual(bounds.x1 + 1e-9);
          expect(p.y).toBeGreaterThanOrEqual(bounds.y0 - 1e-9);
          expect(p.y).toBeLessThanOrEqual(bounds.y1 + 1e-9);
        },
      ),
    );
  });
  it("the sweep starts only after idleSweepSeconds without input and stops on the next input", () => {
    const timer = createIdleTimer({ idleSweepSeconds: 4 });
    timer.input(10);
    expect(timer.sweeping(13.9)).toBe(false);
    expect(timer.sweeping(14)).toBe(true);
    timer.input(15);
    expect(timer.sweeping(15.1)).toBe(false);
    expect(timer.sweeping(19)).toBe(true);
  });
  it("defaults to 4 seconds", () => {
    const timer = createIdleTimer();
    timer.input(0);
    expect(timer.sweeping(3.99)).toBe(false);
    expect(timer.sweeping(4)).toBe(true);
  });
  it("under reduced motion neither drift nor sweep runs", () => {
    const timer = createIdleTimer({ idleSweepSeconds: 1, reducedMotion: true });
    timer.input(0);
    expect(timer.sweeping(100)).toBe(false);
    expect(timer.drifting(0)).toBe(false);
  });
  it("an untouched stage still sweeps once idleSweepSeconds have passed since start()", () => {
    const timer = createIdleTimer({ idleSweepSeconds: 4 });
    expect(timer.sweeping(100)).toBe(false); // never started: no clock to measure from
    timer.start(10);
    expect(timer.sweeping(13.9)).toBe(false);
    expect(timer.sweeping(14)).toBe(true);
    timer.input(14.5);
    expect(timer.sweeping(15)).toBe(false);
  });
  it("the first-beat drift ends at the first input", () => {
    const timer = createIdleTimer();
    expect(timer.drifting(0)).toBe(true);
    timer.input(1);
    expect(timer.drifting(2)).toBe(false);
  });
});
