// Loading and guarding config/fright.json (FRIGHT-R9.4, R9.5, R9.6, R8.5). Pure. Fails closed:
// a missing or malformed value gives the calmer outcome, never the scarier one.
import { LEVELS, normLevel, DEFAULT_THRESHOLDS, levelRank } from "./first-run.js";

const clamp01 = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/**
 * Validate the parsed config. Other keys pass through unchanged; the guarded ones are normalised.
 * @param {any} raw parsed config/fright.json
 * @returns {any} the config with `maxIntensity`, `firstRunLevel` and `topLevelEnabled` normalised
 */
export function loadFrightConfig(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return {
    ...r,
    maxIntensity: clamp01(r.maxIntensity),
    // D16: a missing key means Night; a present but unknown value means Gentle (normLevel).
    firstRunLevel: r.firstRunLevel === undefined ? "night" : normLevel(r.firstRunLevel),
    topLevelEnabled: r.topLevelEnabled === true,
    // A threshold of 0 or less would open a level at any intensity: it falls back to the default (fail closed).
    levelThresholds: Object.fromEntries(
      Object.entries(DEFAULT_THRESHOLDS).map(([k, d]) => {
        const v = r.levelThresholds?.[k];
        return [k, Number.isFinite(v) && v > 0 ? v : d];
      }),
    ),
  };
}

/**
 * The limits the reader engine passes to `startLevel` and `levelCeiling`, built from the loaded (fail-closed) config.
 * @param {any} raw parsed config/fright.json
 */
export function frightLimitsFrom(raw) {
  const c = loadFrightConfig(raw);
  return { maxIntensity: c.maxIntensity, levelThresholds: c.levelThresholds, topLevelEnabled: c.topLevelEnabled, firstRunLevel: c.firstRunLevel };
}

/**
 * The intensity the reader's session may use: the reader can only lower the config value (FRIGHT-R9.4).
 * @param {{maxIntensity: number}} cfg a loaded config
 * @param {number | undefined} readerValue the reader's own limit, if any
 */
export function readerIntensity(cfg, readerValue) {
  const top = clamp01(cfg?.maxIntensity);
  return Number.isFinite(readerValue) ? Math.min(top, clamp01(readerValue)) : top;
}

/**
 * Why a level cannot be chosen, or null when it can (FRIGHT-R9.6). Gentle is always available.
 * @param {string} level the level asked about
 * @param {string} taleLevel the tale's own fright.level
 * @param {object} cfg a loaded config
 * @returns {string | null} a reason clause, for "<Level> is unavailable because ..."
 */
export function levelUnavailable(level, taleLevel, cfg) {
  const want = normLevel(level);
  if (want === "gentle") return null;
  if (levelRank(want) > levelRank(taleLevel)) return "this tale does not go that dark";
  if (want === "nightmare" && cfg?.topLevelEnabled !== true) return "the top level is turned off";
  const th = { ...DEFAULT_THRESHOLDS, ...(cfg?.levelThresholds ?? {}) };
  if (!(clamp01(cfg?.maxIntensity) >= th[want])) return "the maximum intensity setting is below what this level needs";
  return null;
}

export { LEVELS };
