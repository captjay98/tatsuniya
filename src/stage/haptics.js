// Haptics (FRIGHT-R11). Pure decision plus a small stateful wrapper. Vibration is rare, opt-in and bounded.
// Every number is read from config/fright.json; the 400 ms ceiling is the requirement's own safety cap.
import { normLevel } from "./first-run.js";

const MAX_PULSE_MS = 400;

/**
 * The vibration pattern for one event, or null.
 * @param {{event?: {beat: number, kind: string, score: number}, mode: string, switchOn?: boolean, reducedMotion?: boolean, used: number, replay?: boolean, canVibrate?: boolean, budget?: {peakThreshold?: number, maxVibrationPulses?: number}}} ctx
 *   `mode` is the effective mode; `used` is the pulses already spent in this tale; `budget` is the tale's own
 *   `fright.budget`. The stricter of the tale budget and the site ceiling applies; no budget means no pulse.
 * @param {{ceilings?: {peakThreshold?: number, maxVibrationPulses?: number}, vibrationPulseMs?: number}} cfg
 * @returns {number[] | null}
 */
export function vibrationFor(ctx, cfg) {
  if (!ctx || !cfg?.ceilings || !ctx.budget) return null;
  const { event, mode, switchOn, reducedMotion, used, replay, canVibrate, budget } = ctx;
  if (switchOn !== true || reducedMotion || replay || canVibrate !== true) return null;
  if (!event || event.kind !== "haptic") return null;
  const m = normLevel(mode);
  if (m !== "fulldark" && m !== "nightmare") return null;
  const c = cfg.ceilings;
  if (![c.peakThreshold, c.maxVibrationPulses, budget.peakThreshold, budget.maxVibrationPulses].every(Number.isFinite)) return null;
  const peakThreshold = Math.max(c.peakThreshold, budget.peakThreshold);
  const maxVibrationPulses = Math.min(c.maxVibrationPulses, budget.maxVibrationPulses);
  if (!Number.isInteger(event.score) || event.score < 1 || event.score > 5) return null; // FRIGHT-R8.1
  const scoreCap = cfg.levelScoreCap?.[m];
  if (!Number.isFinite(scoreCap) || event.score > scoreCap) return null; // FRIGHT-R9.2
  if (!(event.score >= peakThreshold)) return null;
  if (!Number.isFinite(used) || used >= maxVibrationPulses) return null;
  const ms = Number.isFinite(cfg.vibrationPulseMs) ? cfg.vibrationPulseMs : 300;
  return [Math.min(MAX_PULSE_MS, Math.max(1, ms))];
}

/** The vibration switch is shown only where `navigator.vibrate` exists (FRIGHT-R11.3). */
export const vibrationSwitchVisible = (nav) => typeof nav?.vibrate === "function";

/**
 * Per-read-through haptics state: counts pulses, never replays a beat (FRIGHT-R11.4), off until switched on.
 * @param {{vibrate?: Function}} nav navigator, or a stand-in
 * @param {object} cfg config/fright.json
 * @param {object | undefined} budget the tale's `fright.budget`; without it nothing vibrates
 */
export function createHaptics(nav, cfg, budget) {
  let on = false;
  let used = 0;
  const done = new Set();
  return {
    setSwitch(v) {
      on = v === true;
    },
    reset() {
      used = 0;
      done.clear();
    },
    /** @returns {boolean} true when the device was asked to vibrate */
    fire(event, mode, reducedMotion) {
      const key = `${event?.beat}:${event?.kind}:${event?.score}`;
      const replay = done.has(key);
      done.add(key); // every event seen counts as played, vibrated or not (FRIGHT-R11.4)
      const p = vibrationFor({ event, mode, switchOn: on, reducedMotion, used, replay, canVibrate: vibrationSwitchVisible(nav), budget }, cfg);
      if (!p) return false;
      used += 1;
      nav.vibrate(p);
      return true;
    },
  };
}
