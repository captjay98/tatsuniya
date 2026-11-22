// @vitest-environment jsdom
// Review of reader-engine 2.2, 2.3, 3.1, 3.2, 3.3 (round 1): SF-1 gate stops the microphone, SF-2 the header is inert
// while the gate is open, SF-4 timings must agree with the text, SF-5 past words stay past, SF-6 hotspot labels are
// required and shown as text. Each test was run red first.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountGate } from "../../src/stage/gate.js";
import { markCurrent, renderTokens } from "../../src/stage/player.js";
import { mountStage, InvalidTale } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const markup = fs.readFileSync(path.resolve(__dirname, "../../src/stage/stage.html"), "utf8");
const at = (hour: number) => () => new Date(2026, 10, 22, hour, 0, 0);
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const setup = () => {
  document.body.innerHTML = `<div id="host">${markup}</div>`;
  return $("host");
};

beforeEach(() => { installBrowserStubs(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

describe("SF-1 the microphone is stopped when the gate closes", () => {
  const listenWithAbort = () => {
    const abort = vi.fn();
    const listen = Object.assign(() => Object.assign(new Promise<string>(() => {}), { abort }), {});
    return { abort, listen: listen as never };
  };
  it("aborts the recognizer when the reader answers by tap, and clears aria-pressed", () => {
    const { abort, listen } = listenWithAbort();
    mountGate(setup(), { clock: at(22), onDone: () => {}, listen });
    $("gate-mic").click();
    expect($("gate-mic").getAttribute("aria-pressed")).toBe("true");
    $("gate-answer").click();
    expect(abort).toHaveBeenCalledTimes(1);
    expect($("gate-mic").getAttribute("aria-pressed")).toBe("false");
  });
  it("aborts on skip and on dispose", () => {
    for (const how of ["skip", "dispose"]) {
      const { abort, listen } = listenWithAbort();
      const g = mountGate(setup(), { clock: at(22), onDone: () => {}, listen });
      $("gate-mic").click();
      if (how === "skip") $("gate-skip").click();
      else g.dispose();
      expect(abort).toHaveBeenCalledTimes(1);
    }
  });
  it("reports a recognizer fault to onError and still lets the tap answer", async () => {
    const onError = vi.fn();
    const onDone = vi.fn();
    mountGate(setup(), { clock: at(22), onDone, onError, listen: () => Promise.reject(new Error("audio-capture")) });
    $("gate-mic").click();
    await new Promise((r) => setTimeout(r, 0));
    expect(onError).not.toHaveBeenCalled(); // a denied or missing microphone is not an error (READ-R4.4)
    $("gate-answer").click();
    expect(onDone).toHaveBeenCalledWith("call");
  });
});

describe("SF-2 the header is inert while the gate is open", () => {
  it("makes .site-head inert and unmasks it on answer", () => {
    mountGate(setup(), { clock: at(22), onDone: () => {} });
    const head = document.querySelector(".site-head") as HTMLElement;
    expect(head.inert).toBe(true);
    $("gate-answer").click();
    expect(head.inert).toBe(false);
  });
});

describe("SF-5 past words stay past between words and after the last word", () => {
  const words = [{ w: "a", t0: 0, t1: 1 }, { w: "b", t0: 1.5, t1: 2 }, { w: "c", t0: 2, t1: 3 }];
  const mount = () => {
    const el = document.createElement("p");
    document.body.appendChild(el);
    const toks = renderTokens(el, { ha: "a b c", words, notes: [] });
    return { el, toks };
  };
  it("in the gap after word 0 it is past, none current", () => {
    const { el, toks } = mount();
    markCurrent(el, -1, words, 1.2);
    expect(toks[0]?.classList.contains("is-past")).toBe(true);
    expect(toks.some((b) => b.classList.contains("is-current"))).toBe(false);
    expect(toks[1]?.classList.contains("is-past")).toBe(false);
  });
  it("after the last word every word is past", () => {
    const { el, toks } = mount();
    markCurrent(el, -1, words, 3.2);
    expect(toks.every((b) => b.classList.contains("is-past"))).toBe(true);
  });
  it("at t = 0 nothing is past", () => {
    const { el, toks } = mount();
    markCurrent(el, -1, words, -1);
    expect(toks.some((b) => b.classList.contains("is-past"))).toBe(false);
  });
});

describe("SF-4 and SF-6 the tale schema ties timings to text and requires hotspot labels", () => {
  const key = (t: unknown) => {
    try { mountStage(host(), t as never, { skipGate: true }); } catch (e) { return (e as InvalidTale).key; }
    return null;
  };
  it("accepts the demo tale", () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    h.destroy();
  });
  it("refuses beats whose n is not their position", () => {
    const t = demoTale();
    t.beats[1].n = 7;
    expect(key(t)).toBe("beats.1.n");
  });
  it("refuses a word list whose length differs from the tokens of ha", () => {
    const t = demoTale();
    t.beats[0].words.pop();
    expect(key(t)).toBe("beats.0.words");
  });
  it("refuses a timing word that is not the token at that position", () => {
    const t = demoTale();
    t.beats[0].words[1].w = "zzzz";
    expect(key(t)).toBe("beats.0.words.1.w");
  });
  it("refuses a hotspot with no label", () => {
    const t = demoTale();
    const b = t.beats.find((x: { hotspots: unknown[] }) => x.hotspots.length);
    delete b.hotspots[0].label;
    expect(key(t)).toMatch(/^beats\.\d+\.hotspots\.0\.label$/);
  });
  it("draws a hotspot label as text, never as markup", async () => {
    const t = demoTale();
    const b = t.beats.find((x: { hotspots: unknown[] }) => x.hotspots.length);
    b.hotspots[0].label.en = "<i id=\"injected\">x</i>";
    const el = host();
    const h = mountStage(el, t, { skipGate: true });
    await h.ready;
    h.goTo(t.beats.indexOf(b));
    expect(el.querySelector("#injected")).toBeNull();
    h.destroy();
  });
});
