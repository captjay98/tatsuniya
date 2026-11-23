// The unlit creep loop step (FRIGHT-R2). Pure. Ported from the mocks' creep timers (mocks/theater, mocks/monster-compare).

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const num = (v, d) => (Number.isFinite(v) ? v : d);

/**
 * One step of `--creep`, kept in [0, 1].
 * Unlit: rises at `rate` times `cfg.creepUnlitFactor` (1.35). Lit (lamp over the monster): pushed back at
 * `rate` times `cfg.creepLitBackoff`. A rate of 0 or less (Gentle, reduced motion, hidden tab) forces 0.
 * @param {number} creep current value
 * @param {number} dt seconds since the last step
 * @param {boolean} lit the lamp is over the monster hotspot
 * @param {number} rate base rate per second (effectsFor().creepRate)
 * @param {{creepUnlitFactor?: number, creepLitBackoff?: number}} cfg config/fright.json
 */
export function stepCreep(creep, dt, lit, rate, cfg = {}) {
  if (!(num(rate, 0) > 0)) return 0;
  const c = clamp01(num(creep, 0));
  const t = Math.max(0, num(dt, 0));
  if (lit) return clamp01(c - t * rate * num(cfg.creepLitBackoff, 4));
  return clamp01(c + t * rate * num(cfg.creepUnlitFactor, 1.35));
}
