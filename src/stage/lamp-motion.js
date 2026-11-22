// Lamp motion for Full Dark (READ-R12). Pure paths plus a tiny input-idle timer.

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** A slow wander for the first beat, in plate fractions. @param {number} t seconds */
export function firstBeatPath(t) {
  const s = Number.isFinite(t) ? t : 0;
  return { x: clamp01(0.5 + 0.32 * Math.sin(s * 0.45)), y: clamp01(0.5 + 0.22 * Math.sin(s * 0.31 + 1.2)) };
}

/**
 * A slow sweep across the plate, kept inside bounds.
 * @param {number} t seconds
 * @param {{x0:number,x1:number,y0:number,y1:number}} [bounds]
 */
export function idleSweep(t, bounds = { x0: 0.1, x1: 0.9, y0: 0.2, y1: 0.8 }) {
  const s = Number.isFinite(t) ? t : 0;
  const x0 = clamp01(bounds.x0), x1 = clamp01(bounds.x1), y0 = clamp01(bounds.y0), y1 = clamp01(bounds.y1);
  const u = 0.5 + 0.5 * Math.sin(s * 0.35);
  const v = 0.5 + 0.5 * Math.sin(s * 0.23 + 0.8);
  return { x: clamp01(x0 + (x1 - x0) * u), y: clamp01(y0 + (y1 - y0) * v) };
}

/**
 * Tracks the last input. `drifting` is the first-beat drift (until the first input); `sweeping` is the idle
 * sweep (after idleSweepSeconds without input). Neither runs under reduced motion (READ-R12.5).
 * @param {{idleSweepSeconds?: number, reducedMotion?: boolean}} [opts]
 */
export function createIdleTimer({ idleSweepSeconds = 4, reducedMotion = false } = {}) {
  let last = null;
  let since = null;
  let moved = false;
  return {
    /** The reader moved the lamp: ends the first-beat drift and restarts the idle clock. */
    input(now) { last = now; moved = true; },
    /** Any other tap or key (a control, the gate): restarts the idle clock but leaves the drift running. */
    touch(now) { last = now; },
    /** Mark when the stage began waiting, so an untouched stage still sweeps (S6). */
    start(now) { if (since === null) since = now; },
    /** @param {number} [_now] kept so callers pass the clock the same way as sweeping() */
    drifting(_now) { return !reducedMotion && !moved; },
    sweeping(now) {
      if (reducedMotion) return false;
      const from = last ?? since;
      return from !== null && now - from >= idleSweepSeconds;
    },
  };
}
