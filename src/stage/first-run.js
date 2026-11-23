// First-run level (READ-R13, decision D16). Pure.

export const LEVELS = ["gentle", "night", "fulldark", "nightmare"];

/** @param {string} l */
// An unknown or missing level fails closed to gentle, never to a scarier level (review carry-over, FRIGHT-R1.3).
export const normLevel = (l) => (l === "full-dark" ? "fulldark" : LEVELS.includes(l) ? l : "gentle");
const rank = (l) => LEVELS.indexOf(normLevel(l));
const lower = (a, b) => (rank(a) <= rank(b) ? normLevel(a) : normLevel(b));

/** Defaults from docs/interfaces.md 1.5 (D19): the intensity at which each level opens. Below night only Gentle remains. */
export const DEFAULT_THRESHOLDS = { nightmare: 0.9, fulldark: 0.5, night: 0.2 };

/**
 * The highest level the reader may choose: config `maxIntensity` (lowered, never raised, by the reader's
 * `intensityCap`) mapped through `levelThresholds`, and the top level's on/off switch (D15).
 */
function ceiling(cfg = {}) {
  const th = { ...DEFAULT_THRESHOLDS, ...(cfg.levelThresholds ?? {}) };
  const cfgMax = Number.isFinite(cfg.maxIntensity) ? cfg.maxIntensity : 1;
  const m = Number.isFinite(cfg.intensityCap) ? Math.min(cfgMax, cfg.intensityCap) : cfgMax;
  let top = "gentle";
  for (const l of ["night", "fulldark", "nightmare"]) if (m >= th[l]) top = l;
  return cfg.topLevelEnabled === false ? lower(top, "fulldark") : top;
}

/** The highest level the reader may choose (global max intensity, and the top level's on/off switch). */
export const levelCeiling = ceiling;
export const levelRank = rank;

/**
 * @param {boolean} firstRunDone
 * @param {string} taleLevel the tale's own fright.level
 * @param {string | undefined} readerChoice the reader's last explicit choice, if any
 * @param {{firstRunLevel?: string, maxIntensity?: number, levelThresholds?: object, intensityCap?: number, topLevelEnabled?: boolean}} cfg from config/fright.json
 * @param {boolean} reducedMotion
 * @returns {"gentle"|"night"|"fulldark"|"nightmare"}
 */
export function startLevel(firstRunDone, taleLevel, readerChoice, cfg = {}, reducedMotion = false) {
  if (reducedMotion) return "gentle";
  const cap = lower(taleLevel, ceiling(cfg));
  if (!firstRunDone) return lower(cap, cfg.firstRunLevel ?? "night");
  return readerChoice ? lower(cap, readerChoice) : cap;
}

/** One step darker, within the global ceiling and the tale's own level (the "Go darker" control, FRIGHT-R9.3). */
export function goDarker(level, cfg = {}, taleLevel = "nightmare") {
  const next = LEVELS[Math.min(rank(level) + 1, LEVELS.length - 1)];
  const cap = lower(taleLevel, ceiling(cfg));
  return rank(next) <= rank(cap) ? next : normLevel(level);
}

/** The highest level for this tale: the tale's own level capped by the global ceiling. */
export const levelCap = (taleLevel, cfg = {}) => lower(taleLevel, ceiling(cfg));
