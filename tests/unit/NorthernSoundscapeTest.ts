// @vitest-environment jsdom
// The reader's night bed (D41, rewritten on the owner's review of 3 Dec 2026): a sub-bass room drone, a soft breathing Harmattan wind
// that stops when the threat is near, sparse irregular muffled thumps and a dark bowed-cello minor-second swell. All synthesised.
// Nothing before the first tap; the moving voices are off in Gentle and under Reduced Motion (media query and data-reduced-motion);
// the voices stay inside the dread budget (no peak, a slow attack, a ceiling). The filter and frequency facts are in CalmSoundBedTest.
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
    bed.setDread(0.9); bed.setProximity(1); bed.setCalm(false); bed.setDuck(true);
    expect(f.constructed()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("the four voices", () => {
  it("the drone and the wind sound at modest dread, the thumps follow, the cello waits for Full Dark dread (0.5)", () => {
    const { bed } = started(0.3);
    vi.advanceTimersByTime(3000);
    const l = bed.layers();
    expect(l.drone).toBeGreaterThan(0);
    expect(l.wind).toBeGreaterThan(0);
    expect(l.thump).toBeGreaterThan(0);
    expect(l.cello).toBe(0);
    bed.setDread(0.8);
    expect(bed.layers().cello).toBeGreaterThan(0);
  });

  it("the source holds none of the old harsh voices: no cricket, no 4.3-4.8 kHz pitch, no 66 Hz bloop", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../src/stage/audio-bed.js"), "utf8");
    expect(src).not.toMatch(/4300|4780/);
    expect(src).not.toMatch(/setValueAtTime\(66\b/);
    expect(src).not.toMatch(/crickets?\s*:/);
    for (const w of [/drone/i, /harmattan/i, /cello/i, /thump/i]) expect(src).toMatch(w);
  });

  it("a thump sinks in pitch: it ramps the oscillator frequency, sparsely", () => {
    const { f, bed } = started(0.6);
    vi.advanceTimersByTime(30_000);
    const bends = f.rec.filter((r) => r.kind === "osc.freq" && r.fn === "exponentialRampToValueAtTime");
    expect(bends.length).toBeGreaterThan(2);
    expect(bed.layers().hits).toBeGreaterThan(2);
    expect(bed.layers().hits).toBeLessThanOrEqual(12); // sparse: gaps of at least 2 s over 30 s
  });

  it("every thump starts low (at most 100 Hz)", () => {
    const { f } = started(0.3);
    vi.advanceTimersByTime(30_000);
    const starts = f.rec.filter((r) => r.kind === "osc.freq" && r.fn === "setValueAtTime" && (r.args[0] as number) > 49 && (r.args[0] as number) < 400);
    for (const s of starts) expect(s.args[0] as number).toBeLessThanOrEqual(100);
  });

  it("the cello is two voices a minor second apart (ratio 16/15), a low note", () => {
    const { f } = started(0.9);
    const reeds = new Map<number, { type?: string; hz?: number }>();
    for (const r of f.rec) {
      if (r.kind === "osc" && r.fn === "type") reeds.set(r.id, { ...(reeds.get(r.id) ?? {}), type: r.args[0] as string });
      if (r.kind === "osc.freq" && r.fn === "setValueAtTime") reeds.set(r.id, { ...(reeds.get(r.id) ?? {}), hz: r.args[0] as number });
    }
    const cello = [...reeds.values()].filter((o) => o.type === "sawtooth" && o.hz && o.hz < 200);
    expect(cello.length).toBeGreaterThanOrEqual(2);
    const hz = cello.map((o) => o.hz as number).sort((a, b) => a - b);
    expect(hz.slice(1).some((v, i) => Math.abs(v / (hz[i] as number) - 16 / 15) < 0.01)).toBe(true);
  });
});

describe("the wind stops when the threat is near", () => {
  it("setProximity(1) ramps the wind gain to 0 within 30 ms, and a slow return follows", () => {
    const { f, bed } = started(0.3);
    vi.advanceTimersByTime(2000);
    expect(bed.layers().wind).toBeGreaterThan(0);
    const mark = f.rec.length;
    bed.setProximity(1);
    const cut = f.rec.slice(mark).filter((r) => r.kind === "gain.gain" && r.fn === "setTargetAtTime" && r.args[0] === 0);
    expect(cut.length).toBeGreaterThan(0);
    expect(Math.min(...cut.map((r) => r.args[2] as number))).toBeLessThanOrEqual(0.03);
    expect(bed.layers().wind).toBe(0);
    expect(bed.layers().cut).toBe(true);
    const m2 = f.rec.length;
    bed.setProximity(0);
    expect(bed.layers().cut).toBe(false);
    const back = f.rec.slice(m2).filter((r) => r.kind === "gain.gain" && r.fn === "setTargetAtTime" && (r.args[0] as number) > 0);
    expect(back.length).toBeGreaterThan(0);
    expect(Math.min(...back.map((r) => r.args[2] as number))).toBeGreaterThanOrEqual(0.8);
    expect(bed.layers().wind).toBeGreaterThan(0);
  });

  it("a threat that is only somewhat near does not cut it (hysteresis: cut at 0.6, return under 0.4)", () => {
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

describe("Gentle and Reduced Motion switch the moving voices off", () => {
  const silentLayers = (bed: ReturnType<typeof started>["bed"]) => {
    expect(bed.layers()).toMatchObject({ wind: 0, thump: 0, cello: 0 });
  };
  it("setCalm(true) zeroes the voices and schedules no further thump", () => {
    const { bed } = started(0.9);
    vi.advanceTimersByTime(2000);
    bed.setCalm(true);
    silentLayers(bed);
    expect(bed.layers().drone).toBeGreaterThan(0); // the plain low drone stays
    const { hits } = bed.layers();
    vi.advanceTimersByTime(20_000);
    expect(bed.layers().hits).toBe(hits);
    silentLayers(bed);
    bed.setCalm(false);
    vi.advanceTimersByTime(3000);
    expect(bed.layers().thump).toBeGreaterThan(0);
  });
  it("the prefers-reduced-motion media query keeps it calm from the start", () => {
    setReduced(true);
    const { bed } = started(0.9);
    vi.advanceTimersByTime(20_000);
    silentLayers(bed);
    expect(bed.layers().hits).toBe(0);
  });
  it('html[data-reduced-motion="true"] keeps it calm, and a live switch is heard within a quarter second', () => {
    const { bed } = started(0.9);
    vi.advanceTimersByTime(2000);
    expect(bed.layers().thump).toBeGreaterThan(0);
    document.documentElement.setAttribute("data-reduced-motion", "true");
    vi.advanceTimersByTime(300);
    silentLayers(bed);
    const h = bed.layers().hits;
    vi.advanceTimersByTime(20_000);
    expect(bed.layers().hits).toBe(h);
    document.documentElement.setAttribute("data-reduced-motion", "false");
    vi.advanceTimersByTime(1500);
    expect(bed.layers().thump).toBeGreaterThan(0);
  });
  it("a bed started under data-reduced-motion builds the graph but starts no moving voice", () => {
    document.documentElement.setAttribute("data-reduced-motion", "true");
    const { bed } = started(0.9);
    vi.advanceTimersByTime(20_000);
    silentLayers(bed);
  });
});

describe("inside the dread budget", () => {
  it("the cello is capped (0.2 of the bed) and arrives with a slow attack (no peak)", () => {
    const { f, bed } = started(0.1);
    const mark = f.rec.length;
    bed.setDread(1);
    expect(bed.layers().cello).toBeLessThanOrEqual(0.2);
    const ramps = f.rec.slice(mark).filter((r) => r.kind === "gain.gain" && r.fn === "setTargetAtTime" && (r.args[0] as number) > 0);
    expect(ramps.length).toBeGreaterThan(0);
    for (const r of ramps) expect(r.args[2] as number).toBeGreaterThanOrEqual(0.8);
  });
  it("the layers add up to at most 1 before the master, at every dread", () => {
    const { bed } = started(0);
    for (const d of [0, 0.2, 0.5, 0.7, 1]) {
      bed.setDread(d);
      const l = bed.layers();
      expect(l.drone + l.wind + l.thump + l.cello).toBeLessThanOrEqual(1);
    }
  });
  it("a held silence stops thumps, then they come back", () => {
    const { bed } = started(0.6);
    vi.advanceTimersByTime(8000);
    bed.silence(12_000);
    const { hits } = bed.layers();
    vi.advanceTimersByTime(11_000);
    expect(bed.layers().hits).toBe(hits);
    vi.advanceTimersByTime(12_000);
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
    vi.advanceTimersByTime(20_000);
    bed.setProximity(1);
    bed.setCalm(true);
    bed.setDuck(true);
    for (const r of f.rec.filter((r) => r.kind === "gain.gain")) {
      if (r.fn === "set value") expect(r.args[0]).toBe(0);
      if (r.fn === "setTargetAtTime") expect(r.args[2] as number).toBeGreaterThan(0);
    }
  });
});

describe("sound-first passes dread, calm, proximity and the voice duck to the bed", () => {
  it("setDread feeds the voices; setCalm, setProximity and setVoiceActive reach the bed", () => {
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx as never });
    sf.start();
    sf.setDread(0.9);
    vi.advanceTimersByTime(2000);
    expect(sf.bed.layers().cello).toBeGreaterThan(0);
    sf.setProximity(1);
    expect(sf.bed.layers().cut).toBe(true);
    sf.setVoiceActive(true);
    expect(sf.bed.isDucked()).toBe(true);
    sf.setVoiceActive(false);
    expect(sf.bed.isDucked()).toBe(false);
    sf.setVoiceMuted(true);
    sf.setVoiceActive(true); // a muted voice is not heard, so the bed does not duck for it
    expect(sf.bed.isDucked()).toBe(false);
    sf.setCalm(true);
    expect(sf.bed.layers().thump).toBe(0);
    sf.destroy();
  });
});
