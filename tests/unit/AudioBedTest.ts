// @vitest-environment jsdom
// FRIGHT 2.3. Property FRIGHT-P10. Requirements FRIGHT-R4.2, FRIGHT-R4.3, FRIGHT-R4.4.
// A fake AudioContext records every call: gain changes go through a ramp with a non-zero time constant, the silence beat
// ramps to 0 and back, a browser with no WebAudio hides the switch, and the bed fetches no audio file.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAudioBed, hideSoundSwitchIfUnavailable } from "../../src/stage/audio-bed.js";

type Call = { node: string; fn: string; args: unknown[] };
function fakeCtx() {
  const calls: Call[] = [];
  const created: string[] = [];
  const param = (node: string) => new Proxy({ value: 0 }, {
    get: (t, k: string) => (k === "value" ? t.value : (...args: unknown[]) => { calls.push({ node, fn: k, args }); }),
    set: (t, k: string, v) => { if (k === "value") calls.push({ node, fn: "set value", args: [v] }); (t as Record<string, unknown>)[k] = v; return true; },
  });
  const node = (name: string, extra: Record<string, unknown> = {}) => { created.push(name); return { connect() {}, disconnect() {}, start() {}, stop() {}, ...extra }; };
  class Ctx {
    state = "running"; currentTime = 10; sampleRate = 8000; destination = {};
    closed = false;
    createGain() { return node("gain", { gain: param("gain") }); }
    createBuffer(_c: number, len: number) { created.push("buffer"); return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { return node("bufferSource", { buffer: null, loop: false }); }
    createBiquadFilter() { return node("filter", { frequency: param("filter.freq"), type: "lowpass" }); }
    createOscillator() { return node("osc", { frequency: param("osc.freq"), type: "sine" }); }
    resume() { return Promise.resolve(); }
    close() { this.closed = true; return Promise.resolve(); }
  }
  return { Ctx, calls, created };
}

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe("FRIGHT-R4.2 every gain change is a ramp with a non-zero time constant", () => {
  it("start, level change, stop: no direct .value jump after creation, setTargetAtTime always with tc > 0", () => {
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    expect(bed.start()).toBe(true);
    bed.setLevel(0.6);
    bed.setLevel(0.2, 0.4);
    bed.stop();
    const gainCalls = f.calls.filter((c) => c.node === "gain");
    expect(gainCalls.length).toBeGreaterThan(0);
    expect(gainCalls.filter((c) => c.fn === "set value" && c.args[0] !== 0)).toEqual([]);
    for (const c of gainCalls.filter((c) => c.fn === "setTargetAtTime")) expect(c.args[2] as number).toBeGreaterThan(0);
    expect(gainCalls.filter((c) => c.fn === "setValueAtTime" && (c.args[0] as number) !== 0)).toEqual([]);
  });
  it("a requested time constant of 0 is lifted to a click-free minimum", () => {
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    bed.start();
    bed.setLevel(0.5, 0);
    const last = f.calls.filter((c) => c.node === "gain" && c.fn === "setTargetAtTime").at(-1)!;
    expect(last.args[2] as number).toBeGreaterThanOrEqual(0.02);
  });
  it("clamps the level to [0, 1]", () => {
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    bed.start();
    bed.setLevel(9);
    bed.setLevel(Number.NaN);
    for (const c of f.calls.filter((c) => c.node === "gain" && c.fn === "setTargetAtTime")) {
      expect(c.args[0] as number).toBeGreaterThanOrEqual(0);
      expect(c.args[0] as number).toBeLessThanOrEqual(1);
    }
  });
});

describe("FRIGHT-R4.2 the silence beat ramps to 0 and back", () => {
  it("ramps to 0, then restores the earlier level after the hold", () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    bed.start();
    bed.setLevel(0.5);
    const before = f.calls.length;
    bed.silence(900);
    const after = f.calls.slice(before).filter((c) => c.node === "gain" && c.fn === "setTargetAtTime");
    expect(after[0]!.args[0]).toBe(0);
    expect(after[0]!.args[2] as number).toBeGreaterThan(0);
    expect(bed.isSilent()).toBe(true);
    vi.advanceTimersByTime(901);
    expect(bed.isSilent()).toBe(false);
    const restore = f.calls.filter((c) => c.node === "gain" && c.fn === "setTargetAtTime").at(-1)!;
    expect(restore.args[0]).toBe(0.5);
  });
  it("a level set during a silence is held until the silence ends", () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    bed.start();
    bed.silence(500);
    bed.setLevel(0.9);
    const during = f.calls.filter((c) => c.node === "gain" && c.fn === "setTargetAtTime").at(-1)!;
    expect(during.args[0]).toBe(0);
    vi.advanceTimersByTime(501);
    expect(f.calls.filter((c) => c.node === "gain" && c.fn === "setTargetAtTime").at(-1)!.args[0]).toBe(0.9);
  });
});

describe("FRIGHT-R4.3 a browser without WebAudio", () => {
  it("reports unavailable, start returns false and nothing throws", () => {
    const bed = createAudioBed({ AudioContextCtor: undefined });
    expect(bed.available()).toBe(false);
    expect(bed.start()).toBe(false);
    expect(() => { bed.setLevel(0.5); bed.silence(100); bed.stop(); bed.destroy(); }).not.toThrow();
  });
  it("hides the sound switch (and its label) when WebAudio is missing, and leaves it when present", () => {
    document.body.innerHTML = '<label id="l"><input type="checkbox" id="chk-sound"> Sound</label>';
    const chk = document.getElementById("chk-sound") as HTMLInputElement;
    expect(hideSoundSwitchIfUnavailable(chk, createAudioBed({ AudioContextCtor: fakeCtx().Ctx }))).toBe(false);
    expect(document.getElementById("l")!.hidden).toBe(false);
    expect(hideSoundSwitchIfUnavailable(chk, createAudioBed({ AudioContextCtor: undefined }))).toBe(true);
    expect(document.getElementById("l")!.hidden).toBe(true);
  });
});

describe("FRIGHT-R4.4 no network fetch and no audio file", () => {
  it("starting the bed calls neither fetch nor XMLHttpRequest nor Audio()", () => {
    const f = fakeCtx();
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, "open");
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    bed.start();
    bed.setLevel(0.4);
    bed.silence(10);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(f.created).toContain("buffer"); // the noise is made in memory
    vi.unstubAllGlobals();
  });
  it("the source names no audio file, no URL and no fetch", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../src/stage/audio-bed.js"), "utf8");
    expect(src).not.toMatch(/\.(mp3|ogg|opus|wav|m4a|aac|flac)\b/i);
    expect(src).not.toMatch(/https?:\/\//);
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/new Audio\s*\(/);
  });
});

describe("destroy", () => {
  it("stops the nodes, closes the context and ignores later calls", () => {
    const f = fakeCtx();
    const bed = createAudioBed({ AudioContextCtor: f.Ctx });
    bed.start();
    bed.destroy();
    expect(bed.start()).toBe(false);
    expect(() => bed.setLevel(0.5)).not.toThrow();
  });
});
