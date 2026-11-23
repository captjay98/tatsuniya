// @vitest-environment jsdom
// FRIGHT 3.1. Property FRIGHT-P12. Requirement FRIGHT-R5.5, FRIGHT-R5.7.
// In the reader, Family Mode (settings.familyMode) caps the opened tale at Gentle and keeps Gentle selectable.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

const btn = (el: HTMLElement, level: string) => el.querySelector(`[data-set-fright="${level}"]`) as HTMLButtonElement;
const reason = (el: HTMLElement) => (el.querySelector("#fright-reason") as HTMLElement).textContent ?? "";

describe("Family Mode in the reader", () => {
  it("opens a full-dark tale at Gentle, with the darker levels refused and Gentle selectable", async () => {
    const el = host();
    const t = demoTale(); t.fright.level = "nightmare";
    const h = mountStage(el, t, { skipGate: true, familyMode: true, frightMode: "nightmare" });
    await h.ready;
    expect(document.documentElement.dataset.fright).toBe("gentle");
    expect(btn(el, "gentle").disabled).toBe(false);
    for (const l of ["night", "fulldark", "nightmare"]) expect(btn(el, l).disabled).toBe(true);
    expect(reason(el)).toMatch(/Family Mode/);
    h.destroy();
  });

  it("turning it on mid-tale drops to Gentle at once, and off lets the reader choose again", async () => {
    const el = host();
    const t = demoTale(); t.fright.level = "nightmare";
    const h = mountStage(el, t, { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(document.documentElement.dataset.fright).toBe("fulldark");
    h.setSettings({ familyMode: true });
    expect(document.documentElement.dataset.fright).toBe("gentle");
    h.setSettings({ frightMode: "fulldark" });
    expect(document.documentElement.dataset.fright).toBe("gentle"); // an explicit ask cannot get past the cap
    h.setSettings({ familyMode: false });
    h.setSettings({ frightMode: "fulldark" });
    expect(document.documentElement.dataset.fright).toBe("fulldark");
    h.destroy();
  });

  it("the reader's own intensity cap survives a Family Mode on and off", async () => {
    const el = host();
    const t = demoTale(); t.fright.level = "nightmare";
    const h = mountStage(el, t, { skipGate: true, intensityCap: 0.5, familyMode: true });
    await h.ready;
    h.setSettings({ familyMode: false });
    h.setSettings({ frightMode: "nightmare" });
    expect(document.documentElement.dataset.fright).toBe("fulldark"); // 0.5 reaches Full Dark, not Nightmare
    h.destroy();
  });
});
