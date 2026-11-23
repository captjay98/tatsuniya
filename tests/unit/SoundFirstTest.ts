// @vitest-environment jsdom
// FRIGHT 2.6. Property FRIGHT-P20. Requirements FRIGHT-R10.1 to FRIGHT-R10.6.
// A fake AudioContext with a stereo panner: nothing starts before start(); breath and footsteps are panned toward the
// threat; a held silence mutes the cues and ramps the bed; the voice and the bed are independent; the sound and
// vibration switches persist; every peak kind has a sound component and a non-sound counterpart.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSoundFirst, headphonesPromptNeeded, panFor, peakPlan } from "../../src/stage/sound-first.js";

type Call = { node: string; fn: string; args: unknown[] };
function fakeCtx() {
  const calls: Call[] = [];
  const panners: { pan: { value: number } }[] = [];
  let made = 0;
  const param = (node: string) => new Proxy({ value: 0 }, {
    get: (t, k: string) => (k === "value" ? t.value : (...args: unknown[]) => { calls.push({ node, fn: k, args }); if (k === "setValueAtTime") t.value = args[0] as number; }),
    set: (t, k: string, v) => { (t as Record<string, unknown>)[k] = v; return true; },
  });
  const node = (extra: Record<string, unknown> = {}) => ({ connect() {}, disconnect() {}, start() {}, stop() {}, ...extra });
  class Ctx {
    state = "running"; currentTime = 5; sampleRate = 8000; destination = {};
    constructor() { made++; }
    createGain() { return node({ gain: param("gain") }); }
    createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { return node({ buffer: null, loop: false }); }
    createBiquadFilter() { return node({ frequency: param("f"), Q: param("q"), type: "lowpass" }); }
    createOscillator() { return node({ frequency: param("o"), type: "sine" }); }
    createStereoPanner() { const p = { pan: { value: 0 } }; panners.push(p); return node(p); }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
  }
  return { Ctx, calls, panners, made: () => made };
}
const memStore = () => { const m = new Map<string, string>(); return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v), m }; };
const CFG = { heartbeat: { minBpm: 50, maxBpm: 140 } };

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe("FRIGHT-R10.1 the headphones prompt", () => {
  it("is needed at night and above, never in Gentle, and fails closed on an unknown level", () => {
    expect(headphonesPromptNeeded("night")).toBe(true);
    expect(headphonesPromptNeeded("fulldark")).toBe(true);
    expect(headphonesPromptNeeded("full-dark")).toBe(true);
    expect(headphonesPromptNeeded("nightmare")).toBe(true);
    expect(headphonesPromptNeeded("gentle")).toBe(false);
    expect(headphonesPromptNeeded("bogus")).toBe(false);
  });

  it("starts no audio node before start(): not at creation, not when a cue is asked for", () => {
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG });
    expect(f.made()).toBe(0);
    expect(sf.breath({ pan: 0.5 })).toBe(false);
    expect(sf.footsteps({ pan: -0.5, count: 3 })).toBe(false);
    expect(f.made()).toBe(0);
    expect(sf.start()).toBe(true);
    expect(f.made()).toBe(1);
  });
});

describe("FRIGHT-R10.2 breath and footsteps are panned toward the unseen threat", () => {
  it("panFor puts the sound on the threat's side of the lamp, within [-1, 1]", () => {
    expect(panFor(0.9, 0.5)).toBeGreaterThan(0);
    expect(panFor(0.1, 0.5)).toBeLessThan(0);
    expect(Math.abs(panFor(5, 0))).toBeLessThanOrEqual(1);
    expect(panFor(Number.NaN, 0.5)).toBe(0);
  });

  it("every breath and footstep goes through a stereo panner set to the pan", () => {
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG });
    sf.start();
    expect(sf.breath({ pan: 0.7 })).toBe(true);
    expect(f.panners.length).toBe(1);
    expect(f.panners[0]!.pan.value).toBeCloseTo(0.7);
    expect(sf.footsteps({ pan: -0.6, count: 3 })).toBe(true);
    expect(f.panners.length).toBe(1 + 1);
    expect(f.panners[1]!.pan.value).toBeCloseTo(-0.6);
  });

  it("the heartbeat follows dread from 50 to 140 bpm", () => {
    const sf = createSoundFirst({ AudioContextCtor: fakeCtx().Ctx, store: memStore(), cfg: CFG });
    expect(sf.bpm(0)).toBe(50);
    expect(sf.bpm(1)).toBe(140);
    expect(sf.bpm(2)).toBe(140);
    expect(sf.bpm(Number.NaN)).toBe(50);
  });
});

describe("FRIGHT-R10.3 held silences", () => {
  it("a hold silences the cues and the bed ramps to 0 without a click, then comes back", () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG });
    sf.start();
    sf.hold(900);
    expect(sf.isHeld()).toBe(true);
    expect(sf.breath({ pan: 0 })).toBe(false);
    const ramps = f.calls.filter((c) => c.fn === "setTargetAtTime");
    expect(ramps.some((c) => c.args[0] === 0 && (c.args[2] as number) > 0)).toBe(true);
    vi.advanceTimersByTime(901);
    expect(sf.isHeld()).toBe(false);
    expect(sf.breath({ pan: 0 })).toBe(true);
  });
});

describe("FRIGHT-R10.4 every peak has a sound component and a non-sound counterpart", () => {
  it("covers all six kinds", () => {
    for (const kind of ["sound", "lamp", "text", "creature", "clip", "haptic"]) {
      const p = peakPlan({ beat: 5, kind, score: 4 });
      expect(p.sound, kind).toBeTruthy();
      expect(["lamp", "text", "still"], kind).toContain(p.counterpart);
    }
  });

  it("with sound off the counterpart is still returned; in Gentle or reduced motion no scare cue sounds", () => {
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG });
    sf.start();
    const off = sf.playPeak({ beat: 5, kind: "creature", score: 4 }, { mode: "fulldark", reducedMotion: false, soundOn: false });
    expect(off.played).toBe(false);
    expect(off.counterpart).toBeTruthy();
    const gentle = sf.playPeak({ beat: 5, kind: "creature", score: 4 }, { mode: "gentle", reducedMotion: false, soundOn: true });
    expect(gentle.played).toBe(false);
    const rm = sf.playPeak({ beat: 5, kind: "creature", score: 4 }, { mode: "fulldark", reducedMotion: true, soundOn: true });
    expect(rm.played).toBe(false);
    const on = sf.playPeak({ beat: 5, kind: "creature", score: 4 }, { mode: "fulldark", reducedMotion: false, soundOn: true });
    expect(on.played).toBe(true);
    expect(on.counterpart).toBeTruthy();
  });
});

describe("FRIGHT-R10.5 the voice and the bed are independent", () => {
  it("muting the voice mutes the narration element and keeps the bed; muting the bed zeroes the bed and keeps the voice (review SF-4)", () => {
    const f = fakeCtx();
    const el = { muted: false };
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG, voiceElement: () => el as unknown as HTMLMediaElement });
    sf.start();
    f.calls.length = 0;
    sf.setVoiceMuted(true);
    expect(el.muted).toBe(true);
    expect(f.calls.filter((c) => c.node === "bedgain" || c.fn === "setTargetAtTime").length).toBe(0); // the bed was not touched
    expect(sf.voiceAudible()).toBe(false);
    expect(sf.bedAudible()).toBe(true);
    sf.setVoiceMuted(false);
    expect(el.muted).toBe(false);
    f.calls.length = 0;
    sf.setBedMuted(true);
    expect(el.muted).toBe(false);
    expect(f.calls.some((c) => (c.fn === "setTargetAtTime" || c.fn === "linearRampToValueAtTime" || c.fn === "setValueAtTime") && c.args[0] === 0)).toBe(true);
    expect(sf.bedAudible()).toBe(false);
    expect(sf.voiceAudible()).toBe(true);
  });
});

describe("FRIGHT-R10.6 the sound and vibration switches persist", () => {
  it("are off by default, are written when set, and are read back by a new instance", () => {
    const store = memStore();
    const a = createSoundFirst({ AudioContextCtor: fakeCtx().Ctx, store, cfg: CFG });
    expect(a.prefs()).toEqual({ sound: false, vibration: false });
    a.setSound(true);
    a.setVibration(true);
    const b = createSoundFirst({ AudioContextCtor: fakeCtx().Ctx, store, cfg: CFG });
    expect(b.prefs()).toEqual({ sound: true, vibration: true });
    b.setSound(false);
    expect(createSoundFirst({ AudioContextCtor: fakeCtx().Ctx, store, cfg: CFG }).prefs().sound).toBe(false);
  });

  it("makes no network request", () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    const sf = createSoundFirst({ AudioContextCtor: fakeCtx().Ctx, store: memStore(), cfg: CFG });
    sf.start();
    sf.breath({ pan: 0 });
    sf.footsteps({ pan: 0, count: 2 });
    expect(spy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

// Review SF-A (2.8): a peak that lands on a silence beat plays after the silence, not never (FRIGHT-R10.3).
describe("a peak cue asked for during a held silence plays when the silence ends", () => {
  it("is deferred while held, then sounds once, panned", () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG });
    sf.start();
    sf.hold(900);
    const r = sf.playPeak({ beat: 5, kind: "creature", score: 4 }, { mode: "fulldark", soundOn: true, pan: 0.4 });
    expect(r.played).toBe(false);
    expect(r.deferred).toBe(true);
    expect(f.panners.length).toBe(0);
    vi.advanceTimersByTime(901);
    expect(f.panners.length).toBe(1);
    expect(f.panners[0]?.pan.value).toBeCloseTo(0.4);
  });
  it("is not queued in Gentle, under Reduced Motion or with sound off", () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    const sf = createSoundFirst({ AudioContextCtor: f.Ctx, store: memStore(), cfg: CFG });
    sf.start();
    sf.hold(900);
    for (const o of [{ mode: "gentle", soundOn: true }, { mode: "fulldark", soundOn: true, reducedMotion: true }, { mode: "fulldark", soundOn: false }]) {
      expect(sf.playPeak({ beat: 5, kind: "creature", score: 4 }, o).deferred).toBeFalsy();
    }
    vi.advanceTimersByTime(901);
    expect(f.panners.length).toBe(0);
  });
});
