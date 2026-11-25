// @vitest-environment jsdom
// Review round 2 for reader-engine 5.2, 5.3, 6.1, 6.4, 6.5: phone controls, the real-gate first-beat drift, loop line,
// settings without a beat event, honest copy, the first run through the real gate, and an OS Reduced Motion change.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const fright = () => document.documentElement.dataset.fright;
const pos = () => `${document.documentElement.style.getPropertyValue("--lx")}|${document.documentElement.style.getPropertyValue("--ly")}`;
const $ = (el: HTMLElement, id: string) => el.querySelector(`#${id}`) as HTMLElement;
const tap = (n: HTMLElement) => { n.dispatchEvent(new Event("pointerdown", { bubbles: true })); n.click(); };

describe("B1 the phone More menu reaches Source, Settings and English", () => {
  it("#act-source, #act-settings and #btn-show-english do something", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    tap($(el, "act-source"));
    expect(($(el, "source-dialog") as HTMLDialogElement).open || $(el, "source-dialog").hasAttribute("open")).toBe(true);
    tap($(el, "act-settings"));
    expect(($(el, "settings-dialog") as HTMLDialogElement).open || $(el, "settings-dialog").hasAttribute("open")).toBe(true);
    const en = $(el, "btn-show-english");
    expect(document.documentElement.dataset.enOpen).not.toBe("true");
    tap(en);
    expect(document.documentElement.dataset.enOpen).toBe("true");
    expect(en.getAttribute("aria-expanded")).toBe("true");
    h.destroy();
  });
});

describe("B2 the first-beat drift survives answering the real gate", () => {
  it("answering the gate by tap does not stop the Full Dark drift on beat 1", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { frightMode: "fulldark" });
    await h.ready;
    tap($(el, "gate-answer"));
    const a = pos();
    await vi.advanceTimersByTimeAsync(2000);
    expect(pos()).not.toBe(a);
    h.destroy();
  });
});

describe("S1 loop keeps the finished line", () => {
  it("a looping line is marked complete before it replays", async () => {
    const el = host();
    const t = demoTale();
    const h = mountStage(el, t, { skipGate: true, loop: true, frightMode: "night" });
    await h.ready;
    h.play();
    await vi.advanceTimersByTimeAsync(20000);
    const tokens = [...el.querySelectorAll("#sub-boko .word-token")] as HTMLElement[];
    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens.every((x) => x.dataset.revealed === "true")).toBe(true);
    h.destroy();
  });
});

describe("S2 a setting change is not a beat", () => {
  it("setSettings emits no beat event and keeps the word tokens", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const seen: string[] = [];
    h.on("beat", () => seen.push("beat"));
    const first = el.querySelector("#sub-boko .word-token");
    h.setSettings({ speed: 1.5 });
    expect(seen).toEqual([]);
    expect(el.querySelector("#sub-boko .word-token")).toBe(first);
    h.goTo(1);
    expect(seen).toEqual(["beat"]);
    h.destroy();
  });
});

describe("S3 and S6 honest copy", () => {
  it("the disabled reason does not name a control that does not exist", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, topLevelEnabled: false });
    await h.ready;
    const why = $(el, "fright-reason").textContent ?? "";
    expect(why).not.toMatch(/reader settings/);
    expect(why).toMatch(/Nightmare/);
    h.destroy();
  });
  it("the kicker credits the tale's own collector, not a fixed name", async () => {
    const el = host();
    const t = demoTale();
    t.source.collectorTranslator = "R. S. Rattray";
    const h = mountStage(el, t, { skipGate: true });
    await h.ready;
    const k = $(el, "story-kicker").textContent ?? "";
    expect(k).toContain("Rattray");
    expect(k).not.toContain("Tremearne");
    h.destroy();
  });
  it("the report form does not claim it stored anything", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    (el.querySelector("#report-form") as HTMLFormElement).dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    expect($(el, "report-status").textContent ?? "").not.toMatch(/Recorded locally/);
    h.destroy();
  });
});

describe("S4 the first run through the real gate", () => {
  it("answer the gate, remount: the second open uses the tale's level", async () => {
    let el = host();
    let h = mountStage(el, demoTale(), {});
    await h.ready;
    expect(fright()).toBe("night");
    tap($(el, "gate-answer"));
    h.destroy();
    el = host();
    h = mountStage(el, demoTale(), {});
    await h.ready;
    expect(fright()).toBe("fulldark");
    h.destroy();
  });
  it("an invalid stored choice is ignored", async () => {
    localStorage.setItem("tatsuniya_first_run_done", "1");
    localStorage.setItem("tatsuniya_fright_choice", "banana");
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(fright()).toBe("fulldark");
    h.destroy();
  });
});

describe("S5 an OS Reduced Motion change mid-read", () => {
  it("forces Gentle", async () => {
    let cb: ((e: unknown) => void) | undefined;
    const mq = { matches: false, media: "", addEventListener: (_: string, f: (e: unknown) => void) => { cb = f; }, removeEventListener() {}, addListener() {}, removeListener() {} };
    window.matchMedia = (() => mq) as unknown as typeof window.matchMedia;
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(fright()).toBe("fulldark");
    mq.matches = true;
    cb?.({ matches: true });
    expect(fright()).toBe("gentle");
    expect(document.documentElement.dataset.reducedMotion).toBe("true");
    h.destroy();
  });
});

// Round 3 B1: the in-app "2.5D Theater" button must never override the OS Reduced Motion setting (D16, interfaces section 3).
describe("R3-B1 the 2.5D Theater button cannot lift OS Reduced Motion", () => {
  it("with the OS asking for reduced motion, tapping 2.5D Theater keeps reduced motion and Gentle, and the button is disabled with a reason", async () => {
    const mq = { matches: true, media: "", addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
    window.matchMedia = (() => mq) as unknown as typeof window.matchMedia;
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(document.documentElement.dataset.reducedMotion).toBe("true");
    expect(fright()).toBe("gentle");
    const full = el.querySelector('[data-set-motion="full"]') as HTMLButtonElement;
    expect(full.disabled || full.getAttribute("aria-disabled") === "true").toBe(true);
    expect((el.querySelector("#motion-reason") as HTMLElement)?.textContent?.length ?? 0).toBeGreaterThan(0);
    tap(full);
    expect(document.documentElement.dataset.reducedMotion).toBe("true");
    expect(fright()).toBe("gentle");
    h.destroy();
  });
  it("without the OS setting, the in-app button still works both ways", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    tap(el.querySelector('[data-set-motion="reduce"]') as HTMLElement);
    expect(document.documentElement.dataset.reducedMotion).toBe("true");
    tap(el.querySelector('[data-set-motion="full"]') as HTMLElement);
    expect(document.documentElement.dataset.reducedMotion).toBe("false");
    h.destroy();
  });
});

// Round 3 S2: the automatic drift and sweep never fire the Dodo cue; only the reader's own light does.
describe("R3-S2 no threat cue from the automatic lamp", () => {
  it("idle sweep over the Dodo beat leaves the cue hidden", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    h.goTo(2);
    await vi.advanceTimersByTimeAsync(60000);
    expect(($(el, "stage-cue") as HTMLElement).hidden).toBe(true);
    h.destroy();
  }, 30_000); // N-7: 60 s of fake frames timed out at vitest's 5 s default under a loaded full run; the sweep and the check are unchanged
});
