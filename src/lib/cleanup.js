// The five pre-JSON cleanup rules as pure functions (CORP 3.1). Requirements CORP-R2.1 to CORP-R2.5; properties CORP-P4, CORP-P5.
// They clean raw English OCR and check coverage. They never write, reword or "improve" folk-tale text: each rule
// only removes apparatus or scan noise, or reports a difference.
import { tokenise } from "./tale-core.js";

/** Intentional comic and dialect spellings that no rule may alter (CORP-R2.3). */
export const PRESERVED = ["Fajimata", "buje", "yater of Yadi"];

const LEVELS = ["gentle", "night", "full-dark", "nightmare"];

/**
 * Rule 3a: drop running page headers ("410 HAUSA SUPERSTITIONS", "HAUSA FOLK-TALES 153") line by line.
 * @param {string} raw
 */
export function stripHeaders(raw) {
  const header = /^\s*(?:[0-9IOl]{1,4}\s+)?HAUSA\s+(?:SUPERSTITIONS|FOLK-?TALES|FOLK-?LORE)(?:\s+[0-9IOl]{1,4})?\s*$/;
  return raw.split("\n").filter((line) => !header.test(line)).join("\n");
}

/**
 * Rule 3b: rejoin a word hyphenated at a line end, across blank lines. A real inline hyphen and a preserved
 * spelling are left alone.
 * @param {string} s
 */
export function rejoinHyphens(s) {
  return s.replace(/([A-Za-z])-[ \t]*\n(?:[ \t]*\n)*[ \t]*([a-z])/g, (m, a, b, offset) => {
    const before = s.slice(0, offset + 1);
    if (PRESERVED.some((p) => before.endsWith(p))) return m;
    return a + b;
  });
}

/**
 * Rule 3c: remove inline footnote markers "(i)", "(l)", "(3)": one digit, or OCR roman forms of 1. "(10)" stays.
 * @param {string} s
 */
export function stripFootnoteDigits(s) {
  return s.replace(/[ \t]*\((?:[1-9]|[il]{1,3})\)/g, "");
}

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const SYMBOL_ONLY = /^[~^*|\\/_=<>#@`¬§¶©®°•·]+$/;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Rule 2: remove Ajami-OCR gibberish (Arabic-script tokens, symbol-only tokens) and the untranslated chorus
 * fragments the caller lists. Whitespace elsewhere is kept. Preserved spellings are never dropped.
 * @param {string} s
 * @param {{ chorus?: string[] }} [opts]
 */
export function stripOcrNoise(s, opts = {}) {
  let t = s;
  for (const c of opts.chorus ?? []) if (c) t = t.replace(new RegExp(`[ \\t]*${escapeRe(c)}`, "g"), "");
  const parts = t.split(/(\s+)/);
  let out = "";
  for (let i = 0; i < parts.length; i += 2) {
    const tok = parts[i] ?? "";
    const gap = i > 0 ? (parts[i - 1] ?? "") : "";
    const noise = tok !== "" && !PRESERVED.includes(tok) && (ARABIC.test(tok) || SYMBOL_ONLY.test(tok));
    if (!noise) out += gap + tok;
  }
  return out;
}

/**
 * Unwrap line breaks and split on blank lines into paragraphs; empty paragraphs are dropped.
 * @param {string} s
 * @returns {string[]}
 */
export function splitParagraphs(s) {
  return s
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);
}

const VARIANT_OPENER = /^(?:In a variant|A variant|Another variant)\b/i;
const APPARATUS = [/\bop\. cit\./, /\bL\.T\.H\./, /^Fig\. \d+/];

/**
 * Rule 1: move Tremearne's comparative apparatus out of the English body. A paragraph that opens a variant
 * ("In a variant ...", "A variant of this ...") starts the appendix: it and every paragraph after it go to notes.
 * Before that, a paragraph holding "op. cit.", "L.T.H." or a "Fig. N" caption goes to notes. Nothing is lost.
 * @param {string[]} paragraphs
 * @returns {{ body: string[], notes: string[] }}
 */
export function moveApparatus(paragraphs) {
  const body = [];
  const notes = [];
  let appendix = false;
  for (const p of paragraphs) {
    if (!appendix && VARIANT_OPENER.test(p)) appendix = true;
    if (appendix || APPARATUS.some((re) => re.test(p))) notes.push(p);
    else body.push(p);
  }
  return { body, notes };
}

/**
 * Rules 1 to 3 on one raw English block, in order: headers, hyphens, paragraphs, footnote digits, noise, apparatus.
 * @param {string} raw
 * @param {{ chorus?: string[] }} [opts]
 * @returns {{ paragraphs: string[], notes: string[] }}
 */
export function cleanEnglish(raw, opts = {}) {
  const paras = splitParagraphs(rejoinHyphens(stripHeaders(raw)))
    .map((p) => stripOcrNoise(stripFootnoteDigits(p), opts).replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);
  const { body, notes } = moveApparatus(paras);
  return { paragraphs: body, notes };
}

/**
 * Rule 4: the provisional age tag is replaced by the launch entry's fright level and plain content notes from the
 * candidate's flags. The level never comes from the age; a missing or unknown level throws.
 * @param {{ id?: string, age?: string, flags?: string[] }} candidate
 * @param {{ frightLevel?: string } | undefined} launchEntry from corpus/launch.json
 * @returns {{ level: string, contentNotes: string[] }}
 */
export function levelReplacesAge(candidate, launchEntry) {
  const level = launchEntry?.frightLevel;
  if (!LEVELS.includes(level)) throw new Error(`${candidate?.id ?? "tale"}: frightLevel ${JSON.stringify(level)} is missing or not one of ${LEVELS.join(", ")} (set it in corpus/launch.json)`);
  const contentNotes = [];
  for (const f of candidate?.flags ?? []) {
    const note = String(f).trim();
    if (note && !contentNotes.includes(note)) contentNotes.push(note);
  }
  return { level, contentNotes };
}

/**
 * Rule 5: every Hausa token of the main telling is carried, in order, by the beats' colonial1913, with no "..." cut.
 * @param {string} sourceText the clean transcript's Hausa text
 * @param {{ colonial1913: string }[]} beats
 * @returns {{ ok: boolean, coverage: number, missing: string[], ellipsis: number[] }}
 */
export function checkCoverage(sourceText, beats) {
  const src = tokenise(sourceText);
  const got = beats.flatMap((b) => tokenise(b.colonial1913));
  const missing = [];
  let k = 0;
  for (const tok of src) {
    let j = k;
    while (j < got.length && got[j] !== tok) j++;
    if (j < got.length) k = j + 1;
    else missing.push(tok);
  }
  const ellipsis = beats.flatMap((b, i) => (/\.\.\.|\u2026/.test(b.colonial1913) ? [i + 1] : []));
  const coverage = src.length ? (src.length - missing.length) / src.length : 1;
  return { ok: missing.length === 0 && ellipsis.length === 0 && got.length === src.length, coverage, missing, ellipsis };
}
