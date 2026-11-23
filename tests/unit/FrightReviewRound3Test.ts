// @vitest-environment jsdom
// FRIGHT 1.6 to 1.8 review round 3: SF-1 (reader cannot switch Nightmare on), SF-2 (haptic score cap and range),
// nit 1 (word drop floor), nit 3 (thresholds fail closed).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cfg from "../../config/fright.json";
import { vibrationFor } from "../../src/stage/haptics.js";
import { dropPlan } from "../../src/stage/words.js";
import { loadFrightConfig } from "../../src/stage/fright-config.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); vi.resetModules(); vi.doUnmock("../../config/fright.json"); document.body.innerHTML = ""; });

describe("SF-1: the reader can only lower the config (FRIGHT-R9.4, R9.6, D15)", () => {
  it("settings.topLevelEnabled true cannot open Nightmare when config has it off", async () => {
    vi.resetModules();
    vi.doMock("../../config/fright.json", () => ({ default: { ...cfg, topLevelEnabled: false } }));
    const { mountStage } = await import("../../src/stage/stage.js");
    const t = demoTale();
    t.fright.level = "nightmare";
    const el = host();
    const h = mountStage(el, t, { skipGate: true, frightMode: "fulldark", topLevelEnabled: true });
    await h.ready;
    expect((el.querySelector('[data-set-fright="nightmare"]') as HTMLButtonElement).disabled).toBe(true);
    h.setSettings({ topLevelEnabled: true });
    h.setSettings({ frightMode: "nightmare" });
    expect(document.documentElement.dataset.fright).not.toBe("nightmare");
    h.destroy();
  });
});

describe("SF-2: vibrationFor respects the level score cap and the score range (FRIGHT-R8.1, R9.2)", () => {
  const budget = { ...cfg.ceilings };
  const ctx = (mode: string, score: number) => ({ event: { beat: 5, kind: "haptic", score }, mode, switchOn: true, reducedMotion: false, used: 0, replay: false, canVibrate: true, budget });
  it("a score 5 haptic does not vibrate at Full Dark (cap 4)", () => {
    expect(vibrationFor(ctx("fulldark", 5), cfg)).toBeNull();
  });
  it("a score 5 haptic vibrates at Nightmare (cap 5)", () => {
    expect(vibrationFor(ctx("nightmare", 5), cfg)).not.toBeNull();
  });
  it("scores above 5 or non-integers never vibrate", () => {
    expect(vibrationFor(ctx("nightmare", 6), cfg)).toBeNull();
    expect(vibrationFor(ctx("nightmare", 4.5), cfg)).toBeNull();
  });
});

describe("nit 1: word drop never goes below the 0.7 floor (FRIGHT-R12.3)", () => {
  it("a narrowDread of 0.3 is clamped to 0.7", () => {
    expect(dropPlan(["a", "b", "c"], 0.5, { maxDroppedWords: 3, narrowDread: 0.3 })).toEqual([]);
    expect(dropPlan(["a", "b", "c"], 0.7, { maxDroppedWords: 3, narrowDread: 0.3 })).toEqual([0, 1, 2]);
  });
});

describe("nit 3: thresholds of 0 or less fail closed (FRIGHT-R9.5)", () => {
  it("a level threshold of 0 does not open a level", () => {
    const c = loadFrightConfig({ ...cfg, maxIntensity: 0, levelThresholds: { nightmare: 0, fulldark: -1, night: 0 } });
    for (const k of ["nightmare", "fulldark", "night"]) expect(c.levelThresholds[k as "night"]).toBeGreaterThan(0);
  });
});
