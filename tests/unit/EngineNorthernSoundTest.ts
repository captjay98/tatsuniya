// @vitest-environment jsdom
// D41 wiring: the reader hands Gentle and Reduced Motion to the bed, so no drum throb or cricket chirp is scheduled there.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

let signature = 0; // the bed's own pitches: the 66 Hz kalangu membrane and the 4300 Hz cricket cluster
function node(): any {
  const param = () => new Proxy({ value: 0 }, { get: (t: any, k: string) => (k === "value" ? t.value : (...a: number[]) => { if (k === "setValueAtTime" && (a[0] === 66 || a[0] === 4300)) signature++; }), set: (t: any, k, v) => { t[k] = v; return true; } });
  const target: any = { gain: param(), frequency: param(), pan: param(), Q: param(), connect() {}, disconnect() {}, start() {}, stop() {} };
  return new Proxy(target, { get: (t, p) => (p in t ? t[p] : p === "then" ? undefined : () => node()), set: (t, p, v) => { t[p] = v; return true; } });
}
class Ctx {
  currentTime = 0; state = "running"; sampleRate = 8000; destination = node();
  createGain() { return node(); }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return node(); } createBiquadFilter() { return node(); } createOscillator() { return node(); }
  createStereoPanner() { return node(); } createConvolver() { return node(); } createAnalyser() { return node(); } createDynamicsCompressor() { return node(); } createDelay() { return node(); }
  resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); }
}
beforeEach(() => { signature = 0; vi.useFakeTimers(); installBrowserStubs(); (window as any).AudioContext = Ctx; localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const run = async (frightMode: string, reducedMotion = false) => {
  const h = mountStage(host(), demoTale(), { skipGate: true, frightMode, sound: true, reducedMotion });
  await vi.advanceTimersByTimeAsync(0);
  await h.ready;
  document.dispatchEvent(new Event("pointerdown"));
  h.goTo(3);
  const before = signature;
  await vi.advanceTimersByTimeAsync(8000);
  const out = signature - before;
  h.destroy();
  return out;
};

describe("the reader and the Northern night voices", () => {
  it("the ambient layer, with the bed in charge, plays no periodic heartbeat of its own", async () => {
    const { createHauntedAudio } = await import("../../src/stage/audio.js");
    const hits: number[] = [];
    const shared: any = new Ctx();
    shared.createOscillator = () => { const n = node(); n.frequency = { value: 0, setValueAtTime: (v: number) => { hits.push(v); }, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }; return n; };
    const a = createHauntedAudio({ context: () => shared, bed: false });
    a.setEnabled(true);
    a.setTension(0.9);
    await vi.advanceTimersByTimeAsync(6000);
    expect(hits.filter((v) => v >= 100 && v <= 150)).toEqual([]);
    a.destroy();
  });

  it("Full Dark: after the first tap the cricket chirps and the drum are scheduled", async () => {
    const r = await run("fulldark");
    expect(r).toBeGreaterThan(0);
  });
  it("Gentle: nothing is scheduled by the bed", async () => {
    const r = await run("gentle");
    expect(r).toBe(0);
  });
  it("Reduced Motion forces Gentle: nothing is scheduled by the bed", async () => {
    const r = await run("fulldark", true);
    expect(r).toBe(0);
  });
});
