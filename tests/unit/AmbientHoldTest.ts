// @vitest-environment jsdom
// Review SF-1 (2.5-2.7 batch). FRIGHT-R10.3, FRIGHT-R4.4: a held silence must silence every bed that is playing. The
// older ambient bed (`audio.js`) shares the reader with the new one (`audio-bed.js`), so it needs its own hold().
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHauntedAudio } from "../../src/stage/audio.js";

const gainCalls: { id: number; value: number }[] = [];
let gainCount = 0;
function node(): any {
  const target: any = { gain: { value: 1, setTargetAtTime: () => {}, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, cancelScheduledValues: () => {} } };
  return new Proxy(target, {
    get(t, p) {
      if (p in t) return t[p];
      if (p === "then") return undefined;
      return () => node();
    },
    set(t, p, v) { t[p] = v; return true; },
  });
}
class Ctx {
  currentTime = 0; state = "running"; sampleRate = 44100; destination = node();
  createGain() {
    const id = ++gainCount;
    const n = node();
    n.gain.setTargetAtTime = (value: number) => gainCalls.push({ id, value });
    return n;
  }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  close() { return Promise.resolve(); }
  createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
  createConvolver() { return node(); } createBufferSource() { return node(); } createBiquadFilter() { return node(); }
  createOscillator() { return node(); } createStereoPanner() { return node(); } createPanner() { return node(); }
  createDynamicsCompressor() { return node(); } createAnalyser() { return node(); } createDelay() { return node(); }
}

beforeEach(() => { vi.useFakeTimers(); gainCalls.length = 0; gainCount = 0; (window as any).AudioContext = Ctx; });
afterEach(() => { vi.useRealTimers(); delete (window as any).AudioContext; });

describe("the ambient bed holds a silence", () => {
  it("ramps the master gain to near zero for the hold, then back", () => {
    const a = createHauntedAudio();
    a.setEnabled(true);
    gainCalls.length = 0;
    expect(typeof (a as any).hold).toBe("function");
    (a as any).hold(2000);
    expect(gainCalls.some((c) => c.id === 1 && c.value <= 0.001)).toBe(true);
    gainCalls.length = 0;
    vi.advanceTimersByTime(2100);
    expect(gainCalls.some((c) => c.id === 1 && c.value > 0.5)).toBe(true);
    a.destroy();
  });
  it("stays silent if sound is switched off during the hold", () => {
    const a = createHauntedAudio();
    a.setEnabled(true);
    (a as any).hold(1000);
    a.setEnabled(false);
    gainCalls.length = 0;
    vi.advanceTimersByTime(1200);
    expect(gainCalls.some((c) => c.value > 0.5)).toBe(false);
    a.destroy();
  });
});
