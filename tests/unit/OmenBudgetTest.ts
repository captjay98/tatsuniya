// @vitest-environment jsdom
// FRIGHT 2.8 fix round, B-3. Requirements FRIGHT-R8.6, R11.1. Properties FRIGHT-P3, P21.
// The "Cold air stirs" danger omen is a scare: it goes through routePeaks and mayPlay, so it counts against the dread budget
// and is reported with the existing `dread` event (peak flag false at score 2). No separate `peak` event exists.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const budget = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };

const setup = async (b: object, mode = "fulldark") => {
  const t = demoTale();
  t.fright.events = [];
  t.fright.budget = b;
  const el = host();
  const real = HTMLElement.prototype.getBoundingClientRect;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.id === "stage-viewport" ? ({ left: 0, top: 0, width: 1000, height: 1000, right: 1000, bottom: 1000, x: 0, y: 0, toJSON() {} } as DOMRect) : real.call(this);
  });
  const h = mountStage(el, t, { skipGate: true, frightMode: mode });
  await h.ready;
  const vp = el.querySelector("#stage-viewport") as HTMLElement;
  const seen: string[] = [];
  h.on("dread", (e: { kind: string; score: number; peak: boolean }) => seen.push(`dread:${e.kind}:${e.score}:${e.peak}`));
  h.on("dread-dropped", (e: { reason: string }) => seen.push(`dropped:${e.reason}`));
  const light = () => vp.dispatchEvent(new MouseEvent("pointermove", { clientX: 755, clientY: 210, bubbles: true }));
  const cue = () => (el.querySelector("#stage-cue") as HTMLElement).hidden;
  return { h, seen, light, cue, vp };
};

describe("the Cold air stirs omen obeys the dread budget (B-3)", () => {
  beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
  afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

  it("plays inside the budget and is reported as a dread event that is not a peak", async () => {
    const { h, seen, light, cue } = await setup(budget);
    h.goTo(2);
    light();
    expect(cue()).toBe(false);
    expect(seen).toEqual(["dread:sound:2:false"]);
    h.destroy();
  });

  it("is refused when the budget has no room: no cue, no sound, a dread-dropped event", async () => {
    const { h, seen, light, cue } = await setup({ ...budget, maxTotalScore: 1 });
    h.goTo(2);
    light();
    expect(cue()).toBe(true);
    expect(seen).toEqual(["dropped:budget"]);
    h.destroy();
  });

  it("counts toward the total: a second omen on another beat is refused once the budget is spent", async () => {
    const { h, seen, light } = await setup({ ...budget, maxTotalScore: 3 });
    h.goTo(2);
    light();
    h.goTo(3);
    light();
    expect(seen).toEqual(["dread:sound:2:false", "dropped:budget"]);
    h.destroy();
  });
});
