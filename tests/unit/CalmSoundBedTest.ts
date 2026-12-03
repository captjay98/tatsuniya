// @vitest-environment jsdom
// Owner review of commit 0588994 (3 Dec 2026): the ambience was piercing (4.3-4.8 kHz sine crickets, raw sawtooth buzzers, a
// metronomic 66->100 Hz bloop). The reader bed and the marketing hero bed are now: a sub-bass room drone (46 Hz + 48.2 Hz beating,
// lowpass under 150 Hz), a soft breathing Harmattan wind (bandpass 320-500 Hz), a dark bowed-cello minor-second swell (lowpass under
// 240 Hz) and sparse, irregular, muffled deep thumps (lowpass about 100 Hz). WebAudio only. In the reader the bed ducks to 30-40 percent
// while the narration voice plays.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAudioBed } from "../../src/stage/audio-bed.js";
import { createHeroSound, HERO_SOUND_CAP } from "../../src/lib/marketing/hero-sound";

type N = { id: number; kind: string; type?: string; to: N[]; freq: number[]; starts: number[]; gainCalls: Array<[string, number]> };
function graph() {
  const nodes: N[] = [];
  const mk = (kind: string): N => { const n: N = { id: nodes.length + 1, kind, to: [], freq: [], starts: [], gainCalls: [] }; nodes.push(n); return n; };
  const wrap = (n: N) => {
    const freq = new Proxy({ value: 0 }, {
      get: (t, k: string) => (k === "value" ? t.value : (...a: unknown[]) => { if (typeof a[0] === "number") n.freq.push(a[0]); }),
      set: (t, k: string, v) => { if (k === "value") n.freq.push(v as number); (t as Record<string, unknown>)[k] = v; return true; },
    });
    const gain = new Proxy({ value: 0 }, {
      get: (t, k: string) => (k === "value" ? t.value : (...a: unknown[]) => { if (typeof a[0] === "number") n.gainCalls.push([k, a[0]]); }),
      set: (t, k: string, v) => { if (k === "value") n.gainCalls.push(["value", v as number]); (t as Record<string, unknown>)[k] = v; return true; },
    });
    const q = new Proxy({ value: 0 }, { get: (t, k: string) => (k === "value" ? t.value : () => {}), set: () => true });
    return new Proxy({ n, frequency: freq, gain, Q: q, buffer: null, loop: false, connect(d: { n?: N }) { if (d?.n && typeof d.n === "object") n.to.push(d.n); }, disconnect() {}, start() { n.starts.push(Date.now()); }, stop() {} } as Record<string, unknown>, {
      set: (t, k: string, v) => { t[k] = v; if (k === "type") n.type = v as string; return true; },
    });
  };
  class Ctx {
    currentTime = 5; sampleRate = 8000; state = "running"; destination = { n: mk("destination") };
    resume() { return Promise.resolve(); } close() { return Promise.resolve(); }
    createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
    createGain() { return wrap(mk("gain")); }
    createBufferSource() { return wrap(mk("buffer")); }
    createBiquadFilter() { const w = wrap(mk("filter")); (w as Record<string, unknown>).type = "lowpass"; return w; }
    createOscillator() { const w = wrap(mk("osc")); (w as Record<string, unknown>).type = "sine"; return w; }
    createDynamicsCompressor() { return wrap(mk("comp")); }
  }
  /** Every node reachable from `n`, following connect() edges. */
  const reach = (n: N, seen = new Set<N>()): N[] => { for (const d of n.to) if (!seen.has(d)) { seen.add(d); reach(d, seen); } return [...seen]; };
  return { Ctx: Ctx as never, nodes, reach };
}
const setReduced = (v: boolean) => Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: (q: string) => ({ matches: v && q.includes("prefers-reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} }) });
beforeEach(() => { vi.useFakeTimers(); setReduced(false); document.documentElement.removeAttribute("data-reduced-motion"); });
afterEach(() => { vi.useRealTimers(); document.documentElement.removeAttribute("data-reduced-motion"); });

const near = (v: number, target: number, tol = 0.6) => Math.abs(v - target) <= tol;

type Run = { g: ReturnType<typeof graph>; stop: () => void };
const readerRun = (): Run & { bed: ReturnType<typeof createAudioBed> } => {
  const g = graph();
  const bed = createAudioBed({ AudioContextCtor: g.Ctx });
  expect(bed.start()).toBe(true);
  bed.setDread(0.9);
  vi.advanceTimersByTime(60_000);
  return { g, bed, stop: () => bed.destroy() };
};
const heroRun = (): Run => {
  const g = graph();
  const s = createHeroSound({ AudioContextCtor: g.Ctx });
  expect(s.start()).toBe(true);
  vi.advanceTimersByTime(90_000);
  return { g, stop: () => s.destroy() };
};

for (const [name, run] of [["reader bed", readerRun], ["hero bed", heroRun]] as const) {
  describe(`${name}: calm night ambience`, () => {
    it("no oscillator is ever set above 1 kHz (no cricket beeps)", () => {
      const r = run();
      for (const n of r.g.nodes.filter((x) => x.kind === "osc")) for (const f of n.freq) expect(f).toBeLessThanOrEqual(1000);
      r.stop();
    });

    it("every sawtooth or square oscillator reaches a lowpass filter at or under 240 Hz", () => {
      const r = run();
      const raw = r.g.nodes.filter((x) => x.kind === "osc" && (x.type === "sawtooth" || x.type === "square"));
      for (const o of raw) {
        const lows = r.g.reach(o).filter((x) => x.kind === "filter" && x.type === "lowpass");
        expect(lows.length).toBeGreaterThan(0);
        expect(Math.min(...lows.map((l) => l.freq[0] ?? Infinity))).toBeLessThanOrEqual(240);
      }
      r.stop();
    });

    it("has a sub-bass drone: 46 Hz and 48.2 Hz oscillators beating, through a lowpass under 150 Hz", () => {
      const r = run();
      const oscs = r.g.nodes.filter((x) => x.kind === "osc");
      const a = oscs.find((o) => near(o.freq[0] ?? 0, 46));
      const b = oscs.find((o) => near(o.freq[0] ?? 0, 48.2));
      expect(a).toBeTruthy(); expect(b).toBeTruthy();
      for (const o of [a!, b!]) {
        const lows = r.g.reach(o).filter((x) => x.kind === "filter" && x.type === "lowpass");
        expect(lows.some((l) => (l.freq[0] ?? 999) < 150)).toBe(true);
      }
      r.stop();
    });

    it("has a Harmattan wind: noise through a bandpass between 320 and 500 Hz", () => {
      const r = run();
      const bp = r.g.nodes.filter((x) => x.kind === "filter" && x.type === "bandpass");
      expect(bp.length).toBeGreaterThan(0);
      for (const f of bp) expect(f.freq[0]).toBeGreaterThanOrEqual(320), expect(f.freq[0]).toBeLessThanOrEqual(500);
      const noise = r.g.nodes.filter((x) => x.kind === "buffer");
      expect(noise.some((s) => r.g.reach(s).some((x) => bp.includes(x)))).toBe(true);
      r.stop();
    });

    it("has a bowed-cello minor-second swell: two low oscillators 16:15 apart under a lowpass below 240 Hz", () => {
      const r = run();
      const lows = r.g.nodes.filter((x) => x.kind === "filter" && x.type === "lowpass" && (x.freq[0] ?? 999) < 240 && (x.freq[0] ?? 0) > 150);
      expect(lows.length).toBeGreaterThan(0);
      const feeders = r.g.nodes.filter((x) => x.kind === "osc" && r.g.reach(x).some((y) => lows.includes(y)));
      const hz = feeders.map((o) => o.freq[0] ?? 0).filter((v) => v > 50 && v < 240).sort((p, q) => p - q);
      expect(hz.length).toBeGreaterThanOrEqual(2);
      expect(hz.slice(1).some((v, i) => Math.abs(v / (hz[i] as number) - 16 / 15) < 0.01)).toBe(true);
      r.stop();
    });

    it("thumps are muffled (lowpass about 100 Hz), sparse and irregular, not metronomic", () => {
      const r = run();
      const muf = r.g.nodes.filter((x) => x.kind === "filter" && x.type === "lowpass" && near(x.freq[0] ?? 0, 100, 25));
      expect(muf.length).toBeGreaterThan(0);
      const thumps = r.g.nodes.filter((x) => x.kind === "osc" && x.starts.length && r.g.reach(x).some((y) => muf.includes(y)) && (x.freq[0] ?? 0) > 49 && (x.freq[0] ?? 0) <= 100);
      const t = thumps.map((x) => x.starts[0] as number).sort((p, q) => p - q);
      expect(t.length).toBeGreaterThanOrEqual(5);
      expect(t.length).toBeLessThanOrEqual(30); // sparse over the run (60 s or 90 s)
      const gaps = t.slice(1).map((v, i) => v - (t[i] as number)).filter((d) => d > 0);
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(1500);
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeGreaterThan(800);
      r.stop();
    });
  });
}

describe("reader bed ducks under the narration voice", () => {
  const masterTargets = (g: ReturnType<typeof graph>) => g.nodes.find((n) => n.kind === "gain")!.gainCalls.filter(([k]) => k === "setTargetAtTime").map(([, v]) => v);
  it("setDuck(true) takes the bed to 30-40 percent of its level, setDuck(false) restores it", () => {
    const g = graph();
    const bed = createAudioBed({ AudioContextCtor: g.Ctx });
    bed.start();
    bed.setLevel(0.4);
    const full = masterTargets(g).at(-1)!;
    expect(full).toBeCloseTo(0.4, 5);
    bed.setDuck(true);
    const ducked = masterTargets(g).at(-1)!;
    expect(ducked / full).toBeGreaterThanOrEqual(0.3);
    expect(ducked / full).toBeLessThanOrEqual(0.4);
    bed.setLevel(0.2); // a dread change while the voice talks keeps the duck
    expect(masterTargets(g).at(-1)! / 0.2).toBeLessThanOrEqual(0.4);
    bed.setDuck(false);
    expect(masterTargets(g).at(-1)).toBeCloseTo(0.2, 5);
    bed.destroy();
  });
  it("a held silence still wins: ducking does not undo it", () => {
    const g = graph();
    const bed = createAudioBed({ AudioContextCtor: g.Ctx });
    bed.start();
    bed.silence(2000);
    bed.setDuck(true);
    expect(masterTargets(g).at(-1)).toBe(0);
    bed.setDuck(false);
    expect(masterTargets(g).at(-1)).toBe(0);
    bed.destroy();
  });
});

describe("kept contracts", () => {
  it("the hero cap is still 0.2 and the master never exceeds it", () => {
    expect(HERO_SOUND_CAP).toBe(0.2);
    const g = graph();
    const s = createHeroSound({ AudioContextCtor: g.Ctx });
    s.start();
    vi.advanceTimersByTime(30_000);
    const master = g.nodes.find((n) => n.kind === "gain")!;
    for (const [, v] of master.gainCalls) expect(v).toBeLessThanOrEqual(HERO_SOUND_CAP);
    s.destroy();
  });
});
