// @vitest-environment jsdom
// Review round 2 of 2.8, 2.9 (FRIGHT-R10.5, R5.1, R5.2, R10.4). B-2 (the sound switch must not silence the voice),
// S-1 (a deferred cue never sounds after the reader calmed down or left the beat), S-2 (a Gentle and a Reduced Motion
// check that can fail), S-3 (a visible stand-in for every peak kind with sound off).
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHauntedAudio } from "../../src/stage/audio.js";
import { createSoundFirst } from "../../src/stage/sound-first.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const mem = () => { const m = new Map<string, string>(); return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) }; };
const prm = () => ({ value: 1, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
const nd = (x: Record<string, unknown> = {}): any => ({ connect() {}, disconnect() {}, start() {}, stop() {}, ...x });
let panners = 0;
class Ctx {
  state = "running"; currentTime = 1; sampleRate = 8000; destination = nd(); suspended = 0;
  createGain() { return nd({ gain: prm() }); }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return nd({ buffer: null, loop: false }); }
  createBiquadFilter() { return nd({ frequency: prm(), Q: prm(), type: "lowpass" }); }
  createOscillator() { return nd({ frequency: prm(), type: "sine" }); }
  createStereoPanner() { panners++; return nd({ pan: { value: 0 } }); }
  createConvolver() { return nd(); } createAnalyser() { return nd(); } createDynamicsCompressor() { return nd({ threshold: prm(), ratio: prm() }); } createDelay() { return nd({ delayTime: prm() }); }
  resume() { this.state = "running"; return Promise.resolve(); }
  suspend() { this.suspended++; this.state = "suspended"; return Promise.resolve(); }
  close() { return Promise.resolve(); }
}
beforeEach(() => { panners = 0; installBrowserStubs(); (window as any).AudioContext = Ctx; localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

describe("B-2: the sound switch leaves a borrowed context running (FRIGHT-R10.5)", () => {
  it("does not suspend a shared AudioContext when the ambient layer is turned off", () => {
    const shared = new Ctx();
    const a = createHauntedAudio({ context: () => shared as any, bed: false });
    a.setEnabled(true);
    a.setEnabled(false);
    expect(shared.suspended).toBe(0);
    expect(shared.state).toBe("running");
    a.destroy();
  });
  it("still suspends a context it made itself", () => {
    let own: Ctx | null = null;
    (window as any).AudioContext = class extends Ctx { constructor() { super(); own = this; } };
    const a = createHauntedAudio({ bed: false });
    a.setEnabled(true);
    a.setEnabled(false);
    expect(own!.suspended).toBe(1);
    a.destroy();
  });
});

describe("S-1: a deferred peak cue is dropped when the reader calms down or leaves (FRIGHT-R5.1, R5.2)", () => {
  const held = () => {
    vi.useFakeTimers();
    const sf = createSoundFirst({ AudioContextCtor: Ctx as any, store: mem(), cfg: { heartbeat: { minBpm: 50, maxBpm: 140 } } });
    sf.start();
    sf.hold(900);
    expect(sf.playPeak({ beat: 5, kind: "creature", score: 4 }, { mode: "fulldark", soundOn: true }).deferred).toBe(true);
    return sf;
  };
  it("stop() clears the waiting cue", () => {
    const sf = held();
    sf.stop();
    vi.advanceTimersByTime(1000);
    expect(panners).toBe(0);
  });
  it("cancelPending() clears the waiting cue (beat change, Gentle, Reduced Motion)", () => {
    const sf = held();
    sf.cancelPending();
    vi.advanceTimersByTime(1000);
    expect(panners).toBe(0);
  });
});

describe("S-2: the creature canvas goes when the level drops to Gentle or Reduced Motion turns on", () => {
  const taleWith = (events: object[]) => {
    const t: any = demoTale();
    t.fright.events = events;
    t.scenes.lair.atlas = { src: "./art/creatures/test-atlas.webp", frames: 8, cols: 4, frameW: 64, frameH: 64, fps: 6, stillFrame: 0, revealInLampOnly: true };
    t.fright.budget = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };
    return t;
  };
  const drawn = async (tale: any, o: Record<string, unknown> = {}) => {
    const h = mountStage(host(), tale, { skipGate: true, frightMode: "fulldark", ...o });
    await h.ready;
    h.goTo(3);
    await vi.waitFor(() => expect(document.querySelector("canvas.creature-25d")).not.toBeNull());
    return h;
  };
  it("Gentle removes a canvas that is on the stage", async () => {
    const h = await drawn(taleWith([{ beat: 4, kind: "creature", score: 3 }]));
    h.setSettings({ frightMode: "gentle" });
    expect(document.querySelector("canvas.creature-25d")).toBeNull();
    h.destroy();
  });
  it("Reduced Motion removes a canvas that is on the stage", async () => {
    const h = await drawn(taleWith([{ beat: 4, kind: "creature", score: 3 }]));
    h.setSettings({ reducedMotion: true });
    expect(document.querySelector("canvas.creature-25d")).toBeNull();
    h.destroy();
  });
});

describe("S-3: with sound off, text and still peaks have a visible stand-in (FRIGHT-R10.4)", () => {
  const css = readFileSync("src/stage/reader.css", "utf8");
  for (const kind of ["lamp", "text", "still"]) {
    it(`styles data-counterpart="${kind}" and switches it off for Reduced Motion and Gentle`, () => {
      const rules = css.split("}").filter((r) => r.includes(`data-counterpart="${kind}"`));
      expect(rules.length).toBeGreaterThan(0);
      expect(rules.some((r) => r.includes(":not([data-reduced-motion=\"true\"])") && r.includes(":not([data-fright=\"gentle\"])"))).toBe(true);
    });
  }
});
