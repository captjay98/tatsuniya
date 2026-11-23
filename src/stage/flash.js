// Flash safety (READ-R18.6, WCAG 2.3.1; fright-and-safety: "any flash stays under 3 per second", not configurable).
// A flash is a pair of opposing luminance changes of at least FLASH_DELTA (WCAG's 10 percent of relative luminance).
// Every flicker and every clip that declares flashes goes through here.

export const MAX_FLASHES_PER_SEC = 3; // exclusive: a rate must be strictly below this
export const FLASH_DELTA = 0.1;
/** A single flash lasts at most 150 ms (FRIGHT-R5.3, WCAG 2.3.1). Not configurable upward. */
export const MAX_FLASH_MS = 150;
/** The longest a flash effect may be asked to last; NaN and negatives become 0. */
export const clampFlashMs = (ms) => (Number.isFinite(ms) ? Math.min(MAX_FLASH_MS, Math.max(0, ms)) : 0);
/** @returns {boolean} true when a declared single-flash duration is within the limit. */
export const flashDurationOk = (ms) => Number.isFinite(ms) && ms >= 0 && ms <= MAX_FLASH_MS;
/** The fastest flicker cycle we allow: one cycle is one flash, so 1.5 Hz keeps a 2x margin under 3 per second. */
export const MAX_FLICKER_HZ = 1.5;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * The lamp flicker brightness at t seconds, in [1 - depth, 1]. One smooth cycle at `rate` Hz (clamped to
 * MAX_FLICKER_HZ), slowly breathing in depth; never a hard step.
 * @param {number} t seconds
 * @param {{rate?: number, depth?: number}} [params]
 */
export function flickerLevel(t, params = {}) {
  const rate = clamp(Number.isFinite(params.rate) ? params.rate : 0.9, 0, MAX_FLICKER_HZ);
  const depth = clamp(Number.isFinite(params.depth) ? params.depth : 0.25, 0, 0.6);
  const s = Number.isFinite(t) ? t : 0;
  const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * rate * s);
  const breath = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.11 * s + 1.3); // 0.11 Hz, far below the flash rate
  const v = 1 - depth * wave * breath;
  return Number.isFinite(v) ? clamp(v, 0, 1) : 1; // a time so large the phase overflows: full brightness, no flash
}

/**
 * Count flashes in a luminance series: a flash is a swing of at least FLASH_DELTA one way followed by one back.
 * @param {number[]} lum samples in [0, 1]
 * @returns {number} the number of flashes (pairs of opposing changes)
 */
export function countFlashes(lum) {
  let changes = 0;
  let dir = 0; // direction of the current swing
  let anchor = lum[0] ?? 0; // the extreme the current swing started from
  let extreme = anchor;
  for (let i = 1; i < lum.length; i++) {
    const v = lum[i];
    if (dir >= 0 && v > extreme) extreme = v;
    if (dir <= 0 && v < extreme) extreme = v;
    if (dir === 0) {
      if (Math.abs(v - anchor) >= FLASH_DELTA) { dir = v > anchor ? 1 : -1; changes += 1; extreme = v; }
      continue;
    }
    // A reversal of at least FLASH_DELTA from the extreme is a new opposing change.
    if ((dir > 0 && extreme - v >= FLASH_DELTA) || (dir < 0 && v - extreme >= FLASH_DELTA)) {
      dir = -dir;
      changes += 1;
      extreme = v;
    }
  }
  return Math.floor(changes / 2);
}

/** @returns {boolean} true when a declared clip flash rate is safe (strictly under 3 per second). */
export function flashRateSafe(rate) {
  return Number.isFinite(rate) && rate >= 0 && rate < MAX_FLASHES_PER_SEC;
}
