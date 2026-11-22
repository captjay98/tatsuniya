// @vitest-environment jsdom
// READ 3.7. Property READ-P17. Requirement READ-R9.6: no sound before the first gesture; the tale is complete with sound off.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs, type Counters } from "./stage-harness";

let c: Counters;
beforeEach(() => { c = installBrowserStubs(); });
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); document.body.innerHTML = ""; });

// A tale whose beats carry audio, so the engine would build a voice graph if it were allowed to.
const withAudio = () => {
  const t = demoTale();
  t.beats.forEach((b: { audio: string | null }, i: number) => { b.audio = `/audio/test-only/${String(i + 1).padStart(2, "0")}.opus`; });
  return t;
};

describe("READ-P17 no audio context and no media play before a gesture", () => {
  it("programmatic play, goTo and sound:true start nothing", async () => {
    const h = mountStage(host(), withAudio(), { skipGate: true, sound: true });
    await h.ready;
    await h.play();
    h.goTo(2);
    await h.play();
    h.setSettings({ sound: true });
    expect(c.audioContexts).toBe(0);
    expect(c.mediaPlays).toBe(0);
    h.destroy();
  });

  it("after the reader's first tap, play may start audio", async () => {
    const el = host();
    const h = mountStage(el, withAudio(), { skipGate: true });
    await h.ready;
    (el.querySelector("#btn-play") as HTMLButtonElement).dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    (el.querySelector("#btn-play") as HTMLButtonElement).click();
    expect(c.mediaPlays).toBeGreaterThan(0);
    h.destroy();
  });

  it("the ambient bed waits for a gesture even when the sound box is ticked by code", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const chk = el.querySelector("#chk-sound") as HTMLInputElement;
    chk.checked = true;
    chk.dispatchEvent(new Event("change", { bubbles: true }));
    expect(c.audioContexts).toBe(0);
    h.destroy();
  });
});

describe("READ-R9.6 the tale is complete with sound off", () => {
  it("with sound off and no audio, play runs the cadence preview through every beat to ended", async () => {
    const el = host();
    const t = demoTale();
    t.beats.forEach((b: { words: { t0: number; t1: number }[] }) => { b.words = b.words.map((w, i) => ({ ...w, t0: i * 0.001, t1: i * 0.001 + 0.001 })); });
    const h = mountStage(el, t, { skipGate: true, sound: false });
    const beats: number[] = [];
    const ended = new Promise<void>((resolve) => h.on("ended", () => resolve()));
    h.on("beat", (e: { index: number }) => beats.push(e.index));
    await h.ready;
    await h.play();
    await Promise.race([ended, new Promise((_, rej) => setTimeout(() => rej(new Error("no ended event")), 8000))]);
    expect(beats).toEqual([0, 1, 2, 3, 4, 5]);
    expect(c.audioContexts).toBe(0);
    expect(c.mediaPlays).toBe(0);
    h.destroy();
  }, 10_000);
});
