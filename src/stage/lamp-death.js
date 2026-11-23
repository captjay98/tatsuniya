// The lamp and the words under threat (FRIGHT-R12, FRIGHT-P22). Pure rules plus one small timer.
// The lamp flickers and shrinks only at Full Dark or Nightmare with motion on; a `lamp` event of score 4 or more puts it
// out for at most `lampOutMs`, and any tap or key relights it at once. The ambient floor (`--ambient-floor`) is not
// touched here, so the plate is never fully black. Flicker goes through flash.js (under 3 per second, FRIGHT-R12.5).
// Under Reduced Motion or in Gentle every function returns the plain state: full light, no drop, no lamp-out.
import { flickerLevel } from "./flash.js";
import { dropPlan } from "./words.js";
import { normLevel } from "./first-run.js";

const DARK = new Set(["fulldark", "nightmare"]);
const MIN_SCALE = 0.6;
const LAMP_OUT_DEFAULT = 2500; // FRIGHT-R12.1 default
const clamp01 = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const dark = (mode, reducedMotion) => !reducedMotion && DARK.has(normLevel(mode));

/**
 * The lamp's aperture scale (in [0.6, 1]) and flicker brightness (in [0, 1]) at time t seconds.
 * @param {{mode: string, reducedMotion?: boolean, creep?: number, dread?: number, t?: number}} a
 */
export function lampLook({ mode, reducedMotion = false, creep = 0, dread = 0, t = 0 }) {
  if (!dark(mode, reducedMotion)) return { scale: 1, flicker: 1 };
  const threat = Math.max(clamp01(creep), clamp01(dread));
  const flicker = flickerLevel(t, { rate: 0.9, depth: 0.12 + 0.18 * threat });
  // The flicker breathes the aperture by up to 8 percent; the threat closes it by up to 32 percent.
  const scale = Math.max(MIN_SCALE, Math.min(1, (1 - 0.32 * threat) * (0.92 + 0.08 * flicker)));
  return { scale, flicker };
}

/** @returns {boolean} true for a `lamp` event of score 4 or more, at Full Dark or Nightmare, with motion on. */
export const shouldKillLamp = (event, mode, reducedMotion) =>
  event?.kind === "lamp" && Number(event.score) >= 4 && dark(mode, reducedMotion);

/**
 * Which word indices recede on this line: dropPlan's rule (at most maxDroppedWords, dread >= 0.7), only in the dark,
 * never under Reduced Motion, and never once the reader has asked for the text.
 */
export function wordDropFor({ words, dread, mode, reducedMotion = false, shown = false, cfg }) {
  if (shown || !dark(mode, reducedMotion)) return [];
  return dropPlan(words, dread, cfg);
}

/**
 * The lamp-out state. `kill` puts the lamp out for at most lampOutMs; `relight` lights it at once.
 * @param {{lampOutMs?: number, onChange?: (state: "out" | "lit", why: string) => void, schedule?: typeof setTimeout, cancel?: typeof clearTimeout}} o
 */
export function createLampDeath({ lampOutMs, onChange = () => {}, schedule = setTimeout, cancel = clearTimeout } = {}) {
  const limit = Number.isFinite(lampOutMs) && lampOutMs > 0 ? lampOutMs : LAMP_OUT_DEFAULT;
  let out = false;
  let timer = null;
  const stop = () => { if (timer != null) cancel(timer); timer = null; };
  return {
    kill(ms = limit) {
      if (out) return false;
      out = true;
      const wait = Math.min(limit, Number.isFinite(ms) && ms > 0 ? ms : limit);
      timer = schedule(() => { timer = null; if (out) { out = false; onChange("lit", "timeout"); } }, wait);
      onChange("out", "event");
      return true;
    },
    relight(why = "input") {
      if (!out) return false;
      stop();
      out = false;
      onChange("lit", why);
      return true;
    },
    isOut: () => out,
    destroy() { stop(); out = false; },
  };
}
