// MKT 5.1 (MKT-R3.1, R3.2, R3.4, R3.6, R3.8; MKT-P9, MKT-P3). The trailer timeline: a pure function of config/trailer.json.
// No zod and no DOM here, so the lazy player and scripts/render-trailer.mjs share it cheaply. Erasable TypeScript only.
import type { TrailerConfig } from "../../content/marketing/lib/schema";

/** MKT-R3.6: the held silence before the end card lasts at least this long. */
export const SILENCE_MIN_SECONDS = 1.5;
/** MKT-R3.1: the shot durations sum to the length within this. */
export const SUM_TOLERANCE = 0.5;
/** The one peak sting sits this long before the end of its shot (design.md: 33.0 s in a shot that ends at 34.5 s). */
export const PEAK_LEAD_SECONDS = 1.5;

type Cfg = Pick<TrailerConfig, "targetSeconds" | "minSeconds" | "maxSeconds" | "shots" | "hausaLines" | "clipBudgetPerTaleBytes">;
export type Shot = TrailerConfig["shots"][number];
export type Cue = { shot: string; name: string; at: number };
export type Timeline = {
  seconds: number;
  shots: Shot[];
  cues: Cue[];
  peak: { at: number } | null;
  silence: { at: number; dur: number };
  endCard: { at: number; dur: number };
  hausa: TrailerConfig["hausaLines"];
  /** Moments of a visible brightness spike. Only the peak sting makes one. */
  flashes: number[];
};

const PEAK = "peak-sting";
const near = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol;

/** Every rule of MKT-P9 that a config can break, as plain sentences. An empty list means the config is valid. */
export function trailerProblems(c: Cfg): string[] {
  const p: string[] = [];
  const { shots } = c;
  if (!(c.minSeconds <= c.targetSeconds && c.targetSeconds <= c.maxSeconds)) p.push("target must lie within min and max");
  if (shots.length < 3) { p.push("a trailer needs at least a hold, a silence and an end card"); return p; }
  let at = 0;
  const ids = new Set<string>();
  shots.forEach((s) => {
    if (ids.has(s.id)) p.push(`duplicate shot id ${s.id}`);
    ids.add(s.id);
    if (!near(s.at, at)) p.push(`shots must be contiguous: ${s.id} starts at ${s.at}, expected ${at}`);
    at = s.at + s.dur;
  });
  if (Math.abs(at - c.targetSeconds) > SUM_TOLERANCE) p.push(`shot durations sum to ${at}, not the length ${c.targetSeconds} within ${SUM_TOLERANCE} s`);
  const silence = shots[shots.length - 2]!;
  if (!silence.sound.includes("silence") || silence.sound.some((n) => n !== "silence")) p.push(`the shot before the end card (${silence.id}) must be held silence`);
  if (silence.dur < SILENCE_MIN_SECONDS) p.push(`the silence before the end card is ${silence.dur} s, under ${SILENCE_MIN_SECONDS} s`);
  const peaks = shots.reduce((n, s) => n + s.sound.filter((x) => x === PEAK).length, 0);
  if (peaks > 1) p.push(`at most one peak sting in the film, found ${peaks}`);
  const third = shots[2]!;
  const ga = c.hausaLines.filter((h) => h.shot === third.id);
  if (ga.length === 0) p.push("the Hausa line `Ga ta nan` must be in shot 3");
  for (const h of c.hausaLines) {
    if (h.shot !== third.id) p.push(`Hausa line ${h.id} is in ${h.shot}, not shot 3`);
    if (h.earCheck !== "pending" && h.earCheck !== "done") p.push(`Hausa line ${h.id} has no earCheck recorded`);
    if (h.lang !== "ha") p.push(`Hausa line ${h.id} is not lang ha`);
  }
  const perTale = new Map<string, number>();
  for (const s of shots) if (s.clip) perTale.set(s.clip.tale, (perTale.get(s.clip.tale) ?? 0) + s.clip.bytes);
  for (const [tale, bytes] of perTale) if (bytes > c.clipBudgetPerTaleBytes) p.push(`clip bytes taken from ${tale} are ${bytes}, over the budget ${c.clipBudgetPerTaleBytes}`);
  return p;
}

/**
 * Stretch or trim the holds so the film is `seconds` long. The held silence and the end card keep their length.
 * Throws RangeError outside min and max. The input is not changed.
 */
export function scaleTo<T extends Cfg>(c: T, seconds: number): T {
  if (!Number.isFinite(seconds) || seconds < c.minSeconds || seconds > c.maxSeconds) {
    throw new RangeError(`trailer length ${seconds} is outside ${c.minSeconds} to ${c.maxSeconds} seconds`);
  }
  const shots = c.shots;
  const fixed = shots.slice(-2).reduce((n, s) => n + s.dur, 0);
  const holds = shots.slice(0, -2);
  const holdSum = holds.reduce((n, s) => n + s.dur, 0);
  const f = holdSum > 0 ? (seconds - fixed) / holdSum : 1;
  if (!(f > 0)) throw new RangeError(`trailer length ${seconds} leaves no room for the holds`);
  let at = 0;
  const out = shots.map((s, i) => {
    const dur = i < holds.length ? s.dur * f : s.dur;
    const n = { ...s, at, dur };
    at += dur;
    return n;
  });
  return { ...c, targetSeconds: seconds, shots: out };
}

/** The checked timeline for a requested length (default: the config's own). Throws on any problem. */
export function trailerTimeline(config: Cfg, seconds: number = config.targetSeconds): Timeline {
  const c = seconds === config.targetSeconds ? config : scaleTo(config, seconds);
  const problems = trailerProblems(c);
  if (problems.length) throw new Error(`trailer config is invalid: ${problems.join("; ")}`);
  const cues: Cue[] = [];
  let peak: Timeline["peak"] = null;
  for (const s of c.shots) {
    for (const name of s.sound) {
      let at = s.at;
      if (name === PEAK) { at = s.at + Math.max(0, s.dur - Math.min(PEAK_LEAD_SECONDS, s.dur / 2)); peak = { at }; }
      if (name === "cut") at = s.at + s.dur;
      cues.push({ shot: s.id, name, at });
    }
  }
  const sil = c.shots[c.shots.length - 2]!;
  const end = c.shots[c.shots.length - 1]!;
  return {
    seconds: c.targetSeconds,
    shots: c.shots,
    cues,
    peak,
    silence: { at: sil.at, dur: sil.dur },
    endCard: { at: end.at, dur: end.dur },
    hausa: c.hausaLines,
    flashes: peak ? [peak.at] : [],
  };
}

/** The most flashes in any one-second window (WCAG 2.3.1 asks for fewer than 3). */
export function flashCount(t: Pick<Timeline, "flashes">): number {
  let best = 0;
  for (const a of t.flashes) best = Math.max(best, t.flashes.filter((b) => b >= a && b < a + 1).length);
  return best;
}

/** The Calm cut (MKT-R3.6): same shots and length, no peak sting, no flicker. The lamp-out becomes a cross-fade to black. */
export function calmCut(t: Timeline): Timeline {
  return { ...t, cues: t.cues.filter((c) => c.name !== PEAK), peak: null, flashes: [] };
}
