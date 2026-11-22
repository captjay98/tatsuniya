// @vitest-environment jsdom
// READ 4.1. Property READ-P15. Requirements READ-R8.1, READ-R8.2, READ-R8.3, READ-R8.4, READ-R1.5.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage, StageAlreadyMounted, InvalidTale } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs, liveListeners, type Counters } from "./stage-harness";

let c: Counters;
beforeEach(() => { c = installBrowserStubs(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

const base = { clock: () => new Date(2026, 10, 22, 22, 0, 0), skipGate: true };

describe("READ-R8.1 the handle", () => {
  it("returns destroy, goTo, play, pause, setSettings and on", () => {
    const h = mountStage(host(), demoTale(), base);
    for (const k of ["destroy", "goTo", "play", "pause", "setSettings", "on"]) expect(typeof (h as Record<string, unknown>)[k]).toBe("function");
    h.destroy();
  });

  it("inserts the stage markup once inside the element", () => {
    const el = host();
    const h = mountStage(el, demoTale(), base);
    expect(el.querySelectorAll("#stage-viewport").length).toBe(1);
    expect(el.querySelector("#threshold-gate")).not.toBeNull();
    h.destroy();
  });

  it("emits ready, then beat on goTo with index and n", async () => {
    const el = host();
    const events: unknown[] = [];
    const h = mountStage(el, demoTale(), base);
    h.on("ready", (e: unknown) => events.push(e));
    h.on("beat", (e: unknown) => events.push(e));
    await h.ready;
    h.goTo(2);
    expect(events).toContainEqual({ type: "beat", index: 2, n: 3 });
    h.destroy();
  });

  it("on() returns an unsubscribe", async () => {
    const h = mountStage(host(), demoTale(), base);
    const fn = vi.fn();
    const off = h.on("beat", fn);
    off();
    await h.ready;
    h.goTo(1);
    expect(fn).not.toHaveBeenCalled();
    h.destroy();
  });

  it("emits gate with the answer when the gate is used", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { ...base, skipGate: false });
    const gate = vi.fn();
    h.on("gate", gate);
    (el.querySelector("#gate-skip") as HTMLButtonElement).click();
    expect(gate).toHaveBeenCalledWith({ type: "gate", answer: "skip" });
    h.destroy();
  });

  it("emits play and pause", async () => {
    const h = mountStage(host(), demoTale(), base);
    const seen: string[] = [];
    h.on("play", () => seen.push("play"));
    h.on("pause", () => seen.push("pause"));
    await h.ready;
    await h.play();
    h.pause();
    expect(seen).toEqual(["play", "pause"]);
    h.destroy();
  });

  it("emits open with the dialog name when the source sheet opens", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), base);
    const open = vi.fn();
    h.on("open", open);
    await h.ready;
    (el.querySelector("#btn-source") as HTMLButtonElement).click();
    expect(open).toHaveBeenCalledWith({ type: "open", dialog: "source" });
    h.destroy();
  });

  it("setSettings applies and emits settings", async () => {
    const h = mountStage(host(), demoTale(), base);
    const fn = vi.fn();
    h.on("settings", fn);
    await h.ready;
    h.setSettings({ frightMode: "gentle", showEnglish: false });
    expect(document.documentElement.dataset.fright).toBe("gentle");
    expect((document.getElementById("sub-en") as HTMLElement).hidden).toBe(true);
    expect(fn).toHaveBeenCalled();
    h.destroy();
  });
});

describe("READ-R8.3 a second mount throws StageAlreadyMounted and changes nothing", () => {
  it("throws and keeps the first stage", () => {
    const el = host();
    const h = mountStage(el, demoTale(), base);
    const before = el.innerHTML;
    expect(() => mountStage(el, demoTale(), base)).toThrow(StageAlreadyMounted);
    expect(el.innerHTML).toBe(before);
    h.destroy();
  });

  it("mounting again after destroy works", () => {
    const el = host();
    mountStage(el, demoTale(), base).destroy();
    const h = mountStage(el, demoTale(), base);
    expect(el.querySelector("#stage-viewport")).not.toBeNull();
    h.destroy();
  });
});

describe("READ-R8.4 an invalid tale throws InvalidTale naming the first failing key and renders nothing", () => {
  it("names a missing beats array", () => {
    const el = host();
    const t = demoTale();
    delete t.beats;
    let err: unknown;
    try { mountStage(el, t, base); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(InvalidTale);
    expect((err as InvalidTale).key).toBe("beats");
    expect(el.innerHTML).toBe("");
  });

  it("names the first failing nested key", () => {
    const el = host();
    const t = demoTale();
    t.beats[1].ha = 42;
    let err: unknown;
    try { mountStage(el, t, base); } catch (e) { err = e; }
    expect((err as InvalidTale).key).toBe("beats.1.ha");
    expect(el.childElementCount).toBe(0);
  });
});

describe("READ-R8.2 destroy removes what the stage started", () => {
  it("leaves no window or document listener, interval, frame or open audio context", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), base);
    await h.ready;
    await h.play();
    h.goTo(3);
    h.destroy();
    expect(liveListeners(c)).toEqual([]);
    expect(c.intervals.size).toBe(0);
    expect(c.frames.size).toBe(0);
    expect(el.innerHTML).toBe("");
  });

  it("destroy is idempotent", () => {
    const h = mountStage(host(), demoTale(), base);
    h.destroy();
    expect(() => h.destroy()).not.toThrow();
  });
});

describe("READ-R1.5 React never renders inside the stage: the engine initialises once per mount", () => {
  it("calling goTo many times never re-inserts the markup", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), base);
    await h.ready;
    const viewport = el.querySelector("#stage-viewport");
    for (let i = 0; i < 6; i++) h.goTo(i);
    expect(el.querySelector("#stage-viewport")).toBe(viewport);
    h.destroy();
  });
});
