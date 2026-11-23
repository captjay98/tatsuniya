// Word drop under threat (FRIGHT-R12.3). Pure. Returns indices only: the caller dims or hides those words
// visually and keeps every node in the DOM, readable by assistive technology and restorable by a tap.

const MIN_DREAD = 0.7; // used only when config has no narrowDread
const DEFAULT_MAX = 3; // FRIGHT-R12.3 default

/**
 * Which words of the current line to drop: at most `cfg.maxDroppedWords`, only at dread of 0.7 or more.
 * Deterministic: the last words of the line (where the threat arrives), in ascending order.
 * @param {string[]} words the line's words
 * @param {number} dread dread[i] of the beat, in [0, 1]
 * @param {{maxDroppedWords?: number, narrowDread?: number}} cfg config/fright.json
 * @returns {number[]} ascending, distinct indices into `words`
 */
export function dropPlan(words, dread, cfg) {
  if (!cfg || typeof cfg !== "object") return [];
  const floor = Number.isFinite(cfg.narrowDread) ? Math.max(MIN_DREAD, cfg.narrowDread) : MIN_DREAD; // R12.3 floor
  if (!Array.isArray(words) || !(dread >= floor)) return [];
  const max = cfg.maxDroppedWords === undefined ? DEFAULT_MAX : cfg.maxDroppedWords;
  if (!Number.isInteger(max) || max <= 0) return [];
  const n = Math.min(max, words.length);
  return Array.from({ length: n }, (_, k) => words.length - n + k);
}
