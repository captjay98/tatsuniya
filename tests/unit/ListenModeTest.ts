// @vitest-environment jsdom
// READ 5.2 (READ-R11.1, READ-R11.3, READ-R11.5; READ-P22): Listen mode reveals words with the voice, keeps every token in the DOM.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; delete document.documentElement.dataset.density; });

const tokens = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>("#sub-boko .word-token")];
const revealed = (el: HTMLElement) => tokens(el).filter((t) => t.dataset.revealed === "true").length;

describe("READ-R11.1/R11.2 density defaults", () => {
  it("a full-dark tale listens by default; the density is recorded on the root", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(document.documentElement.dataset.density).toBe("listening");
    h.destroy();
  });

  it("Gentle gives plain reading with no hidden word", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "gentle" });
    await h.ready;
    expect(document.documentElement.dataset.density).toBe("reading");
    expect(tokens(el).every((t) => t.dataset.revealed !== "false")).toBe(true);
    h.destroy();
  });

  it("reduced motion gives plain reading", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, reducedMotion: true });
    await h.ready;
    expect(document.documentElement.dataset.density).toBe("reading");
    h.destroy();
  });

  it("the reader can choose any density from settings and the stage control", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "night" });
    await h.ready;
    h.setSettings({ density: "immersive" });
    expect(document.documentElement.dataset.density).toBe("immersive");
    (el.querySelector('[data-set-density="reading"]') as HTMLElement).click();
    expect(document.documentElement.dataset.density).toBe("reading");
    (el.querySelector("#btn-density") as HTMLElement).click();
    expect(document.documentElement.dataset.density).toBe("listening");
    h.destroy();
  });
});

describe("READ-R11.3 words appear with the voice and never leave the DOM", () => {
  it("every token is in the DOM from the start and none is revealed before play", async () => {
    const el = host();
    const tale = demoTale();
    const h = mountStage(el, tale, { skipGate: true, frightMode: "night" });
    await h.ready;
    const words = tale.beats[0].ha.split(/\s+/).filter(Boolean);
    expect(tokens(el).map((t) => t.textContent)).toEqual(words);
    expect(revealed(el)).toBe(0);
    expect(el.querySelector("#sub-boko")?.textContent?.replace(/\s+/g, " ").trim()).toBe(words.join(" "));
    h.destroy();
  });

  it("while it plays the revealed count grows, and the whole line stays after the last word", async () => {
    const el = host();
    const tale = demoTale();
    const h = mountStage(el, tale, { skipGate: true, frightMode: "night", speed: 6 });
    await h.ready;
    const counts: number[] = [];
    const done = new Promise<void>((res) => h.on("ended", () => res()));
    h.goTo(tale.beats.length - 1);
    await h.play();
    const poll = setInterval(() => counts.push(revealed(el)), 20);
    await done;
    clearInterval(poll);
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThanOrEqual(counts[i - 1]!);
    expect(revealed(el)).toBe(tokens(el).length);
    h.destroy();
  }, 20_000);
});

describe("READ-R11.3 the reveal follows the narration clock, not the cadence clock", () => {
  // The audio element's clock is driven by hand. A reveal that ignored the voice would follow the cadence timer (about 0 s here).
  let audioTime = 0;
  const saved: Record<string, PropertyDescriptor | undefined> = {};
  beforeEach(() => {
    audioTime = 0;
    for (const k of ["currentTime", "paused"]) saved[k] = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, k);
    Object.defineProperty(HTMLMediaElement.prototype, "currentTime", { configurable: true, get: () => audioTime, set: () => {} });
    Object.defineProperty(HTMLMediaElement.prototype, "paused", { configurable: true, get: () => false });
  });
  afterEach(() => {
    for (const k of ["currentTime", "paused"]) {
      if (saved[k]) Object.defineProperty(HTMLMediaElement.prototype, k, saved[k]!);
      else delete (HTMLMediaElement.prototype as unknown as Record<string, unknown>)[k];
    }
  });
  const voiced = () => {
    const tale = demoTale();
    tale.beats[0].audio = "/audio/test-beat-1.opus";
    return tale;
  };
  const frame = () => new Promise<void>((res) => setTimeout(res, 60));

  it("after a tap, the words revealed are those the voice has reached", async () => {
    const el = host();
    const tale = voiced();
    const h = mountStage(el, tale, { skipGate: true, frightMode: "night" });
    await h.ready;
    document.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    audioTime = tale.beats[0].words[3].t0 + 0.01;
    await h.play();
    await frame();
    expect(revealed(el)).toBe(4);
    audioTime = tale.beats[0].words[5].t0 + 0.01;
    await frame();
    expect(revealed(el)).toBe(6);
    h.destroy();
  });

  it("before any tap the voice is not used: the cadence clock reveals, not the audio clock", async () => {
    const el = host();
    const tale = voiced();
    const h = mountStage(el, tale, { skipGate: true, frightMode: "night" });
    await h.ready;
    audioTime = tale.beats[0].words[3].t0 + 0.01;
    await h.play();
    await frame();
    // The cadence clock has run for about 60 ms of a multi-second beat: at most the first word.
    expect(revealed(el)).toBeLessThanOrEqual(1);
    h.destroy();
  });
});

describe("READ-R11.5 the text is always one control away", () => {
  it("Show text restores the whole line in immersive density", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "night", density: "immersive" });
    await h.ready;
    const btn = el.querySelector("#btn-show-text") as HTMLButtonElement;
    expect(btn.hidden).toBe(false);
    expect(revealed(el)).toBe(0);
    btn.click();
    expect(revealed(el)).toBe(tokens(el).length);
    h.goTo(1);
    expect(revealed(el)).toBe(0);
    h.destroy();
  });

  it("the Show text control is not offered in plain reading", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "gentle" });
    await h.ready;
    expect((el.querySelector("#btn-show-text") as HTMLButtonElement).hidden).toBe(true);
    h.destroy();
  });

  it("English and source stay reachable in Listen mode", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "night" });
    await h.ready;
    expect(el.querySelector("#sub-en")?.textContent?.length).toBeGreaterThan(0);
    expect(el.querySelector("#btn-source")).not.toBeNull();
    h.destroy();
  });
});
