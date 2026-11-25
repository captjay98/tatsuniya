// MKT 4.2, 4.5 (MKT-R2.1, R2.2, R2.5, R17.2; MKT-P4, MKT-P6, MKT-P30). The hero's decisions as pure functions, so they are tested without a DOM.
// Erasable TypeScript only. The lamp's position itself is lamp-position.ts.
import type { Bounds, LampMode, Point } from "./lamp-position";

/** design.md, Hero: drift for 4 s, the "drag the lamp" hint for 3 s, then a slow sweep until input. */
export const DRIFT_S = 4;
export const HINT_S = 3;
/** Keyboard arrows move 8 percent of the stage per press. */
export const ARROW_STEP = 0.08;
/** Input snaps the lamp to the pointer with an 80 ms time constant. */
export const SMOOTH_MS = 80;
/** The one local-storage key of the "Calm" control. It holds "1" when chosen and is outside the settings record. */
export const CALM_KEY = "tatsuniya.hero.calm";
/** The live hero's brightness breathes at this rate: far below the 3 per second flash limit (WCAG 2.3.1). */
export const HERO_BREATH_HZ = 0.11;
const BREATH_DEPTH = 0.06;

const fin = (v: number, fallback = 0): number => (Number.isFinite(v) ? v : fallback);

/** Which lamp mode applies `t` seconds after mount. Any input wins; "Light the lamp" starts the sweep at once. */
export function phaseAt(t: number, s: { input: boolean; lit: boolean }): LampMode {
  if (s.input) return "user-control";
  if (s.lit) return "idle-sweep";
  const x = fin(t);
  if (x < DRIFT_S) return "idle-drift";
  if (x < DRIFT_S + HINT_S) return "hint";
  return "idle-sweep";
}

/** The lamp after an arrow key, or null for any other key. Stays inside the bounds. */
export function arrowMove(p: Point, key: string, b: Bounds): Point | null {
  const dx = (b.x1 - b.x0) * ARROW_STEP;
  const dy = (b.y1 - b.y0) * ARROW_STEP;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const at = (x: number, y: number): Point => ({ x: clamp(x, b.x0, b.x1), y: clamp(y, b.y0, b.y1) });
  switch (key) {
    case "ArrowRight": return at(p.x + dx, p.y);
    case "ArrowLeft": return at(p.x - dx, p.y);
    case "ArrowDown": return at(p.x, p.y + dy);
    case "ArrowUp": return at(p.x, p.y - dy);
    default: return null;
  }
}

/** One smoothing step toward `to` over `dtMs`: exponential, 80 ms time constant, never overshoots. */
export function smoothTo(from: Point, to: Point, dtMs: number): Point {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return { x: from.x, y: from.y };
  const f = 1 - Math.exp(-dtMs / SMOOTH_MS);
  return { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f };
}

/** The aperture's brightness in [0, 1]. Calm is constant; live breathes slowly and shallowly. A hostile time gives full brightness. */
export function heroLuminance(t: number, live: boolean): number {
  if (!live) return 1;
  const v = 1 - BREATH_DEPTH * (0.5 + 0.5 * Math.sin(2 * Math.PI * HERO_BREATH_HZ * t));
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
}

export type CalmReason = "reduced-motion" | "reduced-data" | "gentle" | "chosen" | "unreadable-settings";

/**
 * Why the hero must be Calm, or null when the live hero may run. Fails closed: settings we cannot read give Calm.
 * @param settingsJson the raw `tatsuniya.settings.v2` string, or null when absent
 * @param stored the raw value of CALM_KEY, or null
 */
export function calmReason(i: { prefersReducedMotion: boolean; prefersReducedData?: boolean; settingsJson: string | null; stored: string | null }): CalmReason | null {
  if (i.prefersReducedMotion) return "reduced-motion";
  if (i.prefersReducedData) return "reduced-data"; // MKT-R13.5: no hero sequence, no preloaded trailer
  if (i.stored === "1") return "chosen";
  if (i.settingsJson !== null) {
    let s: unknown;
    try { s = JSON.parse(i.settingsJson); } catch { return "unreadable-settings"; }
    if (!s || typeof s !== "object" || Array.isArray(s)) return "unreadable-settings";
    const r = s as { reducedMotion?: unknown; frightMode?: unknown };
    if (r.reducedMotion === true) return "reduced-motion";
    if (r.frightMode === "gentle") return "gentle";
  }
  return null;
}
