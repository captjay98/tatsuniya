// Reading density (READ-R11). Pure.

export const DENSITIES = ["reading", "listening", "immersive"];

/**
 * The density a tale opens in. A gentle tale reads; night or above listens; the reader's choice wins;
 * Gentle (tale level or reader setting) and reduced motion always give plain `reading` (READ-R11.7).
 * @param {string} level the tale's fright level
 * @param {string | undefined} setting the reader's chosen density
 * @param {{reducedMotion?: boolean, frightSetting?: string}} [opts]
 * @returns {"reading" | "listening" | "immersive"}
 */
export function densityFor(level, setting, opts = {}) {
  if (opts.reducedMotion || opts.frightSetting === "gentle" || level === "gentle") return "reading";
  if (DENSITIES.includes(setting)) return setting;
  return "listening";
}

/**
 * How many words of the beat are visible at time t (seconds). Every token stays in the DOM regardless;
 * this only says which are revealed. With sound off or no audio the caller passes the cadence timings,
 * so the same rule reaches words.length by the end of the beat and stays there (READ-R11.4).
 * @param {{w:string,t0:number,t1:number}[]} words
 * @param {number} t
 * @param {"reading" | "listening" | "immersive"} density
 * @param {boolean} [_soundOn] kept for the call site; the timings already encode audio versus cadence
 * @returns {number}
 */
export function revealedCount(words, t, density, _soundOn = true) {
  if (density === "reading") return words.length;
  if (density === "immersive") return 0;
  if (!Number.isFinite(t)) return 0;
  let n = 0;
  while (n < words.length && words[n].t0 <= t) n++;
  return n;
}
