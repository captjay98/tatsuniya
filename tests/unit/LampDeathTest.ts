// @vitest-environment jsdom
// FRIGHT 2.7. Property FRIGHT-P22. Requirements FRIGHT-R12.1, FRIGHT-R12.2, FRIGHT-R12.4, FRIGHT-R12.5.
// The lamp flickers and shrinks only at Full Dark and Nightmare with motion on; a lamp event of score 4 or more puts it
// out for at most lampOutMs; any tap or key relights it at once; the "Light the lamp" control shows while it is out;
// the ambient floor stays; words recede only at dread >= 0.7, stay in the DOM, and "Show text" restores them.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLampDeath, lampLook, shouldKillLamp, wordDropFor } from "../../src/stage/lamp-death.js";
import { countFlashes } from "../../src/stage/flash.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const CFG = { lampOutMs: 2500, maxDroppedWords: 3, narrowDread: 0.7 };

describe("FRIGHT-R12.1 flicker and shrink only in the dark with motion on", () => {
  it("is plain light in Gentle, at Night and under reduced motion", () => {
    for (const [mode, rm] of [["gentle", false], ["night", false], ["fulldark", true], ["nightmare", true]] as const) {
      expect(lampLook({ mode, reducedMotion: rm, creep: 1, dread: 1, t: 3.3 })).toEqual({ scale: 1, flicker: 1 });
    }
  });

  it("shrinks as creep or dread rises, never below 0.6 of the aperture", () => {
    const a = lampLook({ mode: "fulldark", reducedMotion: false, creep: 0, dread: 0.1, t: 0 });
    const b = lampLook({ mode: "fulldark", reducedMotion: false, creep: 0, dread: 0.9, t: 0 });
    const c = lampLook({ mode: "nightmare", reducedMotion: false, creep: 1, dread: 0.2, t: 0 });
    expect(b.scale).toBeLessThan(a.scale);
    expect(c.scale).toBeLessThan(a.scale);
    for (const d of [0, 0.5, 1, 7, Number.NaN]) {
      const l = lampLook({ mode: "fulldark", reducedMotion: false, creep: d, dread: d, t: 1 });
      expect(l.scale).toBeGreaterThanOrEqual(0.6);
      expect(l.scale).toBeLessThanOrEqual(1);
    }
  });

  it("FRIGHT-R12.5: the flicker stays under 3 flashes per second over ten seconds", () => {
    const lum: number[] = [];
    for (let i = 0; i <= 1000; i++) lum.push(lampLook({ mode: "nightmare", reducedMotion: false, creep: 0.5, dread: 0.9, t: i / 100 }).flicker);
    expect(countFlashes(lum) / 10).toBeLessThan(3);
  });
});

describe("the lamp dies only on a lamp event of score 4 or more, in the dark", () => {
  it("shouldKillLamp", () => {
    expect(shouldKillLamp({ beat: 4, kind: "lamp", score: 4 }, "fulldark", false)).toBe(true);
    expect(shouldKillLamp({ beat: 4, kind: "lamp", score: 5 }, "nightmare", false)).toBe(true);
    expect(shouldKillLamp({ beat: 4, kind: "lamp", score: 3 }, "fulldark", false)).toBe(false);
    expect(shouldKillLamp({ beat: 4, kind: "sound", score: 5 }, "fulldark", false)).toBe(false);
    expect(shouldKillLamp({ beat: 4, kind: "lamp", score: 4 }, "night", false)).toBe(false);
    expect(shouldKillLamp({ beat: 4, kind: "lamp", score: 4 }, "fulldark", true)).toBe(false);
  });
});

describe("FRIGHT-R12.2 the lamp is out for at most lampOutMs and relights at once on input", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("relights by itself no later than lampOutMs, even when asked for longer", () => {
    const seen: string[] = [];
    const l = createLampDeath({ lampOutMs: 2500, onChange: (s: string, why: string) => seen.push(`${s}:${why}`) });
    l.kill(10_000);
    expect(l.isOut()).toBe(true);
    vi.advanceTimersByTime(2499);
    expect(l.isOut()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(l.isOut()).toBe(false);
    expect(seen).toEqual(["out:event", "lit:timeout"]);
  });

  it("relights at once on a tap or key, and a second kill while out does nothing", () => {
    const seen: string[] = [];
    const l = createLampDeath({ lampOutMs: 2500, onChange: (s: string, why: string) => seen.push(`${s}:${why}`) });
    l.kill();
    l.kill();
    l.relight("input");
    expect(l.isOut()).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(seen).toEqual(["out:event", "lit:input"]);
  });

  it("a bad or missing lampOutMs falls back to 2500, never to forever", () => {
    const l = createLampDeath({ lampOutMs: Number.NaN });
    l.kill();
    vi.advanceTimersByTime(2500);
    expect(l.isOut()).toBe(false);
    l.destroy();
  });
});

describe("FRIGHT-R12.3, R12.4 words recede only in the dark, at dread >= 0.7, and never once text is shown", () => {
  const words = ["a", "b", "c", "d", "e"];
  it("drops at most maxDroppedWords at dread 0.7 or more in the dark", () => {
    expect(wordDropFor({ words, dread: 0.94, mode: "fulldark", reducedMotion: false, shown: false, cfg: CFG })).toEqual([2, 3, 4]);
    expect(wordDropFor({ words, dread: 0.69, mode: "fulldark", reducedMotion: false, shown: false, cfg: CFG })).toEqual([]);
  });
  it("never in Gentle, at Night, under reduced motion, or after Show text", () => {
    expect(wordDropFor({ words, dread: 0.94, mode: "gentle", reducedMotion: false, shown: false, cfg: CFG })).toEqual([]);
    expect(wordDropFor({ words, dread: 0.94, mode: "night", reducedMotion: false, shown: false, cfg: CFG })).toEqual([]);
    expect(wordDropFor({ words, dread: 0.94, mode: "fulldark", reducedMotion: true, shown: false, cfg: CFG })).toEqual([]);
    expect(wordDropFor({ words, dread: 0.94, mode: "fulldark", reducedMotion: false, shown: true, cfg: CFG })).toEqual([]);
  });
});

describe("in the stage", () => {
  beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

  const taleWithLamp = () => {
    const t = demoTale();
    t.fright.events = [{ beat: 4, kind: "lamp", score: 4 }];
    t.fright.budget = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };
    return t;
  };
  const html = () => document.documentElement;

  it("a lamp event on beat 4 puts the lamp out, shows Light the lamp, keeps the floor, and a key relights it", async () => {
    const events: { type: string; state?: string }[] = [];
    const h = mountStage(host(), taleWithLamp(), { skipGate: true, frightMode: "fulldark" });
    h.on("lamp", (e: { type: string; state?: string }) => events.push(e));
    await h.ready;
    h.goTo(3);
    expect(html().dataset.lamp).toBe("out");
    const btn = document.getElementById("btn-light-lamp")!;
    expect(btn.hidden).toBe(false);
    expect(Number(html().style.getPropertyValue("--ambient-floor"))).toBeGreaterThan(0);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    expect(html().dataset.lamp).toBe("lit");
    expect(btn.hidden).toBe(true);
    expect(events.map((e) => e.state)).toEqual(["out", "lit"]);
    // once per read-through: a revisit does not put it out again
    h.goTo(2);
    h.goTo(3);
    expect(html().dataset.lamp).toBe("lit");
    h.destroy();
  });

  it("Gentle and reduced motion never put the lamp out", async () => {
    for (const s of [{ frightMode: "gentle" }, { frightMode: "fulldark", reducedMotion: true }]) {
      const h = mountStage(host(), taleWithLamp(), { skipGate: true, ...s });
      await h.ready;
      h.goTo(3);
      expect(html().dataset.lamp ?? "lit").toBe("lit");
      h.destroy();
      document.body.innerHTML = "";
    }
  });

  it("on a dread >= 0.7 beat in Full Dark up to 3 words recede but stay in the DOM; Show text restores them", async () => {
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "fulldark", density: "reading" });
    await h.ready;
    h.goTo(3); // dread 0.94
    const tokens = [...document.querySelectorAll<HTMLElement>("#sub-boko .word-token")];
    const dropped = tokens.filter((t) => t.dataset.dropped === "true");
    expect(dropped.length).toBeGreaterThan(0);
    expect(dropped.length).toBeLessThanOrEqual(3);
    for (const t of dropped) { expect(t.isConnected).toBe(true); expect(t.textContent!.length).toBeGreaterThan(0); expect(t.getAttribute("aria-hidden")).not.toBe("true"); }
    const show = document.getElementById("btn-show-text")!;
    expect(show.hidden).toBe(false);
    show.click();
    expect(document.querySelectorAll('#sub-boko .word-token[data-dropped="true"]').length).toBe(0);
    h.goTo(0); // dread 0.22: nothing recedes
    expect(document.querySelectorAll('#sub-boko .word-token[data-dropped="true"]').length).toBe(0);
    h.destroy();
  });

  it("Gentle drops no words on the same beat", async () => {
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "gentle", density: "reading" });
    await h.ready;
    h.goTo(3);
    expect(document.querySelectorAll('#sub-boko .word-token[data-dropped="true"]').length).toBe(0);
    h.destroy();
  });
});
