// @vitest-environment jsdom
// Review SF-B (2.8): one bed owns the sound. The ambient layer (audio.js) shares the new bed's AudioContext and no longer
// plays its own wind (FRIGHT-R4.2, R10.3); the whole reader makes one AudioContext once sound is on.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHauntedAudio } from "../../src/stage/audio.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

let made = 0;
const closed: unknown[] = [];
const winds: number[] = [];
function node(): any {
  const target: any = { gain: { value: 1, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }, frequency: { value: 0, setValueAtTime() {}, setTargetAtTime() {} }, pan: { value: 0 }, Q: { value: 0 }, connect() {}, disconnect() {}, start() {}, stop() {} };
  return new Proxy(target, { get: (t, p) => (p in t ? t[p] : p === "then" ? undefined : () => node()), set: (t, p, v) => { t[p] = v; return true; } });
}
class Ctx {
  currentTime = 0; state = "running"; sampleRate = 8000; destination = node();
  constructor() { made++; }
  createGain() { const n = node(); winds.push(0); return n; }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return node(); } createBiquadFilter() { return node(); } createOscillator() { return node(); }
  createStereoPanner() { return node(); } createConvolver() { return node(); } createAnalyser() { return node(); } createDynamicsCompressor() { return node(); } createDelay() { return node(); }
  resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); }
  close() { closed.push(this); return Promise.resolve(); }
}
beforeEach(() => { made = 0; closed.length = 0; winds.length = 0; installBrowserStubs(); (window as any).AudioContext = Ctx; localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

describe("the ambient layer shares the bed's context", () => {
  it("builds no context of its own, and does not close the shared one", () => {
    const shared = new Ctx();
    made = 0;
    const a = createHauntedAudio({ context: () => shared as unknown as AudioContext, bed: false });
    a.setEnabled(true);
    expect(made).toBe(0);
    a.destroy();
    expect(closed).not.toContain(shared);
  });
  it("with bed: false its wind gain is 0", () => {
    const shared = new Ctx();
    const gains: any[] = [];
    shared.createGain = () => { const n = node(); gains.push(n); return n; };
    createHauntedAudio({ context: () => shared as any, bed: false }).setEnabled(true);
    expect(gains.some((g) => g.gain.value === 0)).toBe(true);
  });
});

describe("the whole reader makes one AudioContext once sound is on", () => {
  it("counts one after the first gesture with sound wanted", async () => {
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "fulldark", sound: true });
    await h.ready;
    expect(made).toBe(0);
    document.dispatchEvent(new Event("pointerdown"));
    h.goTo(1);
    expect(made).toBe(1);
    h.destroy();
  });
});
