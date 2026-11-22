// @vitest-environment jsdom
// READ 6.1 (READ-R12.1, READ-R12.3, READ-R12.5; READ-P24): the engine drives the lamp. First-beat drift in Full Dark,
// the idle sweep after idleSweepSeconds, nothing in Night or Gentle, nothing under Reduced Motion (a "Light the lamp"
// control instead). Fake timers; the pure paths are in tests/property/LampMotionPropertyTest.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const lx = () => document.documentElement.style.getPropertyValue("--lx");
const ly = () => document.documentElement.style.getPropertyValue("--ly");
const pos = () => `${lx()}|${ly()}`;

async function mount(settings: Record<string, unknown>) {
  const el = host();
  const h = mountStage(el, demoTale(), { skipGate: true, ...settings });
  await h.ready;
  return { el, h };
}

describe("the lamp wiring", () => {
  it("Full Dark: the lamp drifts on the first beat before any input", async () => {
    const { h } = await mount({ frightMode: "fulldark" });
    const start = pos();
    await vi.advanceTimersByTimeAsync(2000);
    const later = pos();
    expect(later).not.toBe(start);
    await vi.advanceTimersByTimeAsync(3000);
    expect(pos()).not.toBe(later);
    h.destroy();
  });

  it("Full Dark: the sweep starts only after idleSweepSeconds without input, even if the reader never touched the stage", async () => {
    const { el, h } = await mount({ frightMode: "fulldark" });
    h.goTo(1); // past the first beat: no drift any more
    await vi.advanceTimersByTimeAsync(500);
    const still = pos();
    await vi.advanceTimersByTimeAsync(2500);
    expect(pos()).toBe(still); // under 4 s: the lamp stays
    await vi.advanceTimersByTimeAsync(3000);
    expect(pos()).not.toBe(still); // swept
    // a tap anywhere (a control, not only the stage) counts as input and stops the sweep
    (el.querySelector("#btn-play") as HTMLElement).dispatchEvent(new Event("pointerdown", { bubbles: true }));
    const afterTap = pos();
    await vi.advanceTimersByTimeAsync(2000);
    expect(pos()).toBe(afterTap);
    h.destroy();
  });

  it("input stops the first-beat drift", async () => {
    const { el, h } = await mount({ frightMode: "fulldark" });
    const vp = el.querySelector("#stage-viewport") as HTMLElement;
    vp.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 10, clientY: 10 }));
    const p = pos();
    await vi.advanceTimersByTimeAsync(3000);
    expect(pos()).toBe(p);
    h.destroy();
  });

  it("Night and Gentle never move the lamp by themselves", async () => {
    for (const frightMode of ["night", "gentle"]) {
      const { h } = await mount({ frightMode });
      const p = pos();
      await vi.advanceTimersByTimeAsync(10_000);
      expect(pos()).toBe(p);
      h.destroy();
    }
  });

  it("Reduced Motion: no drift, no sweep; a 'Light the lamp' control lights it by hand (READ-R12.5)", async () => {
    const { el, h } = await mount({ reducedMotion: true });
    const btn = el.querySelector("#btn-light-lamp") as HTMLButtonElement;
    expect(btn.hidden).toBe(false);
    const p = pos();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(pos()).toBe(p);
    const seen: string[] = [];
    h.on("lamp", (e: { state: string }) => seen.push(e.state));
    btn.click();
    expect(btn.hidden).toBe(true);
    expect(seen).toEqual(["lit"]);
    h.destroy();
  });

  it("the control is hidden when motion is allowed, and returns if Reduced Motion is switched on", async () => {
    const { el, h } = await mount({ frightMode: "fulldark" });
    const btn = el.querySelector("#btn-light-lamp") as HTMLButtonElement;
    expect(btn.hidden).toBe(true);
    h.setSettings({ reducedMotion: true });
    expect(btn.hidden).toBe(false);
    h.destroy();
  });

  it("destroy stops the lamp timer", async () => {
    const { h } = await mount({ frightMode: "fulldark" });
    h.destroy();
    const p = pos();
    await vi.advanceTimersByTimeAsync(5000);
    expect(pos()).toBe(p);
  });
});
