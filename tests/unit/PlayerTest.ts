// @vitest-environment jsdom
// READ 3.6. Properties READ-P16, READ-P18. Requirements READ-R9.1 to READ-R9.5.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { renderCaptions, badgeFor, SPEEDS, afterBeatEnd, cadenceDuration } from "../../src/stage/player.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const markup = fs.readFileSync(path.resolve(__dirname, "../../src/stage/stage.html"), "utf8");
const tale = demoTale();
const $ = (id: string) => document.getElementById(id) as HTMLElement;

afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

describe("READ-P16 captions follow the layers", () => {
  beforeEach(() => { document.body.innerHTML = markup; });

  it("for any beat and layer settings: Hausa first, English only when on and not exam, hikima only on the flagged beat", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: tale.beats.length - 1 }), fc.boolean(), fc.boolean(), (i, showEn, exam) => {
        const beat = tale.beats[i];
        renderCaptions(document, tale, beat, { showEn, exam });
        const stack = document.querySelector(".caption-stack") as HTMLElement;
        const order = [...stack.children].map((c) => c.id);
        expect(order.indexOf("sub-boko-wrap")).toBeLessThan(order.indexOf("sub-en"));
        expect($("sub-en").hidden).toBe(!showEn); // PACK-R3.1 supersedes: Exam masks (blur, aria-hidden), it no longer hides; see docs/spec-issues.md 24 Nov PACK 2.1
        expect($("sub-en").textContent).toBe(beat.en);
        expect($("hikima-card").hidden).toBe(!beat.isHikima);
        if (beat.isHikima) expect($("hikima-ha").textContent).toBe(tale.hikima.ha);
      }),
    );
  });

  it("READ-R9.3 a beat without audio says Text preview", () => {
    expect(badgeFor({ audio: null })).toBe("Text preview");
    expect(badgeFor({ audio: "/audio/auta-dodo/01.synthetic.opus" })).toBe("Synthetic voice");
    expect(badgeFor({ audio: "/audio/auta-dodo/01.spitch.opus" })).toBe("Synthetic voice");
    expect(badgeFor({ audio: "/audio/auta-dodo/01.opus" })).toBe("Human narration");
  });

  it("cadence duration is the last word's end plus the tail, or 4.5 s for an empty beat", () => {
    expect(cadenceDuration([{ w: "a", t0: 0, t1: 2 }])).toBeCloseTo(2.35);
    expect(cadenceDuration([])).toBeCloseTo(4.85);
  });
});

describe("READ-R9.4 speeds and loop", () => {
  it("the three speeds are 0.75, 1 and 1.15", () => {
    expect(SPEEDS).toEqual([0.75, 1, 1.15]);
    document.body.innerHTML = markup;
    expect([...document.querySelectorAll<HTMLElement>("[data-set-speed]")].map((b) => Number(b.dataset.setSpeed))).toEqual([0.75, 1, 1.15]);
    expect($("btn-loop-toggle").getAttribute("aria-pressed")).toBe("false");
  });

  it("afterBeatEnd: loop replays, otherwise the next beat, and the last beat stops", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 40 }), fc.nat(), fc.boolean(), (count, raw, loop) => {
        const index = raw % count;
        const r = afterBeatEnd({ loop, index, count });
        if (loop) expect(r).toBe("replay");
        else expect(r).toBe(index < count - 1 ? "next" : "stop");
      }),
    );
  });
});

describe("READ-P18 and READ-R9.2 controls are named, nav controls carry their Hausa word", () => {
  it("prev, play and next include baya, kunna karatu and gaba", () => {
    document.body.innerHTML = markup;
    expect($("btn-prev").getAttribute("aria-label")).toMatch(/baya/);
    expect($("btn-play").getAttribute("aria-label")).toMatch(/kunna karatu/);
    expect($("btn-next").getAttribute("aria-label")).toMatch(/gaba/);
  });

  it("every button in the mounted stage has an accessible name, and step dots name their beat", async () => {
    installBrowserStubs();
    const el = host();
    const h = mountStage(el, tale, { skipGate: true });
    await h.ready;
    for (const b of el.querySelectorAll("button")) {
      const name = (b.getAttribute("aria-label") ?? b.textContent ?? "").trim();
      expect(name.length, b.outerHTML.slice(0, 80)).toBeGreaterThan(0);
    }
    const dots = [...$("steps").querySelectorAll("button")];
    expect(dots.length).toBe(tale.beats.length);
    dots.forEach((d, i) => expect(d.getAttribute("aria-label")).toMatch(new RegExp(`${i + 1}`)));
    expect($("beat-counter").textContent).toBe(`1 / ${tale.beats.length}`);
    expect($("audio-badge").textContent).toBe("Text preview");
    h.destroy();
  });
});
