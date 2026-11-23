// FRIGHT 1.5. Properties FRIGHT-P3, P18. Requirements FRIGHT-R8.1 to R8.4, R8.6, R8.7.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { checkBudget, mayPlay, record } from "../../src/stage/dread-budget.js";

const KINDS = ["sound", "lamp", "text", "creature", "clip", "haptic"];
const MONSTER = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };
const OTHER = { ...MONSTER, maxPeaks: 1, maxTotalScore: 8 };
const mk = (n: number, events: object[], budget: object = MONSTER) => ({
  beats: Array.from({ length: n }, (_, i) => ({ n: i + 1 })),
  fright: { events, budget },
});
const ev = (beat: number, score: number, kind = "sound") => ({ beat, kind, score });

describe("checkBudget (FRIGHT-P18)", () => {
  it("passes a compliant monster tale and a compliant other tale", () => {
    expect(checkBudget(mk(10, [ev(3, 2), ev(5, 4), ev(9, 3)]), cfg)).toEqual({ ok: true, errors: [] });
    expect(checkBudget(mk(10, [ev(4, 4), ev(7, 2)], OTHER), cfg).ok).toBe(true);
  });
  it("fails exactly on too many peaks, from the tale's own budget", () => {
    const events = [ev(3, 4), ev(6, 4)];
    expect(checkBudget(mk(10, events, OTHER), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, events, MONSTER), cfg).ok).toBe(true);
  });
  it("fails on total score, vibration pulses, quiet start, quiet close, recovery", () => {
    expect(checkBudget(mk(20, [ev(3, 3), ev(5, 3), ev(8, 3), ev(11, 3), ev(14, 3), ev(17, 3), ev(18, 1)], MONSTER), cfg).errors.join()).toMatch(/total/i);
    expect(checkBudget(mk(20, [ev(5, 4, "haptic"), ev(9, 4, "haptic"), ev(13, 4, "haptic")]), cfg).errors.join()).toMatch(/vibration/i);
    expect(checkBudget(mk(10, [ev(1, 4)]), cfg).errors.join()).toMatch(/quiet start/i);
    expect(checkBudget(mk(10, [ev(10, 5)]), cfg).errors.join()).toMatch(/quiet close/i);
    expect(checkBudget(mk(10, [ev(4, 4), ev(6, 2)]), cfg).errors.join()).toMatch(/recovery/i);
    expect(checkBudget(mk(10, [ev(4, 4), ev(7, 2)]), cfg).ok).toBe(true);
    expect(checkBudget(mk(10, [ev(4, 4), ev(4, 2)]), cfg).ok).toBe(true);
  });
  it("20 percent quiet start: first beat of 5, first two of 10", () => {
    expect(checkBudget(mk(5, [ev(2, 4)]), cfg).ok).toBe(true);
    expect(checkBudget(mk(10, [ev(2, 4)]), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [ev(3, 4)]), cfg).ok).toBe(true);
  });
  it("rejects bad events and a budget looser than the site ceilings", () => {
    expect(checkBudget(mk(10, [ev(0, 3)]), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [ev(11, 3)]), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [ev(4, 6)]), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [ev(4, 2.5)]), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [{ beat: 4, kind: "gore", score: 2 }]), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [], { ...MONSTER, maxPeaks: 4 }), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [], { ...MONSTER, maxTotalScore: 19 }), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [], { ...MONSTER, maxVibrationPulses: 3 }), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [], { ...MONSTER, peakThreshold: 3 }), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [], { ...MONSTER, minRecoverySeconds: 7 }), cfg).ok).toBe(false);
    expect(checkBudget(mk(10, [], { ...MONSTER, peakThreshold: 5, minRecoverySeconds: 12 }), cfg).ok).toBe(true);
    expect(checkBudget({ beats: [{}], fright: { events: [] } }, cfg).ok).toBe(false);
    expect(checkBudget(mk(10, []), {}).ok).toBe(false);
  });
  it("changing a config number changes the verdict with no code change", () => {
    const tale = mk(10, [ev(3, 4), ev(7, 4), ev(10, 3)]);
    expect(checkBudget(tale, cfg).ok).toBe(true);
    const tight = { ...cfg, ceilings: { ...cfg.ceilings, maxPeaks: 1 } };
    expect(checkBudget(tale, tight).ok).toBe(false);
    expect(checkBudget(tale, { ...cfg, quietStartShare: 0.5 }).ok).toBe(false);
    expect(checkBudget(mk(10, [ev(4, 4), ev(6, 2)]), { ...cfg, recoveryBeats: 1 }).ok).toBe(true);
  });
  it("is generated-consistent: ok iff the independent counts hold", () => {
    const arb = fc.array(fc.record({ beat: fc.integer({ min: 1, max: 12 }), kind: fc.constantFrom(...KINDS), score: fc.integer({ min: 1, max: 5 }) }), { maxLength: 8 });
    fc.assert(
      fc.property(arb, (events) => {
        const peaks = events.filter((e) => e.score >= 4);
        const r = checkBudget(mk(12, events, OTHER), cfg);
        if (peaks.length > OTHER.maxPeaks) expect(r.ok).toBe(false);
        if (events.reduce((a, e) => a + e.score, 0) > OTHER.maxTotalScore) expect(r.ok).toBe(false);
        if (r.ok) {
          expect(peaks.length).toBeLessThanOrEqual(1);
          for (const p of peaks) expect(p.beat).toBeGreaterThan(2);
          for (const p of peaks) expect(p.beat).toBeLessThan(12);
        }
      }),
    );
  });
});

describe("mayPlay (FRIGHT-P3)", () => {
  const ctx = { beatCount: 10 };
  it("plays a first event, drops a repeat and never replays a dropped one", () => {
    const e = ev(5, 3);
    expect(mayPlay(MONSTER, [], e, 10, ctx)).toEqual({ play: true, reason: "ok" });
    const played = record([], e, 10, { play: true });
    expect(mayPlay(MONSTER, played, e, 99, ctx)).toMatchObject({ play: false, reason: "already-played" });
    const peak = ev(6, 4);
    const withDrop = record([], peak, 10, { play: false });
    expect(mayPlay(MONSTER, withDrop, peak, 999, ctx).play).toBe(false);
  });
  it("drops a peak beyond maxPeaks, a total beyond maxTotalScore and a pulse beyond the cap", () => {
    let played: object[] = [];
    played = record(played, ev(3, 4), 0, { play: true });
    expect(mayPlay(OTHER, played, ev(8, 4), 100, ctx)).toMatchObject({ play: false, reason: "max-peaks" });
    const loads = [ev(3, 3), ev(4, 3), ev(5, 3)].reduce((p, e) => record(p, e, 0, { play: true }), [] as object[]);
    expect(mayPlay(OTHER, loads, ev(6, 2), 100, ctx)).toMatchObject({ play: false, reason: "max-total" });
    const hap = [ev(3, 4, "haptic"), ev(6, 4, "haptic")].reduce((p, e, i) => record(p, e, i * 50, { play: true }), [] as object[]);
    expect(mayPlay(MONSTER, hap, ev(9, 4, "haptic"), 500, ctx)).toMatchObject({ play: false });
  });
  it("drops an event of score 2+ within recoverySeconds or the next 2 beats of a peak, not before the peak", () => {
    const played = record([], ev(5, 4), 100, { play: true });
    expect(mayPlay(MONSTER, played, ev(6, 2), 120, ctx).reason).toBe("recovering");
    expect(mayPlay(MONSTER, played, ev(7, 3), 200, ctx).reason).toBe("recovering");
    expect(mayPlay(MONSTER, played, ev(8, 3), 105, ctx).reason).toBe("recovering");
    expect(mayPlay(MONSTER, played, ev(8, 3), 108, ctx).play).toBe(true);
    expect(mayPlay(MONSTER, played, ev(6, 1), 101, ctx).play).toBe(true);
    expect(mayPlay(MONSTER, played, ev(5, 2), 100, ctx).play).toBe(true);
  });
  it("drops a peak in the quiet start and the last beat", () => {
    expect(mayPlay(MONSTER, [], ev(1, 4), 0, ctx).reason).toBe("quiet-start");
    expect(mayPlay(MONSTER, [], ev(10, 5), 0, ctx).reason).toBe("quiet-close");
  });
  it("P3: any visit order never breaks the budget", () => {
    const events = [ev(3, 3), ev(5, 4), ev(6, 2), ev(8, 4), ev(9, 5), ev(2, 2), ev(7, 4)];
    fc.assert(
      fc.property(fc.array(fc.tuple(fc.nat(events.length - 1), fc.integer({ min: 0, max: 40 })), { maxLength: 40 }), (visits) => {
        let played: { beat: number; score: number; at: number; dropped?: boolean }[] = [];
        let clock = 0;
        for (const [i, dt] of visits) {
          clock += dt;
          const e = events[i] as { beat: number; kind: string; score: number };
          const r = mayPlay(MONSTER, played, e, clock, { beatCount: 12 });
          played = record(played, e, clock, r) as typeof played;
        }
        const ok = played.filter((p) => !p.dropped);
        expect(ok.filter((p) => p.score >= 4).length).toBeLessThanOrEqual(3);
        expect(ok.reduce((a, p) => a + p.score, 0)).toBeLessThanOrEqual(18);
        const keys = played.map((p) => `${p.beat}:${(p as { kind?: string }).kind}:${p.score}`);
        expect(new Set(keys).size).toBe(keys.length);
        for (const p of ok.filter((x) => x.score >= 4))
          for (const q of ok) {
            if (q === p || q.score < 2) continue;
            if (q.at >= p.at) {
              if (q.beat > p.beat) expect(q.at - p.at >= 8 && q.beat - p.beat > 2).toBe(true);
            }
          }
      }),
    );
  });
});
