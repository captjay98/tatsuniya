// @vitest-environment jsdom
// D41 (25 Nov 2026): the Northern Nigerian night soundscape. Harmattan dry wind, bush crickets that cut dead silent when the
// threat is near, a distant pitch-bending kalangu/ganga low throb and a low minor-second algaita reed groan, all synthesised.
// Nothing before the first tap; every new voice is off in Gentle and under Reduced Motion (media query and data-reduced-motion);
// the voices stay inside the dread budget (no peak, a slow attack, a ceiling).
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAudioBed } from "../../src/stage/audio-bed.js";
import { createSoundFirst } from "../../src/stage/sound-first.js";

type Rec = { id: number; kind: string; type?: string; fn: string; args: unknown[] };
function fakeCtx() {
  const rec: Rec[] = [];
  let n = 0;
  let constructed = 0;
  const param = (id: number, kind: string, label: string) => new Proxy({ value: 0 }, {
    get: (t, k: string) => (k === "value" ? t.value : (...args: unknown[]) => { rec.push({ id, kind: `${kind}.${label}`, fn: k, args }); }),
    set: (t, k: string, v) => { if (k === "value") rec.push({ id, kind: `${kind}.${label}`, fn: "set value", args: [v] }); (t as Record<string, unknown>)[k] = v; return true; },
  });
  const make = (kind: string, extra: (id: number) => Record<string, unknown> = () => ({})) => {
    const id = ++n;
    const o: Record<string, unknown> = { id, kind, connect() {}, disconnect() {}, start() { rec.push({ id, kind, fn: "start", args: [] }); }, stop() {}, ...extra(id) };
    return o;
  };
  class Ctx {
    state = "running"; currentTime = 10; sampleRate = 8000; destination = {};
    constructor() { constructed++; }
    createGain() { return make("gain", (id) => ({ gain: param(id, "gain", "gain") })); }
    createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { return make("buffer", () => ({ buffer: null, loop: false })); }
    createBiquadFilter() { return make("filter", (id) => ({ frequency: param(id, "filter", "freq"), Q: param(id, "filter", "q"), type: "lowpass" })); }
    createOscillator() {
      const o = make("osc", (id) => ({ frequency: param(id, "osc", "freq"), type: "sine" }));
      return new Proxy(o, { set: (t, k: string, v) => { t[k] = v; if (k === "type") rec.push({ id: t.id as number, kind: "osc", fn: "type", args: [v] }); return true; } });
    }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
  }
  return { Ctx, rec, constructed: () => constructed };
}

const setReduced = (v: boolean) => {
  Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: (q: string) => ({ matches: v && q.includes("prefers-reduced-motion"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) });
};
beforeEach(() => { vi.useFakeTimers(); setReduced(false); document.documentElement.removeAttribute("data-reduced-motion"); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.documentElement.removeAttribute("data-reduced-motion"); });

const started = (dread = 0.3) => {
  const f = fakeCtx();
  const bed = createAudioBed({ AudioContextCtor: f.Ctx as never });
  expect(bed.start()).toBe(true);
  bed.setDread(dread);
  return { f, bed };
};

describe("nothing before the first tap", () => {
  it("making the bed builds no AudioContext and schedules nothing", () => {
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx as never });
    vi.advanceTimersByTime(10_000);
    expect(f.constructed()).toBe(0);
    expect(f.rec).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
    bed.setDread(0.9); bed.setProximity(1); bed.setCalm(false);
    expect(f.constructed()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("the four voices", () => {
  it("wind, crickets and the drum sound at modest dread; the algaita waits for Full Dark dread (0.5)", () => {
    const { bed } = started(0.3);
    vi.advanceTimersByTime(3000);
    const l = bed.layers();
    expect(l.wind).toBeGreaterThan(0);
    expect(l.crickets).toBeGreaterThan(0);
    expect(l.drum).toBeGreaterThan(0);
    expect(l.algaita).toBe(0);
    bed.setDread(0.8);
    expect(bed.layers().algaita).toBeGreaterThan(0);
  });

  it("no sine drone and no plain heartbeat: the source holds no 52 Hz drone", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../src/stage/audio-bed.js"), "utf8");
    expect(src).not.toMatch(/setValueAtTime\(52\b/);
    expect(src).not.toMatch(/drone/i);
    expect(src).toMatch(/kalangu/i);
    expect(src).toMatch(/algaita/i);
    expect(src).toMatch(/harmattan/i);
  });

  it("the drum bends its pitch: a membrane hit ramps the oscillator frequency", () => {
    const { f, bed } = started(0.6);
    vi.advanceTimersByTime(4000);
    const bends = f.rec.filter((r) => r.kind === "osc.freq" && (r.fn === "exponentialRampToValueAtTime" || r.fn === "linearRampToValueAtTime"));
    expect(bends.length).toBeGreaterThan(2);
    expect(bed.layers().hits).toBeGreaterThan(2);
  });

  it("the drum throb is low (every hit starts below 140 Hz) and slower than the old heartbeat at low dread", () => {
    const { f, bed } = started(0.3);
    vi.advanceTimersByTime(10_000);
    const starts = f.rec.filter((r) => r.kind === "osc.freq" && r.fn === "setValueAtTime" && (r.args[0] as number) > 40 && (r.args[0] as number) < 400);
    for (const s of starts) expect(s.args[0] as number).toBeLessThanOrEqual(140);
    expect(bed.layers().hits).toBeLessThanOrEqual(14); // at most about 84 hits a minute counting the pair
  });

  it("the algaita is two reeds a minor second apart (ratio 16/15), a low note, and rises slowly", () => {
    const { f, bed } = started(0.2);
    const before = f.rec.length;
    bed.setDread(0.9);
    const reeds = new Map<number, { type?: string; hz?: number }>();
    for (const r of f.rec) {
      if (r.kind === "osc" && r.fn === "type") reeds.set(r.id, { ...(reeds.get(r.id) ?? {}), type: r.args[0] as string });
      if (r.kind === "osc.freq" && r.fn === "setValueAtTime") reeds.set(r.id, { ...(reeds.get(r.id) ?? {}), hz: r.args[0] as number });
    }
    const reed = [...reeds.values()].filter((o) => (o.type === "sawtooth" || o.type === "square") && o.hz && o.hz < 200);
    expect(reed.length).toBeGreaterThanOrEqual(2);
    const hz = reed.map((o) => o.hz as number).sort((a, b) => a - b);
    const ratios = hz.slice(1).map((v, i) => v / (hz[i] as number));
    expect(ratios.some((r) => Math.abs(r - 16 / 15) < 0.01)).toBe(true);
    expect(f.rec.length).toBeGreaterThan(before);
  });
});

describe("crickets cut dead silent on proximity", () => {
  it("setProximity(1) ramps the cricket gain to 0 within 30 ms, stops chirping, and a slow return follows", () => {
    const { f, bed } = started(0.3);
    vi.advanceTimersByTime(2000);
    expect(bed.layers().crickets).toBeGreaterThan(0);
    const mark = f.rec.length;
    bed.setProximity(1);
    const cut = f.rec.slice(mark).filter((r) => r.kind === "gain.gain" && r.fn === "setTargetAtTime" && r.args[0] === 0);
    expect(cut.length).toBeGreaterThan(0);
    expect(Math.min(...cut.map((r) => r.args[2] as number))).toBeLessThanOrEqual(0.03);
    expect(bed.layers().crickets).toBe(0);
    expect(bed.layers().cut).toBe(true);
    const chirps = bed.layers().chirps;
    vi.advanceTimersByTime(5000);
    expect(bed.layers().chirps).toBe(chirps); // dead silent: no chirp is scheduled while cut
    const m2 = f.rec.length;
    bed.setProximity(0);
    expect(bed.layers().cut).toBe(false);
    const back = f.rec.slice(m2).filter((r) => r.kind === "gain.gain" && r.fn === "setTargetAtTime" && (r.args[0] as number) > 0);
    expect(back.length).toBeGreaterThan(0);
    expect(Math.min(...back.map((r) => r.args[2] as number))).toBeGreaterThanOrEqual(0.8);
    vi.advanceTimersByTime(3000);
    expect(bed.layers().chirps).toBeGreaterThan(chirps);
  });

  it("a threat that is only somewhat near does not cut them (hysteresis: cut at 0.6, return under 0.4)", () => {
    const { bed } = started(0.3);
    bed.setProximity(0.5);
    expect(bed.layers().cut).toBe(false);
    bed.setProximity(0.7);
    expect(bed.layers().cut).toBe(true);
    bed.setProximity(0.5);
    expect(bed.layers().cut).toBe(true);
    bed.setProximity(0.3);
    expect(bed.layers().cut).toBe(false);
  });
});

describe("Gentle and Reduced Motion switch the whole soundscape off", () => {
  const silentLayers = (bed: ReturnType<typeof started>["bed"]) => {
    const l = bed.layers();
    expect(l).toMatchObject({ crickets: 0, drum: 0, algaita: 0, gusts: 0 });
  };
  it("setCalm(true) zeroes the voices and schedules no further hit or chirp", () => {
    const { bed } = started(0.9);
    vi.advanceTimersByTime(2000);
    bed.setCalm(true);
    silentLayers(bed);
    const { hits, chirps } = bed.layers();
    vi.advanceTimersByTime(6000);
    expect(bed.layers().hits).toBe(hits);
    expect(bed.layers().chirps).toBe(chirps);
    silentLayers(bed);
    bed.setCalm(false);
    vi.advanceTimersByTime(3000);
    expect(bed.layers().drum).toBeGreaterThan(0);
  });
  it("the prefers-reduced-motion media query keeps it calm from the start", () => {
    setReduced(true);
    const { bed } = started(0.9);
    vi.advanceTimersByTime(4000);
    silentLayers(bed);
    expect(bed.layers().hits).toBe(0);
    expect(bed.layers().chirps).toBe(0);
  });
  it('html[data-reduced-motion="true"] keeps it calm, and a live switch is heard within a quarter second', () => {
    const { bed } = started(0.9);
    vi.advanceTimersByTime(2000);
    expect(bed.layers().drum).toBeGreaterThan(0);
    document.documentElement.setAttribute("data-reduced-motion", "true");
    vi.advanceTimersByTime(300);
    silentLayers(bed);
    const h = bed.layers().hits;
    vi.advanceTimersByTime(4000);
    expect(bed.layers().hits).toBe(h);
    document.documentElement.setAttribute("data-reduced-motion", "false");
    vi.advanceTimersByTime(1500);
    expect(bed.layers().drum).toBeGreaterThan(0);
  });
  it("a bed started under data-reduced-motion builds the graph but starts no voice", () => {
    document.documentElement.setAttribute("data-reduced-motion", "true");
    const { bed } = started(0.9);
    vi.advanceTimersByTime(4000);
    silentLayers(bed);
  });
});

describe("inside the dread budget", () => {
  it("the algaita is capped (0.2 of the bed) and arrives with a slow attack (no peak)", () => {
    const { f, bed } = started(0.1);
    const mark = f.rec.length;
    bed.setDread(1);
    expect(bed.layers().algaita).toBeLessThanOrEqual(0.2);
    const ramps = f.rec.slice(mark).filter((r) => r.kind === "gain.gain" && r.fn === "setTargetAtTime" && (r.args[0] as number) > 0);
    expect(ramps.length).toBeGreaterThan(0);
    for (const r of ramps) expect(r.args[2] as number).toBeGreaterThanOrEqual(0.8);
  });
  it("the layers add up to at most 1 before the master, at every dread", () => {
    const { bed } = started(0);
    for (const d of [0, 0.2, 0.5, 0.7, 1]) {
      bed.setDread(d);
      const l = bed.layers();
      expect(l.wind + l.crickets + l.drum + l.algaita).toBeLessThanOrEqual(1);
    }
  });
  it("a held silence stops hits and chirps, then they come back", () => {
    const { bed } = started(0.6);
    vi.advanceTimersByTime(1500);
    bed.silence(3000);
    const { hits, chirps } = bed.layers();
    vi.advanceTimersByTime(2500);
    expect(bed.layers().hits).toBe(hits);
    expect(bed.layers().chirps).toBe(chirps);
    vi.advanceTimersByTime(3000);
    expect(bed.layers().hits).toBeGreaterThan(hits);
  });
  it("stop() and destroy() end every timer", () => {
    const { bed } = started(0.6);
    vi.advanceTimersByTime(1000);
    bed.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
  it("no gain is ever set to a non-zero value directly (always a ramp), and no ramp has a zero time constant", () => {
    const { f, bed } = started(0.9);
    vi.advanceTimersByTime(8000);
    bed.setProximity(1);
    bed.setCalm(true);
    for (const r of f.rec.filter((r) => r.kind === "gain.gain")) {
      if (r.fn === "set value") expect(r.args[0]).toBe(0);
      if (r.fn === "setTargetAtTime") expect(r.args[2] as number).toBeGreaterThan(0);
    }
  });
});

describe("sound-first passes dread, calm and proximity to the bed", () => {
  it("setDread feeds the voices; setCalm and setProximity reach the bed", () => {
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx as never });
    sf.start();
    sf.setDread(0.9);
    vi.advanceTimersByTime(2000);
    expect(sf.bed.layers().algaita).toBeGreaterThan(0);
    sf.setProximity(1);
    expect(sf.bed.layers().cut).toBe(true);
    sf.setCalm(true);
    expect(sf.bed.layers().drum).toBe(0);
    sf.destroy();
  });
});
