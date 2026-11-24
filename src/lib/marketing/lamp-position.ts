// MKT 4.1 (MKT-R2.1, MKT-R2.2; MKT-P4). Where the hero lamp is, as a pure function of time, mode and input.
// Positions are in the stage's own pixel space. Whatever the arguments (NaN, huge, inverted bounds), the answer is a
// finite point inside the bounds, so the lamp is never lost. Any input moves the caller to "user-control".

export const LAMP_MODES = ["idle-drift", "hint", "idle-sweep", "user-control"] as const;
export type LampMode = (typeof LAMP_MODES)[number];

export type Bounds = { x0: number; y0: number; x1: number; y1: number };
export type Point = { x: number; y: number };

const fin = (v: number, fallback = 0): number => (Number.isFinite(v) ? v : fallback);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Bounds with finite, ordered edges. */
function norm(b: Bounds): Bounds {
  const xa = fin(b.x0), xb = fin(b.x1), ya = fin(b.y0), yb = fin(b.y1);
  return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: Math.min(ya, yb), y1: Math.max(ya, yb) };
}

/** a + (b - a) * f without overflowing when b - a exceeds the double range. */
const lerp = (a: number, b: number, f: number): number => clamp(a * (1 - f) + b * f, a, b);

/** A point at fractions (u, v) of the bounds, u and v in [0, 1]. */
const at = (b: Bounds, u: number, v: number): Point => ({
  x: lerp(b.x0, b.x1, clamp(u, 0, 1)),
  y: lerp(b.y0, b.y1, clamp(v, 0, 1)),
});

/**
 * @param t seconds since the hero mounted
 * @param mode idle-drift: slow wander; hint: a wide side-to-side nudge near the middle that says "drag me";
 *             idle-sweep: a slow sweep of the whole stage; user-control: follows the input.
 * @param input the last pointer, finger or key position in stage pixels, or null
 */
export function lampPosition(t: number, mode: LampMode, input: Point | null, bounds: Bounds): Point {
  const b = norm(bounds);
  const s = fin(t);
  switch (mode) {
    case "idle-drift":
      return at(b, 0.5 + 0.18 * Math.sin(s * 0.45), 0.45 + 0.12 * Math.sin(s * 0.31 + 1.2));
    case "hint":
      return at(b, 0.5 + 0.3 * Math.sin(s * 1.6), 0.5 + 0.04 * Math.sin(s * 0.8));
    case "idle-sweep":
      return at(b, 0.5 + 0.5 * Math.sin(s * 0.35), 0.5 + 0.5 * Math.sin(s * 0.23 + 0.8));
    case "user-control": {
      const cx = b.x0 / 2 + b.x1 / 2, cy = b.y0 / 2 + b.y1 / 2;
      if (!input) return { x: cx, y: cy };
      return { x: clamp(fin(input.x, cx), b.x0, b.x1), y: clamp(fin(input.y, cy), b.y0, b.y1) };
    }
  }
}
