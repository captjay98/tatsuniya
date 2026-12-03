// MKT 5.1 (MKT-R3.1, R3.2, R3.4, R3.6, R3.8; MKT-P9, MKT-P3). The trailer timeline is consistent, safe and honest about Hausa.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { readFileSync } from "node:fs";
import { trailerTimeline, scaleTo, trailerProblems, calmCut, flashCount, SILENCE_MIN_SECONDS } from "../../src/lib/marketing/trailer-timeline";

const real = JSON.parse(readFileSync("config/trailer.json", "utf8"));
const clone = <T,>(x: T): T => structuredClone(x);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("MKT-P9 trailerTimeline on config/trailer.json", () => {
  it("the default is 20 s (owner ruling, about 20 s suspense teaser), nine contiguous shots, the silence before the end card, one peak", () => {
    const t = trailerTimeline(real);
    expect(t.seconds).toBe(20);
    expect(t.shots).toHaveLength(9);
    t.shots.reduce((at, s) => { expect(s.at).toBeCloseTo(at, 9); return s.at + s.dur; }, 0);
    expect(t.silence.dur).toBeGreaterThanOrEqual(SILENCE_MIN_SECONDS);
    expect(t.silence.at + t.silence.dur).toBeCloseTo(t.endCard.at, 9);
    expect(t.cues.filter((c) => c.name === "peak-sting")).toHaveLength(1);
    expect(t.peak!.at).toBeCloseTo(13.5, 9); // the one sting, 1.5 s before the end of the lamp-death shot (12.0 to 15.0)
    expect(t.cues.filter((c) => c.shot === t.shots[7]!.id).every((c) => c.name === "silence")).toBe(true);
  });

  it("opens on black for at most 1.5 s, then cuts every 1.5 to 2.5 s over the plates, with no scan and no capture", () => {
    const t = trailerTimeline(real);
    expect(t.shots[0]!.plate).toBeNull();
    expect(t.shots[0]!.dur).toBeLessThanOrEqual(1.5);
    for (const s of t.shots.slice(1, 6)) { expect(s.plate).not.toBeNull(); expect(s.dur).toBeGreaterThanOrEqual(1.5); expect(s.dur).toBeLessThanOrEqual(2.5); }
    expect(t.shots.slice(1, 6).map((s) => s.plate)).toEqual(["auta-dodo/compound", "dodo-magic-door/door-horror", "baby-witch-town/s5", "cheated-death/s4", "water-of-ladi/s4"]);
    expect(t.shots[6]!.plate).toBe("auta-dodo/lair");
    expect(t.shots[6]!.feature).toBe("lamp-death");
    const durs = t.shots.slice(1, 6).map((s) => s.dur);
    expect(durs[durs.length - 1]!).toBeLessThan(durs[0]!); // the cuts speed up
    for (const s of t.shots) expect(s.capture ?? null).toBeNull();
    expect(JSON.stringify(real)).not.toMatch(/scans\//);
  });

  it("keeps `Ga ta nan` in shot 3 with an earCheck recorded (D18)", () => {
    const t = trailerTimeline(real);
    expect(t.hausa).toHaveLength(1);
    expect(t.hausa[0]).toMatchObject({ shot: t.shots[2]!.id, text: "Ga ta nan.", lang: "ha", earCheck: "pending" });
    const noEar = clone(real); delete noEar.hausaLines[0].earCheck;
    expect(trailerProblems(noEar).join(" ")).toMatch(/earCheck/);
    const moved = clone(real); moved.hausaLines[0].shot = "s4";
    expect(trailerProblems(moved).join(" ")).toMatch(/shot 3/);
    const gone = clone(real); gone.hausaLines = [];
    expect(trailerProblems(gone).join(" ")).toMatch(/shot 3/);
  });

  it("any length in min and max sums exactly and never stretches the silence or the end card", () => {
    fc.assert(fc.property(fc.double({ min: 16, max: 26, noNaN: true }), (len) => {
      const t = trailerTimeline(real, len);
      expect(t.seconds).toBeCloseTo(len, 9);
      expect(sum(t.shots.map((s) => s.dur))).toBeCloseTo(len, 6);
      expect(t.silence.dur).toBe(1.5);
      expect(t.endCard.dur).toBe(3.5);
      t.shots.reduce((at, s) => { expect(s.at).toBeCloseTo(at, 6); return s.at + s.dur; }, 0);
      expect(t.cues.filter((c) => c.name === "peak-sting")).toHaveLength(1);
      expect(t.peak!.at).toBeGreaterThanOrEqual(t.shots[6]!.at);
      expect(t.peak!.at).toBeLessThanOrEqual(t.shots[6]!.at + t.shots[6]!.dur);
    }));
  });

  it("a length outside min and max is refused", () => {
    fc.assert(fc.property(fc.oneof(fc.double({ min: -100, max: 15.99, noNaN: true }), fc.double({ min: 26.01, max: 500, noNaN: true }), fc.constantFrom(NaN, Infinity)), (len) => {
      expect(() => trailerTimeline(real, len)).toThrow(RangeError);
      expect(() => scaleTo(real, len)).toThrow(RangeError);
    }));
  });

  it("scaleTo returns a config whose target is the length and which validates", () => {
    const c = scaleTo(real, 18);
    expect(c.targetSeconds).toBe(18);
    expect(trailerProblems(c)).toEqual([]);
    expect(real.targetSeconds).toBe(20); // the input is not mutated
  });
});

describe("MKT-P9 generated configs", () => {
  const hold = fc.double({ min: 1.5, max: 8, noNaN: true });
  const cfg = fc.record({ holds: fc.array(hold, { minLength: 3, maxLength: 7 }), silence: fc.double({ min: 1.5, max: 3, noNaN: true }), end: fc.double({ min: 2, max: 5, noNaN: true }), shot3: fc.constantFrom("pending", "done") }).map(({ holds, silence, end, shot3 }) => {
    const c = clone(real);
    const durs = [...holds, silence, end];
    let at = 0;
    c.shots = durs.map((d, i) => {
      const s = { id: `s${i + 1}`, at, dur: d, plate: null, sound: i === durs.length - 2 ? ["silence"] : i === durs.length - 1 ? ["soft-tone"] : ["drone"], vo: null, caption: null };
      at += d;
      return s;
    });
    c.shots[holds.length - 1].sound = ["peak-sting", "cut"];
    c.targetSeconds = at; c.minSeconds = 1; c.maxSeconds = 100;
    c.hausaLines = [{ id: "ga-ta-nan", shot: "s3", text: "Ga ta nan.", lang: "ha", earCheck: shot3 }];
    return c;
  });

  it("is valid, and every requested length in range keeps the invariants", () => {
    fc.assert(fc.property(cfg, fc.double({ min: 0, max: 1, noNaN: true }), (c, u) => {
      expect(trailerProblems(c)).toEqual([]);
      const fixed = c.shots.at(-1)!.dur + c.shots.at(-2)!.dur;
      const len = fixed + 1 + u * 40;
      const t = trailerTimeline(c, len);
      expect(sum(t.shots.map((s) => s.dur))).toBeCloseTo(len, 6);
      expect(t.silence.dur).toBeCloseTo(c.shots.at(-2)!.dur, 9);
      expect(t.cues.filter((x) => x.name === "peak-sting")).toHaveLength(1);
    }));
  });

  it("refuses a second peak, a short silence, a gap and a sum that is off by more than 0.5 s", () => {
    fc.assert(fc.property(cfg, (c) => {
      const two = clone(c); two.shots[0].sound.push("peak-sting");
      expect(trailerProblems(two).join(" ")).toMatch(/peak/);
      const short = clone(c); short.shots.at(-2)!.dur = 1.49;
      expect(trailerProblems(short).join(" ")).toMatch(/silence/);
      const gap = clone(c); gap.shots[1].at += 0.1;
      expect(trailerProblems(gap).join(" ")).toMatch(/contiguous/);
      const off = clone(c); off.targetSeconds = c.targetSeconds + 0.51;
      expect(trailerProblems(off).join(" ")).toMatch(/sum/);
    }));
  });
});

describe("MKT-P3 / MKT-R3.4 clips from a tale", () => {
  const withClips = (...bytes: number[]) => {
    const c = clone(real);
    bytes.forEach((b, i) => { c.shots[i === 0 ? 1 : 3].clip = { tale: "auta-dodo", bytes: b }; });
    return c;
  };
  it("accepts clips whose bytes from one tale stay at or under clipBudgetPerTaleBytes", () => {
    expect(trailerProblems(withClips(300000, 300000))).toEqual([]);
    expect(trailerProblems(withClips(600000))).toEqual([]);
  });
  it("refuses a clip taken from a tale when the bytes exceed the budget (alone or summed)", () => {
    expect(trailerProblems(withClips(600001)).join(" ")).toMatch(/clip/);
    expect(trailerProblems(withClips(300000, 300001)).join(" ")).toMatch(/clip/);
    expect(() => trailerTimeline(withClips(600001))).toThrow(/clip/);
  });
  it("a budget of another tale is separate", () => {
    const c = withClips(500000, 500000);
    c.shots[3].clip.tale = "gizo-greedy-birds";
    expect(trailerProblems(c)).toEqual([]);
  });
});

describe("MKT-R3.6 safety on the timeline", () => {
  it("fewer than 3 flashes in any second, and the Calm cut has no peak and no flicker", () => {
    const t = trailerTimeline(real);
    expect(flashCount(t)).toBeLessThan(3);
    const calm = calmCut(t);
    expect(calm.cues.some((c) => c.name === "peak-sting")).toBe(false);
    expect(calm.peak).toBeNull();
    expect(flashCount(calm)).toBe(0);
    expect(calm.seconds).toBe(t.seconds);
    expect(calm.shots.map((s) => s.id)).toEqual(t.shots.map((s) => s.id));
  });
});
