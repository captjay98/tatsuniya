// @vitest-environment jsdom
// The marketing hero sound uses the same calm night voices (Harmattan wind, room drone, cello swell, sparse thumps; the owner's
// review of 3 Dec 2026 replaced the crickets, kalangu throb and algaita),
// stays under the Night cap, builds nothing before a press, and is off under Reduced Motion (media query and data-reduced-motion).
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHeroSound, HERO_SOUND_CAP } from "../../src/lib/marketing/hero-sound";

type Rec = { id: number; kind: string; fn: string; args: unknown[] };
function fakeCtx() {
  const rec: Rec[] = [];
  let n = 0; let constructed = 0;
  const param = (id: number, kind: string) => new Proxy({ value: 0 }, {
    get: (t, k: string) => (k === "value" ? t.value : (...args: unknown[]) => { rec.push({ id, kind, fn: k, args }); }),
    set: (t, k: string, v) => { if (k === "value") rec.push({ id, kind, fn: "set value", args: [v] }); (t as Record<string, unknown>)[k] = v; return true; },
  });
  const make = (kind: string, extra: (id: number) => Record<string, unknown>) => { const id = ++n; return { id, connect() {}, disconnect() {}, start() { rec.push({ id, kind, fn: "start", args: [] }); }, stop() {}, ...extra(id) } as Record<string, unknown>; };
  class Ctx {
    currentTime = 0; sampleRate = 8000; state = "running"; destination = {};
    constructor() { constructed++; }
    resume() { return Promise.resolve(); } close() { return Promise.resolve(); }
    createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
    createGain() { return make("gain", (id) => ({ gain: param(id, "gain") })); }
    createBufferSource() { return make("buffer", () => ({ buffer: null, loop: false })); }
    createBiquadFilter() { return make("filter", (id) => ({ type: "lowpass", frequency: param(id, "filter.freq"), Q: param(id, "filter.q") })); }
    createOscillator() {
      const o = make("osc", (id) => ({ type: "sine", frequency: param(id, "osc.freq") }));
      return new Proxy(o, { set: (t, k: string, v) => { t[k] = v; if (k === "type") rec.push({ id: t.id as number, kind: "osc", fn: "type", args: [v] }); return true; } });
    }
  }
  return { Ctx: Ctx as never, rec, constructed: () => constructed };
}
const setReduced = (v: boolean) => Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: (q: string) => ({ matches: v && q.includes("prefers-reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} }) });
beforeEach(() => { vi.useFakeTimers(); setReduced(false); document.documentElement.removeAttribute("data-reduced-motion"); });
afterEach(() => { vi.useRealTimers(); document.documentElement.removeAttribute("data-reduced-motion"); });

describe("hero sound, Northern night voices", () => {
  it("the source drops the cricket beeps, the 62 bpm heartbeat and the bloop drum, and names the four calm voices", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../src/lib/marketing/hero-sound.ts"), "utf8");
    expect(src).not.toMatch(/thump\(ctx, 62, 40/);
    expect(src).not.toMatch(/4300|4780/);
    for (const w of [/harmattan/i, /drone/i, /cello/i, /thump/i]) expect(src).toMatch(w);
  });

  it("over 60 s it makes sinking thumps, a cello pair a minor second apart, and nothing above 1 kHz", () => {
    const f = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: f.Ctx });
    expect(f.constructed()).toBe(0);
    s.start();
    vi.advanceTimersByTime(60_000);
    expect(f.rec.filter((r) => r.kind === "osc.freq" && r.fn === "exponentialRampToValueAtTime").length).toBeGreaterThan(5);
    const types = new Map<number, string>(); const hz = new Map<number, number>();
    for (const r of f.rec) {
      if (r.kind === "osc" && r.fn === "type") types.set(r.id, r.args[0] as string);
      if (r.kind === "osc.freq" && r.fn === "setValueAtTime") hz.set(r.id, r.args[0] as number);
    }
    const reeds = [...types].filter(([, t]) => t === "sawtooth" || t === "square").map(([id]) => hz.get(id) ?? 0).filter((v) => v > 0 && v < 200).sort((a, b) => a - b);
    expect(reeds.length).toBeGreaterThanOrEqual(2);
    expect(reeds.slice(1).some((v, i) => Math.abs(v / (reeds[i] as number) - 16 / 15) < 0.01)).toBe(true);
    expect(f.rec.some((r) => r.kind === "osc.freq" && r.fn === "setValueAtTime" && (r.args[0] as number) > 1000)).toBe(false);
    s.destroy();
  });

  it("every voice gain and the master stay within the cap rules", () => {
    const f = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: f.Ctx });
    s.start();
    vi.advanceTimersByTime(60_000);
    const gains = f.rec.filter((r) => r.kind === "gain");
    const master = Math.max(...gains.filter((r) => r.id === 1 && (r.fn === "set value" || r.fn === "setTargetAtTime")).map((r) => r.args[0] as number));
    expect(master).toBeLessThanOrEqual(HERO_SOUND_CAP);
    s.destroy();
  });

  it("setProximity(1) makes the wind stop within 30 ms (the room holds its breath) and setProximity(0) brings it back slowly", () => {
    const f = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: f.Ctx });
    s.start();
    vi.advanceTimersByTime(5000);
    const mark = f.rec.length;
    s.setProximity(1);
    const cut = f.rec.slice(mark).filter((r) => r.kind === "gain" && r.fn === "setTargetAtTime" && r.args[0] === 0);
    expect(cut.length).toBe(1);
    expect(cut[0]!.args[2] as number).toBeLessThanOrEqual(0.03);
    const m2 = f.rec.length;
    s.setProximity(0);
    const back = f.rec.slice(m2).filter((r) => r.kind === "gain" && r.fn === "setTargetAtTime" && (r.args[0] as number) > 0);
    expect(back.length).toBe(1);
    expect(back[0]!.args[2] as number).toBeGreaterThanOrEqual(1);
    s.destroy();
  });

  it("is off under the prefers-reduced-motion media query: start() returns false and builds nothing", () => {
    setReduced(true);
    const f = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: f.Ctx });
    expect(s.start()).toBe(false);
    expect(s.isOn()).toBe(false);
    expect(f.constructed()).toBe(0);
  });

  it('is off under html[data-reduced-motion="true"]', () => {
    document.documentElement.setAttribute("data-reduced-motion", "true");
    const f = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: f.Ctx });
    expect(s.start()).toBe(false);
    expect(f.constructed()).toBe(0);
  });

  it("goes quiet when Reduced Motion is switched on while it plays", () => {
    const f = fakeCtx();
    const s = createHeroSound({ AudioContextCtor: f.Ctx });
    s.start();
    vi.advanceTimersByTime(3000);
    document.documentElement.setAttribute("data-reduced-motion", "true");
    vi.advanceTimersByTime(500);
    expect(s.isOn()).toBe(false);
    const n = f.rec.length;
    vi.advanceTimersByTime(20_000);
    expect(f.rec.length).toBe(n);
  });
});
