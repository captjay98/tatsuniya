// FRIGHT 2.1. Property FRIGHT-P6. Requirements FRIGHT-R2.1, FRIGHT-R2.4, FRIGHT-R5.1.
// The frame loop writes `--creep`; with Gentle, reduced motion, a hidden tab or a destroyed stage no frame is requested
// and `--creep` reads 0. Uses a fake requestAnimationFrame so the test drives time.
import { describe, expect, it } from "vitest";
import { createCreepLoop } from "../../src/stage/creep-loop.js";

function rig(over: Record<string, unknown> = {}) {
  const frames = new Map<number, (t: number) => void>();
  let next = 1;
  const props: Record<string, string> = {};
  const inputs = { rate: 0.1, lit: false, reducedMotion: false, hidden: false, ...over };
  const loop = createCreepLoop({
    raf: (fn: (t: number) => void) => { const id = next++; frames.set(id, fn); return id; },
    caf: (id: number) => { frames.delete(id); },
    write: (v: string) => { props["--creep"] = v; },
    inputs: () => inputs,
    cfg: { creepUnlitFactor: 1, creepLitBackoff: 4 },
  });
  const tick = (t: number) => { const f = [...frames.values()]; frames.clear(); f.forEach((fn) => fn(t)); };
  return { loop, frames, props, inputs, tick };
}

describe("FRIGHT-R2.1 the loop writes --creep", () => {
  it("requests a frame on start and raises --creep while unlit", () => {
    const r = rig();
    r.loop.start();
    expect(r.frames.size).toBe(1);
    for (let i = 0; i < 9; i++) r.tick(i * 250);
    expect(Number(r.props["--creep"])).toBeGreaterThan(0.15);
    expect(r.frames.size).toBe(1);
  });
  it("pushes --creep back while the lamp is over the monster", () => {
    const r = rig();
    r.loop.start();
    r.tick(0); r.tick(2000);
    const high = Number(r.props["--creep"]);
    r.inputs.lit = true;
    r.tick(3000);
    expect(Number(r.props["--creep"])).toBeLessThan(high);
  });
  it("never writes outside [0, 1]", () => {
    const r = rig({ rate: 5 });
    r.loop.start();
    r.tick(0);
    for (let i = 1; i < 30; i++) { r.tick(i * 1000); const v = Number(r.props["--creep"]); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
  });
  it("a long gap between frames (a backgrounded tab) is clamped, not a jump", () => {
    const r = rig({ rate: 0.1 });
    r.loop.start();
    r.tick(0);
    r.tick(600_000);
    expect(Number(r.props["--creep"])).toBeLessThan(0.5);
  });
});

describe("FRIGHT-R2.4 and FRIGHT-R5.1 the loop is off when it must be (FRIGHT-P6)", () => {
  for (const [name, patch] of [["Gentle (rate 0)", { rate: 0 }], ["reduced motion", { reducedMotion: true }], ["a hidden tab", { hidden: true }]] as const) {
    it(`${name}: no frame is requested and --creep reads 0`, () => {
      const r = rig(patch);
      r.loop.start();
      expect(r.frames.size).toBe(0);
      expect(r.props["--creep"]).toBe("0");
    });
  }
  it("a loop that is running stops at the next frame when reduced motion turns on, and resets to 0", () => {
    const r = rig();
    r.loop.start();
    r.tick(0); r.tick(3000);
    expect(Number(r.props["--creep"])).toBeGreaterThan(0);
    r.inputs.reducedMotion = true;
    r.tick(4000);
    expect(r.props["--creep"]).toBe("0");
    expect(r.frames.size).toBe(0);
  });
  it("resume() restarts after a hidden tab comes back, from 0", () => {
    const r = rig({ hidden: true });
    r.loop.start();
    expect(r.frames.size).toBe(0);
    r.inputs.hidden = false;
    r.loop.resume();
    expect(r.frames.size).toBe(1);
    r.tick(0); r.tick(1000);
    expect(Number(r.props["--creep"])).toBeGreaterThan(0);
  });
  it("destroy cancels the pending frame, writes 0 and cannot be restarted", () => {
    const r = rig();
    r.loop.start();
    r.tick(0); r.tick(2000);
    r.loop.destroy();
    expect(r.frames.size).toBe(0);
    expect(r.props["--creep"]).toBe("0");
    r.loop.start();
    r.loop.resume();
    expect(r.frames.size).toBe(0);
  });
  it("start twice does not stack two frames", () => {
    const r = rig();
    r.loop.start();
    r.loop.start();
    expect(r.frames.size).toBe(1);
  });
});
