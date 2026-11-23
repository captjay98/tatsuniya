// Tale invariants beyond shape (CORP 1.3 to 1.5). Pure functions over a parsed tale; each returns a list of
// { code, path, message } faults and an empty list when the tale is clean. Shape is src/lib/tale-schema.js.
// Requirements CORP-R3.3, CORP-R3.4, CORP-R3.5. Properties CORP-P7, CORP-P6, CORP-P8.
import { tokenise } from "./tale-core.js";

/** @typedef {{ code: string, path: string, message: string }} Fault */

const isInt = (v) => typeof v === "number" && Number.isInteger(v);

/**
 * CORP-R3.3. Beats number 1..N with no gap; fright.dread is zero-based with one entry per beat, each in [0, 1];
 * fright.silenceBefore, fright.events[].beat and the legacy fright.shock.beat are one-based beat numbers in 1..N.
 * @param {any} tale
 * @returns {Fault[]}
 */
export function checkNumbering(tale) {
  /** @type {Fault[]} */
  const out = [];
  const beats = Array.isArray(tale?.beats) ? tale.beats : [];
  const N = beats.length;
  beats.forEach((b, i) => {
    if (b?.n !== i + 1) out.push({ code: "beat-number", path: `beats.${i}.n`, message: `beat ${i + 1} is numbered ${JSON.stringify(b?.n)}; beats number from 1 with no gap` });
  });
  const f = tale?.fright ?? {};
  if (Array.isArray(f.dread)) {
    if (f.dread.length !== N) out.push({ code: "dread-length", path: "fright.dread", message: `fright.dread has ${f.dread.length} entries for ${N} beats (one per beat, zero-based)` });
    f.dread.forEach((d, i) => {
      if (typeof d !== "number" || !Number.isFinite(d) || d < 0 || d > 1) out.push({ code: "dread-range", path: `fright.dread.${i}`, message: `dread ${JSON.stringify(d)} is outside [0, 1]` });
    });
  }
  const oneBased = (v) => isInt(v) && v >= 1 && v <= N;
  (Array.isArray(f.silenceBefore) ? f.silenceBefore : []).forEach((v, i) => {
    if (!oneBased(v)) out.push({ code: "silence-range", path: `fright.silenceBefore.${i}`, message: `silenceBefore ${JSON.stringify(v)} is not a one-based beat number in 1..${N}` });
  });
  (Array.isArray(f.events) ? f.events : []).forEach((e, i) => {
    if (!oneBased(e?.beat)) out.push({ code: "event-range", path: `fright.events.${i}.beat`, message: `event beat ${JSON.stringify(e?.beat)} is not a one-based beat number in 1..${N}` });
  });
  if (f.shock && typeof f.shock === "object" && !oneBased(f.shock.beat)) {
    out.push({ code: "shock-range", path: "fright.shock.beat", message: `shock.beat ${JSON.stringify(f.shock.beat)} is not a one-based beat number in 1..${N}` });
  }
  return out;
}

/**
 * CORP-R3.4. Per beat: words has one { w, t0, t1 } per token of ha, in order; t0 <= t1; t0 is not less than the
 * previous word's t1; times are finite and not negative.
 * @param {any} tale
 * @returns {Fault[]}
 */
export function checkWordParity(tale) {
  /** @type {Fault[]} */
  const out = [];
  (Array.isArray(tale?.beats) ? tale.beats : []).forEach((b, i) => {
    const tokens = tokenise(b?.ha);
    const words = Array.isArray(b?.words) ? b.words : [];
    if (words.length !== tokens.length) {
      out.push({ code: "word-count", path: `beats.${i}.words`, message: `beat ${b?.n ?? i + 1}: ${words.length} words for ${tokens.length} tokens of ha` });
    }
    let prev = 0;
    words.forEach((w, j) => {
      const p = `beats.${i}.words.${j}`;
      if (j < tokens.length && w?.w !== tokens[j]) {
        out.push({ code: "word-token", path: p, message: `beat ${b?.n ?? i + 1} word ${j + 1} is ${JSON.stringify(w?.w)}, ha has ${JSON.stringify(tokens[j])}` });
      }
      const ok = Number.isFinite(w?.t0) && Number.isFinite(w?.t1) && w.t0 >= 0 && w.t0 <= w.t1 && w.t0 >= prev;
      if (!ok) out.push({ code: "word-time", path: p, message: `beat ${b?.n ?? i + 1} word ${j + 1}: times ${JSON.stringify([w?.t0, w?.t1])} are not non-decreasing (previous t1 ${prev})` });
      else prev = w.t1;
    });
  });
  return out;
}

/**
 * Every Hausa string of a tale with its path: titles, hikima, skip label, and per beat ha, colonial1913, word
 * tokens, note words and hotspot labels. English strings are not listed.
 * @param {any} tale
 * @returns {{ path: string, value: string }[]}
 */
export function hausaStrings(tale) {
  /** @type {{ path: string, value: string }[]} */
  const out = [];
  const add = (path, value) => { if (typeof value === "string") out.push({ path, value }); };
  add("title.ha", tale?.title?.ha);
  add("hikima.ha", tale?.hikima?.ha);
  add("fright.interactiveSkipLabel.ha", tale?.fright?.interactiveSkipLabel?.ha);
  (Array.isArray(tale?.beats) ? tale.beats : []).forEach((b, i) => {
    add(`beats.${i}.ha`, b?.ha);
    add(`beats.${i}.colonial1913`, b?.colonial1913);
    (Array.isArray(b?.words) ? b.words : []).forEach((w, j) => add(`beats.${i}.words.${j}.w`, w?.w));
    (Array.isArray(b?.notes) ? b.notes : []).forEach((n, j) => add(`beats.${i}.notes.${j}.w`, n?.w));
    (Array.isArray(b?.hotspots) ? b.hotspots : []).forEach((h, j) => add(`beats.${i}.hotspots.${j}.label.ha`, h?.label?.ha));
  });
  return out;
}

// Combining marks that would build a hooked letter from a base letter: hook above, palatalized hook below,
// retroflex hook below, comma below. The hooked letters are single code points: ɓ ɗ ƙ ƴ Ɓ Ɗ Ƙ Ƴ.
const COMBINING_HOOK = /[\u0309\u0321\u0322\u0326]/u;

/**
 * CORP-R3.5. Every Hausa string equals its NFC form and holds no combining hook.
 * @param {any} tale
 * @returns {Fault[]}
 */
export function checkNfc(tale) {
  /** @type {Fault[]} */
  const out = [];
  for (const { path, value } of hausaStrings(tale)) {
    if (value.normalize("NFC") !== value) out.push({ code: "not-nfc", path, message: `${path} is not in Unicode NFC` });
    if (COMBINING_HOOK.test(value)) out.push({ code: "combining-hook", path, message: `${path} has a combining hook; use the single code points ɓ ɗ ƙ ƴ Ɓ Ɗ Ƙ Ƴ` });
  }
  return out;
}
