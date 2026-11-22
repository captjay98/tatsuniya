// @vitest-environment jsdom
// READ 6.5 (READ-R13.1, FRIGHT-R9.1, FRIGHT-R9.6; READ-P26): the four levels in the reader's UI, and first-run start.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

const label = (el: HTMLElement, id: string) => el.querySelector(`[data-set-fright="${id}"]`)?.textContent?.trim();
const nightmareTale = () => { const t = demoTale(); t.fright.level = "nightmare"; return t; };
const fright = () => document.documentElement.dataset.fright;

describe("the segmented control", () => {
  it("names all four levels, Nightmare last", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(label(el, "gentle")).toBe("Gentle (sauƙi)");
    expect(label(el, "night")).toBe("Night (dare)");
    expect(label(el, "fulldark")).toBe("Full Dark (duhu)");
    expect(label(el, "nightmare")).toBe("Nightmare (tsoro)");
    expect([...el.querySelectorAll("[data-set-fright]")].map((b) => (b as HTMLElement).dataset.setFright)).toEqual(["gentle", "night", "fulldark", "nightmare"]);
    h.destroy();
  });

  it("the mode chip names the current level, Nightmare included", async () => {
    const el = host();
    const h = mountStage(el, nightmareTale(), { skipGate: true, frightMode: "night" });
    await h.ready;
    const chip = el.querySelector("#mode-chip") as HTMLElement;
    expect(chip.textContent).toBe("Night (dare)");
    h.setSettings({ frightMode: "nightmare" });
    expect(chip.textContent).toBe("Nightmare (tsoro)");
    expect(fright()).toBe("nightmare");
    h.destroy();
  });
});

describe("Go darker", () => {
  it("steps up one level at a time and reaches Nightmare from Full Dark on a tale that declares nightmare", async () => {
    const el = host();
    const h = mountStage(el, nightmareTale(), { skipGate: true, frightMode: "night" });
    await h.ready;
    const go = el.querySelector("#btn-go-darker") as HTMLButtonElement;
    expect(go.hidden).toBe(false);
    go.click();
    expect(fright()).toBe("fulldark");
    go.click();
    expect(fright()).toBe("nightmare");
    expect(go.hidden).toBe(true);
    h.destroy();
  });

  it("stops at the tale's own level and says why (FRIGHT-R9.3)", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "night" });
    await h.ready;
    const go = el.querySelector("#btn-go-darker") as HTMLButtonElement;
    go.click();
    expect(fright()).toBe("fulldark");
    expect(go.hidden).toBe(true);
    const btn = el.querySelector('[data-set-fright="nightmare"]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect((el.querySelector("#fright-reason") as HTMLElement).textContent).toMatch(/This tale goes no darker than Full Dark/);
    h.setSettings({ frightMode: "nightmare" });
    expect(fright()).toBe("fulldark");
    h.destroy();
  });
});

describe("a disabled option says why, in text", () => {
  it("Nightmare is disabled with a reason when the top level is switched off", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark", topLevelEnabled: false });
    await h.ready;
    const btn = el.querySelector('[data-set-fright="nightmare"]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    const reason = el.querySelector("#fright-reason") as HTMLElement;
    expect(reason.hidden).toBe(false);
    expect(reason.textContent).toMatch(/Nightmare is switched off/);
    expect((el.querySelector("#btn-go-darker") as HTMLButtonElement).hidden).toBe(true);
    h.destroy();
  });

  it("Reduced Motion keeps Gentle and says so", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, reducedMotion: true });
    await h.ready;
    expect(fright()).toBe("gentle");
    for (const id of ["night", "fulldark", "nightmare"]) expect((el.querySelector(`[data-set-fright="${id}"]`) as HTMLButtonElement).disabled).toBe(true);
    expect((el.querySelector("#fright-reason") as HTMLElement).textContent).toMatch(/Reduced Motion keeps Gentle/);
    h.destroy();
  });
});

describe("READ-P26 first-run level (D16)", () => {
  it("the first-ever open starts at Night on a full-dark tale; the next open uses the tale's level", async () => {
    let el = host();
    let h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(fright()).toBe("night");
    h.destroy();
    el = host();
    h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(fright()).toBe("fulldark");
    h.destroy();
  });

  it("a later open is capped by the reader's last explicit choice", async () => {
    let el = host();
    let h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    (el.querySelector('[data-set-fright="gentle"]') as HTMLElement).click();
    h.destroy();
    el = host();
    h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(fright()).toBe("gentle");
    h.destroy();
  });

  it("an explicit frightMode setting wins over the first-run rule", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(fright()).toBe("fulldark");
    h.destroy();
  });
});
