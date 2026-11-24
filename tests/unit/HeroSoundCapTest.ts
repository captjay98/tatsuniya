// MKT 4.4 (MKT-R2.4, MKT-R17.1; MKT-P6, MKT-P38). The hero sound bed is opt-in, capped at the Night level, and has no peak.
import { describe, expect, it, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHeroSound, HERO_SOUND_CAP } from "../../src/lib/marketing/hero-sound";

type Param = { value: number; setTargetAtTime: (v: number) => void; setValueAtTime: (v: number) => void; linearRampToValueAtTime: (v: number) => void; exponentialRampToValueAtTime: (v: number) => void; cancelScheduledValues: () => void };

/** A recording stand-in for AudioContext: every gain value ever set is kept, per gain node. */
function fakeCtx() {
  const made = { contexts: 0, gains: [] as { values: number[] }[], oscillators: 0, sources: 0 };
  class Ctx {
    currentTime = 0; sampleRate = 8000; state = "suspended"; destination = {};
    constructor() { made.contexts += 1; }
    resume() { this.state = "running"; return Promise.resolve(); }
    close() { this.state = "closed"; return Promise.resolve(); }
    createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
    private param(rec: { values: number[] }, init = 1): Param {
      // The WebAudio default (1) is not a value the code set; the master is set to 0 before it is connected, so only set values count.
      const set = (v: number) => { rec.values.push(v); };
      return { value: init, setTargetAtTime: set, setValueAtTime: set, linearRampToValueAtTime: set, exponentialRampToValueAtTime: set, cancelScheduledValues: () => {} };
    }
    createGain() {
      const rec = { values: [] as number[] };
      made.gains.push(rec);
      const gain = this.param(rec);
      Object.defineProperty(gain, "value", { get: () => rec.values[rec.values.length - 1] ?? 1, set: (v: number) => { rec.values.push(v); } });
      return { gain, connect: () => ({}), disconnect: () => {} };
    }
    createOscillator() { made.oscillators += 1; return { type: "sine", frequency: this.param({ values: [] }), connect: () => ({}), start: () => {}, stop: () => {}, disconnect: () => {} }; }
    createBufferSource() { made.sources += 1; return { buffer: null, loop: false, connect: () => ({}), start: () => {}, stop: () => {}, disconnect: () => {} }; }
    createBiquadFilter() { return { type: "lowpass", frequency: this.param({ values: [] }), Q: this.param({ values: [] }), connect: () => ({}), disconnect: () => {} }; }
  }
  return { Ctx: Ctx as unknown as new () => unknown, made };
}

afterEach(() => { vi.useRealTimers(); });

describe("HeroSound cap and consent", () => {
  it("the cap is the Night threshold of config/fright.json (0.2), not a number of our own", () => {
    const fright = JSON.parse(readFileSync("config/fright.json", "utf8"));
    expect(HERO_SOUND_CAP).toBe(fright.levelThresholds.night);
    expect(HERO_SOUND_CAP).toBeLessThanOrEqual(fright.levelThresholds.fulldark);
  });

  it("builds nothing until start() is called (no AudioContext on load)", () => {
    const { Ctx, made } = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: Ctx as never });
    expect(s.isOn()).toBe(false);
    expect(made.contexts).toBe(0);
    s.start();
    expect(made.contexts).toBe(1);
    expect(s.isOn()).toBe(true);
    s.destroy();
  });

  it("reports itself unavailable when WebAudio is missing, and start() does nothing", () => {
    const s = createHeroSound({ AudioContextCtor: undefined });
    expect(s.available()).toBe(false);
    expect(s.start()).toBe(false);
    expect(s.isOn()).toBe(false);
  });

  it("the master gain never exceeds the cap and no voice gain exceeds 1, over 60 seconds of heartbeat, breath and footsteps", () => {
    vi.useFakeTimers();
    const { Ctx, made } = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: Ctx as never });
    s.start();
    vi.advanceTimersByTime(60_000);
    const all = made.gains.flatMap((g) => g.values);
    expect(all.length).toBeGreaterThan(10);
    expect(Math.max(...all)).toBeLessThanOrEqual(1);
    // the master is the first gain made and the last stage before the destination: it carries the cap
    expect(Math.max(...made.gains[0]!.values)).toBeLessThanOrEqual(HERO_SOUND_CAP);
    for (const v of all) expect(Number.isFinite(v) && v >= 0).toBe(true);
    s.destroy();
  });

  it("the voices cannot add up above 1 before the master: the distinct voice peaks sum to at most 1 (review S-2)", () => {
    vi.useFakeTimers();
    const { Ctx, made } = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: Ctx as never });
    s.start();
    vi.advanceTimersByTime(60_000);
    const peaks = new Set(made.gains.slice(1).map((g) => Math.max(...g.values).toFixed(4)));
    expect(peaks.size).toBeGreaterThanOrEqual(3);
    const sum = [...peaks].reduce((a, p) => a + Number(p), 0);
    expect(sum).toBeLessThanOrEqual(1.0001);
    s.destroy();
  });

  it("an attempt to raise the level above the cap is clamped (no peak)", () => {
    const { Ctx, made } = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: Ctx as never, cap: 5 });
    s.start();
    expect(Math.max(...made.gains[0]!.values)).toBeLessThanOrEqual(HERO_SOUND_CAP);
    s.destroy();
  });

  it("stop() ramps to silence and ends the timers; destroy() closes the context", () => {
    vi.useFakeTimers();
    const { Ctx, made } = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: Ctx as never });
    s.start();
    s.stop();
    expect(s.isOn()).toBe(false);
    expect(made.gains[0]!.values.at(-1)).toBe(0);
    const before = made.oscillators + made.sources;
    vi.advanceTimersByTime(30_000);
    expect(made.oscillators + made.sources).toBe(before);
    s.destroy();
  });

  it("never touches navigator.vibrate", () => {
    const vib = vi.fn();
    vi.stubGlobal("navigator", { vibrate: vib });
    const { Ctx } = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: Ctx as never });
    s.start();
    s.stop();
    s.destroy();
    expect(vib).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
