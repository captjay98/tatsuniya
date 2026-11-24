// MKT 5.3 (MKT-R3.3, R3.6, R17.1; MKT-P10). Synthesised cues: nothing is built before a press, one peak, bed capped at Night, no files.
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { SOUND_CUES, cueEvents, createTrailerSound, TRAILER_BED_CAP, TRAILER_PEAK_CAP } from "../../src/lib/marketing/trailer-sound";
import { trailerTimeline, calmCut } from "../../src/lib/marketing/trailer-timeline";

const cfg = JSON.parse(readFileSync("config/trailer.json", "utf8"));
const fright = JSON.parse(readFileSync("config/fright.json", "utf8"));

function fakeCtx() {
  const made = { contexts: 0, oscillators: 0, sources: 0, suspends: 0, resumes: 0, closes: 0, masterValues: [] as number[], toDestination: [] as { max: number }[] };
  class Ctx {
    currentTime = 0; sampleRate = 8000; state = "suspended"; destination = { dest: true };
    constructor() { made.contexts += 1; }
    resume() { made.resumes += 1; this.state = "running"; return Promise.resolve(); }
    suspend() { made.suspends += 1; this.state = "suspended"; return Promise.resolve(); }
    close() { made.closes += 1; return Promise.resolve(); }
    createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
    private param(rec: { values: number[] }) {
      const set = (v: number) => { rec.values.push(v); };
      return { value: 0, setTargetAtTime: set, setValueAtTime: set, linearRampToValueAtTime: set, exponentialRampToValueAtTime: set, cancelScheduledValues: () => {} };
    }
    createGain() {
      const rec = { values: [] as number[], max: 0 };
      const p = this.param(rec);
      const node: any = { gain: p, connect: (t: any) => { if (t?.dest) made.toDestination.push({ get max() { return Math.max(0, ...rec.values); } } as any); return t; }, disconnect: () => {}, rec };
      Object.defineProperty(p, "value", { get: () => rec.values.at(-1) ?? 0, set: (v: number) => { rec.values.push(v); } });
      masterRecs.push(rec);
      return node;
    }
    createOscillator() { made.oscillators += 1; return { type: "sine", frequency: this.param({ values: [] }), connect: (t: any) => t, start: () => {}, stop: () => {}, disconnect: () => {} }; }
    createBufferSource() { made.sources += 1; return { buffer: null, loop: false, connect: (t: any) => t, start: () => {}, stop: () => {}, disconnect: () => {} }; }
    createBiquadFilter() { return { type: "lowpass", frequency: this.param({ values: [] }), Q: this.param({ values: [] }), connect: (t: any) => t, disconnect: () => {} }; }
    createStereoPanner() { return { pan: this.param({ values: [] }), connect: (t: any) => t, disconnect: () => {} }; }
  }
  const masterRecs: { values: number[] }[] = [];
  return { Ctx: Ctx as unknown as new () => any, made, masterRecs };
}

describe("MKT-P10 the cue allow-list", () => {
  it("holds exactly the cues the shot list uses, all synthesised", () => {
    const used = new Set<string>(cfg.shots.flatMap((s: any) => s.sound));
    expect(new Set(SOUND_CUES)).toEqual(used);
  });
  it("cueEvents turns the timeline into timed events, one peak, none for silence", () => {
    const t = trailerTimeline(cfg);
    const ev = cueEvents(t);
    expect(ev.filter((e) => e.cue === "peak-sting")).toHaveLength(1);
    expect(ev.some((e) => e.cue === "silence")).toBe(false);
    for (const e of ev) { expect(e.at).toBeGreaterThanOrEqual(0); expect(e.at).toBeLessThanOrEqual(t.seconds); }
    // The held silence: no event starts inside it.
    expect(ev.filter((e) => e.at > t.silence.at + 1e-9 && e.at < t.silence.at + t.silence.dur - 1e-9)).toEqual([]);
    expect(ev.map((e) => e.at)).toEqual([...ev.map((e) => e.at)].sort((a, b) => a - b));
  });
  it("the Calm cut has no peak event", () => {
    expect(cueEvents(calmCut(trailerTimeline(cfg))).some((e) => e.cue === "peak-sting")).toBe(false);
  });
  it("refuses a cue that is not on the list", () => {
    const t = trailerTimeline(cfg);
    expect(() => cueEvents({ ...t, cues: [...t.cues, { shot: "s1", name: "song.mp3", at: 1 }] })).toThrow(/cue/);
  });
});

describe("MKT-R17.1 consent and caps", () => {
  it("the caps are the Night and Full Dark thresholds of config/fright.json, not numbers of our own", () => {
    expect(TRAILER_BED_CAP).toBe(fright.levelThresholds.night);
    expect(TRAILER_PEAK_CAP).toBe(fright.levelThresholds.fulldark);
  });
  it("builds nothing until start(), then one context", () => {
    const { Ctx, made } = fakeCtx();
    const s = createTrailerSound({ AudioContextCtor: Ctx });
    expect(s.available()).toBe(true);
    expect(made.contexts).toBe(0);
    expect(s.start()).toBe(true);
    expect(made.contexts).toBe(1);
    expect(made.oscillators + made.sources).toBe(0);
    s.destroy();
  });
  it("is unavailable without WebAudio and start() says so", () => {
    const s = createTrailerSound({ AudioContextCtor: undefined });
    expect(s.available()).toBe(false);
    expect(s.start()).toBe(false);
  });
  it("play() schedules the whole film: bed master at the Night cap, exactly one other path to the output for the peak, at most the Full Dark cap", () => {
    const { Ctx, made } = fakeCtx();
    const s = createTrailerSound({ AudioContextCtor: Ctx });
    s.start();
    s.play(trailerTimeline(cfg));
    expect(made.oscillators + made.sources).toBeGreaterThan(20);
    const outs = made.toDestination.map((o) => o.max);
    expect(outs).toHaveLength(2); // the bed master and the peak path
    expect(Math.min(...outs)).toBeLessThanOrEqual(TRAILER_BED_CAP + 1e-9);
    expect(Math.max(...outs)).toBeLessThanOrEqual(TRAILER_PEAK_CAP + 1e-9);
    s.destroy();
  });
  it("a Calm play has no peak path at all and stays under the Night cap", () => {
    const { Ctx, made } = fakeCtx();
    const s = createTrailerSound({ AudioContextCtor: Ctx });
    s.start();
    s.play(calmCut(trailerTimeline(cfg)));
    const outs = made.toDestination.map((o) => o.max);
    expect(outs).toHaveLength(1);
    expect(outs[0]).toBeLessThanOrEqual(TRAILER_BED_CAP + 1e-9);
    s.destroy();
  });
  it("pause suspends the clock and resume continues it; stop and destroy close it", () => {
    const { Ctx, made } = fakeCtx();
    const s = createTrailerSound({ AudioContextCtor: Ctx });
    s.start(); s.play(trailerTimeline(cfg));
    s.pause(); expect(made.suspends).toBe(1);
    s.resume(); expect(made.resumes).toBeGreaterThanOrEqual(2);
    s.destroy(); expect(made.closes).toBe(1);
  });
  it("makes no network request and no Audio element", () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    const A = vi.fn(); vi.stubGlobal("Audio", A);
    const { Ctx } = fakeCtx();
    const s = createTrailerSound({ AudioContextCtor: Ctx });
    s.start(); s.play(trailerTimeline(cfg)); s.destroy();
    expect(f).not.toHaveBeenCalled();
    expect(A).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
