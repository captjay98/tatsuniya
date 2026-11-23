// @vitest-environment jsdom
// FRIGHT 2.8. Requirements FRIGHT-R8.6, R11.1, R1.4. Properties FRIGHT-P3, P21, P23.
// Every scare event goes through one path: mayPlay, then the lamp, sound, creature and haptic effects, and the
// `dread` event of docs/interfaces.md section 4 (its `peak` flag marks a peak). Nothing plays outside it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cfg from "../../config/fright.json";
import { routePeaks } from "../../src/stage/peak-wiring.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const budget = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };
type Ev = { beat: number; kind: string; score: number };
const run = (events: Ev[], o: Record<string, unknown> = {}) => {
  const out: { type: string; [k: string]: unknown }[] = [];
  const calls: string[] = [];
  const sinks = {
    sound: (e: { kind: string }) => { calls.push(`sound:${e.kind}`); },
    lamp: () => { calls.push("lamp"); },
    creature: () => { calls.push("creature"); },
    haptic: () => { calls.push("haptic"); },
  };
  const played = routePeaks({ events, budget, played: [], now: 100, beatCount: 10, cfg, mode: "nightmare", reducedMotion: false, sinks, emit: (e: object) => { out.push(e as { type: string }); }, ...o });
  return { out, calls, played };
};

describe("routePeaks: one path for every event (FRIGHT-R8.6)", () => {
  it("plays a peak through its sound and its kind's effect, then emits dread with peak true", () => {
    const { out, calls } = run([{ beat: 5, kind: "lamp", score: 4 }]);
    expect(calls).toEqual(["sound:lamp", "lamp"]);
    expect(out).toEqual([{ type: "dread", beat: 5, kind: "lamp", score: 4, peak: true }]);
  });
  it("routes creature and haptic events to their sinks, and marks a score 3 as not a peak", () => {
    expect(run([{ beat: 5, kind: "creature", score: 3 }]).calls).toEqual(["sound:creature", "creature"]);
    expect(run([{ beat: 5, kind: "haptic", score: 4 }]).calls).toEqual(["sound:haptic", "haptic"]);
    expect(run([{ beat: 5, kind: "sound", score: 3 }]).out[0]?.peak).toBe(false);
  });
  it("refuses a repeat of the same event once, as a revisit, with no effect (P3)", () => {
    const e = { beat: 5, kind: "lamp", score: 4 };
    const first = run([e]);
    const again = run([e], { played: first.played });
    expect(again.calls).toEqual([]);
    expect(again.out).toEqual([{ type: "dread-dropped", beat: 5, reason: "revisit" }]);
  });
  it("shares one played list across kinds, so a refusal of any kind is remembered", () => {
    const sound = run([{ beat: 5, kind: "sound", score: 5 }, { beat: 5, kind: "lamp", score: 5 }]);
    expect(sound.played.map((p: { kind?: string }) => p.kind)).toEqual(["sound", "lamp"]);
    expect(sound.out.map((e) => e.type)).toEqual(["dread", "dread"]);
    const again = run([{ beat: 5, kind: "lamp", score: 5 }], { played: sound.played });
    expect(again.out).toEqual([{ type: "dread-dropped", beat: 5, reason: "revisit" }]);
  });
  it("reports a refusal by a lamp event too, never silently (SF-5)", () => {
    const { out, calls } = run([{ beat: 5, kind: "lamp", score: 4 }], { budget: { ...budget, maxTotalScore: 3 } });
    expect(calls).toEqual([]);
    expect(out).toEqual([{ type: "dread-dropped", beat: 5, reason: "budget" }]);
  });
  it("without a tale budget nothing plays", () => {
    const { out, calls } = run([{ beat: 5, kind: "sound", score: 3 }], { budget: undefined });
    expect(calls).toEqual([]);
    expect(out[0]?.type).toBe("dread-dropped");
  });
});

describe("level and reduced motion refuse with their own reason (FRIGHT-R1.4, P23)", () => {
  it("Night plays nothing above score 3; the refusal says level", () => {
    const { out, calls } = run([{ beat: 5, kind: "sound", score: 4 }, { beat: 6, kind: "sound", score: 3 }], { mode: "night" });
    expect(out).toEqual([
      { type: "dread-dropped", beat: 5, reason: "level" },
      { type: "dread", beat: 6, kind: "sound", score: 3, peak: false },
    ]);
    expect(calls).toEqual(["sound:sound"]);
  });
  it("Gentle plays nothing, with reason level", () => {
    const { out, calls } = run([{ beat: 5, kind: "sound", score: 1 }], { mode: "gentle" });
    expect(calls).toEqual([]);
    expect(out).toEqual([{ type: "dread-dropped", beat: 5, reason: "level" }]);
  });
  it("Reduced Motion plays nothing, with reason reduced-motion", () => {
    const { out, calls } = run([{ beat: 5, kind: "creature", score: 3 }], { reducedMotion: true });
    expect(calls).toEqual([]);
    expect(out).toEqual([{ type: "dread-dropped", beat: 5, reason: "reduced-motion" }]);
  });
  it("a level refusal does not use up the event: it may play after the reader goes darker", () => {
    const e = { beat: 5, kind: "sound", score: 4 };
    const night = run([e], { mode: "night" });
    const dark = run([e], { mode: "fulldark", played: night.played });
    expect(dark.out[0]?.type).toBe("dread");
  });
});

describe("the engine uses that path (FRIGHT-R11.1, SF-5, SF-7)", () => {
  beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
  afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

  const taleWith = (events: object[]) => {
    const t = demoTale();
    t.fright.events = events;
    t.fright.budget = budget;
    return t;
  };

  it("emits dread for a lamp event and dread-dropped on the revisit", async () => {
    const el = host();
    const h = mountStage(el, taleWith([{ beat: 4, kind: "lamp", score: 4 }]), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    const seen: string[] = [];
    h.on("dread", (e: { kind: string; peak: boolean }) => seen.push(`dread:${e.kind}:${e.peak}`));
    h.on("dread-dropped", (e: { reason: string }) => seen.push(`dropped:${e.reason}`));
    h.goTo(3);
    h.goTo(2);
    h.goTo(3);
    expect(seen).toEqual(["dread:lamp:true", "dropped:revisit"]);
    h.destroy();
  });

  it("reports a refusal of a non-lamp event as well, and says level at Night for a score 4", async () => {
    const el = host();
    const h = mountStage(el, taleWith([{ beat: 4, kind: "sound", score: 4 }]), { skipGate: true, frightMode: "night" });
    await h.ready;
    const seen: string[] = [];
    h.on("dread", () => seen.push("dread"));
    h.on("dread-dropped", (e: { reason: string }) => seen.push(`dropped:${e.reason}`));
    h.goTo(3);
    expect(seen).toEqual(["dropped:level"]);
    h.destroy();
  });

  it("a creature event at Full Dark draws the creature canvas once the scene has an atlas; Gentle never does", async () => {
    const mk = (mode: string) => {
      const t = taleWith([{ beat: 4, kind: "creature", score: 3 }]);
      t.scenes.lair.atlas = { src: "./art/creatures/test-atlas.webp", frames: 8, cols: 4, frameW: 64, frameH: 64, fps: 6, stillFrame: 0, revealInLampOnly: true };
      return mountStage(host(), t, { skipGate: true, frightMode: mode });
    };
    const dark = mk("fulldark");
    await dark.ready;
    dark.goTo(3);
    await vi.waitFor(() => expect(document.querySelector("canvas.creature-25d")).not.toBeNull());
    dark.destroy();
    document.body.innerHTML = "";
    const gentle = mk("gentle");
    await gentle.ready;
    gentle.goTo(3);
    await new Promise((r) => setTimeout(r, 30));
    expect(document.querySelector("canvas.creature-25d")).toBeNull();
    gentle.destroy();
  });
});

// Review SF-C, SF-D, SF-E (2.8 round 1).
describe("the engine's haptic, counterpart and creature clean-up wiring", () => {
  beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
  afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; delete (navigator as unknown as { vibrate?: unknown }).vibrate; });
  const taleWith = (events: object[], atlas = false) => {
    const t = demoTale();
    t.fright.events = events;
    t.fright.budget = budget;
    if (atlas) t.scenes.lair.atlas = { src: "./art/creatures/test-atlas.webp", frames: 8, cols: 4, frameW: 64, frameH: 64, fps: 6, stillFrame: 0, revealInLampOnly: true };
    return t;
  };

  it("SF-C: with the switch on, a Full Dark haptic peak vibrates once; Night and the revisit do not", async () => {
    const vibrate = vi.fn(() => true);
    (navigator as unknown as { vibrate: unknown }).vibrate = vibrate;
    localStorage.setItem("tatsuniya_vibration", "1");
    const dark = mountStage(host(), taleWith([{ beat: 4, kind: "haptic", score: 4 }]), { skipGate: true, frightMode: "fulldark" });
    await dark.ready;
    dark.goTo(3);
    expect(vibrate).toHaveBeenCalledTimes(1);
    dark.goTo(2);
    dark.goTo(3);
    expect(vibrate).toHaveBeenCalledTimes(1);
    dark.destroy();
    document.body.innerHTML = "";
    const night = mountStage(host(), taleWith([{ beat: 4, kind: "haptic", score: 3 }]), { skipGate: true, frightMode: "night" });
    await night.ready;
    night.goTo(3);
    expect(vibrate).toHaveBeenCalledTimes(1);
    night.destroy();
  });

  it("SF-D: with sound off, the peak's counterpart is shown on the stage", async () => {
    const h = mountStage(host(), taleWith([{ beat: 4, kind: "haptic", score: 4 }]), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    h.goTo(3);
    expect(document.querySelector("[data-counterpart='lamp']")).not.toBeNull();
    h.goTo(5);
    expect(document.querySelector("[data-counterpart]")).toBeNull();
    h.destroy();
  });

  it("SF-E: the creature canvas goes on a beat change and when the level drops to Gentle", async () => {
    const h = mountStage(host(), taleWith([{ beat: 4, kind: "creature", score: 3 }], true), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    h.goTo(3);
    await vi.waitFor(() => expect(document.querySelector("canvas.creature-25d")).not.toBeNull());
    h.goTo(5);
    expect(document.querySelector("canvas.creature-25d")).toBeNull();
    h.goTo(2);
    h.goTo(3);
    h.setSettings({ frightMode: "gentle" });
    expect(document.querySelector("canvas.creature-25d")).toBeNull();
    h.destroy();
  });
});
