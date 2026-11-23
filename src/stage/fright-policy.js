// Fright policy (FRIGHT-R1, R9). Pure. Every number comes from config/fright.json (passed as `cfg`).
// Reuses the level ladder and ceiling from first-run.js.
import { LEVELS, normLevel, levelCeiling, levelRank } from "./first-run.js";

const lowest = (...ls) => ls.reduce((a, b) => (levelRank(a) <= levelRank(b) ? a : b));

/**
 * The lowest of the tale's level, the reader's setting and the level `maxIntensity` allows (FRIGHT-R9.3).
 * Reduced Motion forces Gentle (D16). The reader can only lower: cfg.maxIntensity is the ceiling, the argument may only be lower.
 * @returns {"gentle"|"night"|"fulldark"|"nightmare"}
 */
export function effectiveMode(taleLevel, readerMode, maxIntensity, cfg = {}, reducedMotion = false) {
  if (reducedMotion) return "gentle";
  // The argument is a reader cap: levelCeiling takes the lower of cfg.maxIntensity and intensityCap.
  const allowed = levelCeiling({ ...cfg, intensityCap: Number.isFinite(maxIntensity) ? maxIntensity : undefined });
  return lowest(normLevel(taleLevel), normLevel(readerMode ?? "night"), allowed);
}

/** Identity of a scare event within a tale (one play per read-through). */
export const eventKey = (e) => `${e.beat}:${e.kind}:${e.score}`;

const DARK = new Set(["fulldark", "nightmare"]);

/**
 * What the stage may do on one beat.
 * @param {{tale: object, beatIdx: number, mode: string, reducedMotion?: boolean, played?: object[], maxIntensity?: number, cfg?: object}} a
 *   `mode` is the reader's setting (it is capped here, so an already-effective mode is safe).
 * @returns {{mode: string, narrow: boolean, creepRate: number, silenceMs: number, events: object[], vibrate: boolean, bed: "ambient"|"full", lampOut: number, wordDrop: number}}
 */
export function effectsFor({ tale, beatIdx, mode, reducedMotion = false, played = [], maxIntensity, cfg = {} }) {
  const fr = tale?.fright ?? {};
  const eff = effectiveMode(fr.level, mode, maxIntensity, cfg, reducedMotion);
  const calm = eff === "gentle" || reducedMotion;
  const dark = DARK.has(eff) && !reducedMotion;
  const dread = Number(fr.dread?.[beatIdx] ?? 0);
  const beat = beatIdx + 1;

  const cap = cfg.levelScoreCap?.[eff] ?? 0;
  const done = new Set((played ?? []).map(eventKey));
  const events = calm
    ? []
    : (fr.events ?? [])
        .filter((e) => e.beat === beat && e.score <= cap && !done.has(eventKey(e)))
        .map((e) => ({ ...e, strength: Math.min(Number.isFinite(maxIntensity) ? maxIntensity : 1, Number.isFinite(cfg.maxIntensity) ? cfg.maxIntensity : 1) }));
  const has = (kind) => events.some((e) => e.kind === kind);

  return {
    mode: eff,
    narrow: dark && dread >= (cfg.narrowDread ?? 0.7),
    creepRate: dark && dread >= (cfg.creepDread ?? 0.5) ? (cfg.creepBaseRate ?? 0) : 0,
    silenceMs: !calm && (fr.silenceBefore ?? []).includes(beat) ? (cfg.silenceMs ?? 0) : 0,
    events,
    vibrate: dark && has("haptic"),
    bed: eff === "gentle" ? "ambient" : "full",
    lampOut: has("lamp") ? (cfg.lampOutMs ?? 0) : 0,
    wordDrop: has("text") ? (cfg.maxDroppedWords ?? 0) : 0,
  };
}

export { LEVELS };
