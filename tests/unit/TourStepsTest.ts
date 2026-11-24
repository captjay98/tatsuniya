// JUDGE 1.2 and 1.3. Requirements JUDGE-R1.1, JUDGE-R1.7. Property JUDGE-P1.
// The four stops of the 90-second tour, applyStep, and the honest-count end (D22).
import { describe, expect, it } from "vitest";
import { TOUR_STEPS, TOUR_END, applyStep, applyAll, type TourControls } from "../../src/lib/tour";
import { FREE_TIER } from "../../scripts/lib/catalogue.mjs";

function recorder() {
  const calls: string[] = [];
  const ctl: TourControls = {
    goTo: (tale, beat) => calls.push(`goTo ${tale} ${beat}`),
    setFright: (level) => calls.push(`fright ${level}`),
    open: (what) => calls.push(`open ${what}`),
  };
  return { calls, ctl };
}

describe("TOUR_STEPS (JUDGE-R1.1)", () => {
  it("has exactly four steps with unique ids and labels", () => {
    expect(TOUR_STEPS).toHaveLength(4);
    expect(new Set(TOUR_STEPS.map((s) => s.id)).size).toBe(4);
    for (const s of TOUR_STEPS) expect(s.label.trim().length).toBeGreaterThan(0);
  });

  it("lands on Beat 1, Beat 2, Beat 2's source sheet and Beat 4 in Full Dark, all in auta-dodo", () => {
    expect(TOUR_STEPS.map((s) => [s.tale, s.beat, s.fright ?? null, s.open ?? null])).toEqual([
      ["auta-dodo", 0, null, "gate"],
      ["auta-dodo", 1, null, "gloss"],
      ["auta-dodo", 1, null, "source"],
      ["auta-dodo", 3, "fulldark", "stones"],
    ]);
  });
});

describe("applyStep (JUDGE-P1)", () => {
  it("goes to the beat first, then sets the level, then opens the named thing", () => {
    const { calls, ctl } = recorder();
    applyStep(TOUR_STEPS[3]!, ctl);
    expect(calls).toEqual(["goTo auta-dodo 3", "fright fulldark", "open stones"]);
  });

  it("does not touch the fright level when a step names none", () => {
    const { calls, ctl } = recorder();
    applyStep(TOUR_STEPS[0]!, ctl);
    expect(calls).toEqual(["goTo auta-dodo 0", "open gate"]);
  });

  it("applying all four in order from a fresh page succeeds and visits every stop", () => {
    const { calls, ctl } = recorder();
    applyAll(ctl);
    expect(calls.filter((c) => c.startsWith("goTo"))).toEqual(["goTo auta-dodo 0", "goTo auta-dodo 1", "goTo auta-dodo 1", "goTo auta-dodo 3"]);
    expect(calls.filter((c) => c.startsWith("open"))).toEqual(["open gate", "open gloss", "open source", "open stones"]);
  });

  it("applying a step twice (Repeat) gives the same calls", () => {
    const a = recorder();
    const b = recorder();
    applyStep(TOUR_STEPS[1]!, a.ctl);
    applyStep(TOUR_STEPS[1]!, b.ctl);
    applyStep(TOUR_STEPS[1]!, b.ctl);
    expect(b.calls).toEqual([...a.calls, ...a.calls]);
  });

  it("never throws the tour away when a control fails: the error is returned, the reader stays usable", () => {
    const ctl: TourControls = { goTo: () => { throw new Error("no stage"); }, setFright: () => {}, open: () => {} };
    expect(applyStep(TOUR_STEPS[0]!, ctl)).toEqual({ ok: false, error: "no stage" });
  });
});

describe("the honest-count end (JUDGE-R1.7, D22)", () => {
  const copy = JSON.stringify({ TOUR_STEPS, TOUR_END });

  it("links to the shelf and says 'Seven tales, with more to come'", () => {
    expect(TOUR_END.href).toBe("/shelf");
    expect(TOUR_END.sentence).toBe("Seven tales, with more to come");
  });

  it("never says ten tales, and says no other count of tales", () => {
    expect(copy).not.toMatch(/\bten\b\s+tales|\b10\s+tales/i);
    expect(copy).not.toMatch(/\b(?:three|four|five|six|eight|nine|ten|\d+)\s+(?:launch\s+)?tales\b/i);
  });

  it("names the three free tales, equal to the catalogue's free tier", () => {
    expect(TOUR_END.freeTales.map((t) => t.id)).toEqual([...FREE_TIER]);
    expect(TOUR_END.freeTales).toHaveLength(3);
    for (const t of TOUR_END.freeTales) expect(t.title.length).toBeGreaterThan(0);
  });

  it("says stretch tales are 'Coming', not launch tales", () => {
    expect(TOUR_END.stretchNote).toMatch(/Coming/);
    expect(TOUR_END.stretchNote).not.toMatch(/\d/);
  });
});
