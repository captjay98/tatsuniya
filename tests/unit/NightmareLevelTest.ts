// @vitest-environment jsdom
// FRIGHT 2.9. Requirements FRIGHT-R9.1, R9.2, R9.3, R9.6. Property FRIGHT-P19.
// Nightmare (tsoro, id `nightmare`, D15): the fourth reader mode, score cap 5, the 0.9 maxIntensity threshold,
// Full Dark's effects plus the extra peak score, and "Nightmare is unavailable because ..." when it cannot be chosen.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cfg from "../../config/fright.json";
import { effectsFor } from "../../src/stage/fright-policy.js";
import { levelUnavailable } from "../../src/stage/fright-config.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

const tale = (level: string) => ({
  fright: {
    level,
    dread: [0, 0, 0.9, 0.9, 0.9, 0],
    events: [{ beat: 4, kind: "sound", score: 5 }, { beat: 5, kind: "sound", score: 4 }],
    budget: { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 },
  },
});
const reason = (el: HTMLElement) => (el.querySelector("#fright-reason") as HTMLElement).textContent ?? "";
const nmBtn = (el: HTMLElement) => el.querySelector('[data-set-fright="nightmare"]') as HTMLButtonElement;

describe("the Nightmare ladder (FRIGHT-R9.1, R9.2)", () => {
  it("has the score cap 5 and the 0.9 threshold in config", () => {
    expect(cfg.levelScoreCap.nightmare).toBe(5);
    expect(cfg.levelThresholds.nightmare).toBe(0.9);
  });
  it("plays a score 5 event only at Nightmare; Full Dark refuses it", () => {
    const t = tale("nightmare");
    const nm = effectsFor({ tale: t, beatIdx: 3, mode: "nightmare", maxIntensity: 1, cfg });
    const fd = effectsFor({ tale: t, beatIdx: 3, mode: "fulldark", maxIntensity: 1, cfg });
    expect(nm.mode).toBe("nightmare");
    expect(nm.events.map((e: { score?: number }) => e.score)).toEqual([5]);
    expect(fd.events).toEqual([]);
  });
  it("keeps every Full Dark effect at Nightmare", () => {
    const t = tale("nightmare");
    const nm = effectsFor({ tale: t, beatIdx: 4, mode: "nightmare", maxIntensity: 1, cfg });
    const fd = effectsFor({ tale: t, beatIdx: 4, mode: "fulldark", maxIntensity: 1, cfg });
    expect({ ...nm, mode: "x", events: [] }).toEqual({ ...fd, mode: "x", events: [] });
    expect(nm.narrow).toBe(true);
    expect(nm.creepRate).toBeGreaterThan(0);
  });
  it("is capped by maxIntensity below 0.9 and by a tale that does not declare it", () => {
    expect(effectsFor({ tale: tale("nightmare"), beatIdx: 3, mode: "nightmare", maxIntensity: 0.89, cfg }).mode).toBe("fulldark");
    expect(effectsFor({ tale: tale("fulldark"), beatIdx: 3, mode: "nightmare", maxIntensity: 1, cfg }).mode).toBe("fulldark");
  });
});

describe("levelUnavailable names the reason (FRIGHT-R9.6)", () => {
  it("is null when the tale declares it and maxIntensity reaches 0.9", () => {
    expect(levelUnavailable("nightmare", "nightmare", cfg)).toBeNull();
  });
  it("says why when the tale does not declare it or maxIntensity is below 0.9", () => {
    expect(levelUnavailable("nightmare", "fulldark", cfg)).toMatch(/does not go that dark/);
    expect(levelUnavailable("nightmare", "nightmare", { ...cfg, maxIntensity: 0.8 })).toMatch(/maximum intensity/);
  });
});

describe("the stage says 'Nightmare is unavailable because ...'", () => {
  it("when the tale does not declare nightmare", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(nmBtn(el).disabled).toBe(true);
    expect(reason(el)).toMatch(/Nightmare is unavailable because this tale does not go that dark/);
    h.destroy();
  });
  it("when the reader's own intensity cap is below 0.9, on a tale that declares it", async () => {
    const el = host();
    const t = demoTale(); t.fright.level = "nightmare";
    const h = mountStage(el, t, { skipGate: true, frightMode: "fulldark", intensityCap: 0.8 });
    await h.ready;
    expect(nmBtn(el).disabled).toBe(true);
    expect(reason(el)).toMatch(/Nightmare is unavailable because the maximum intensity/);
    h.destroy();
  });
  it("says nothing when it can be chosen, and the fourth value sets the level", async () => {
    const el = host();
    const t = demoTale(); t.fright.level = "nightmare";
    const h = mountStage(el, t, { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(nmBtn(el).disabled).toBe(false);
    expect(reason(el)).not.toMatch(/unavailable/);
    h.setSettings({ frightMode: "nightmare" });
    expect(document.documentElement.dataset.fright).toBe("nightmare");
    h.destroy();
  });
});
