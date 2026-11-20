import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * provenance-lock (PreToolUse, tale JSON). The review record is the honesty of the whole edition:
 *  - no `complete` status without a named human reviewer and a date, and never while needsNativeReview is on;
 *  - needsNativeReview may be cleared only when a named reviewer and date are present;
 *  - while needsNativeReview is on, the label is "Modern Boko draft" and is never hidden;
 *  - hooked letters are real letters (ɓ ɗ ƙ ƴ), text is NFC, no ASCII apostrophe stand-ins;
 *  - a beat's audio belongs to this tale: audio/<slug>/... and never another tale's clip.
 * (review.haSha256 matching beats[].ha is enforced by fright-budget.)
 */
const HOOK = "provenance-lock";
const MACHINE = /^(?:agent|ai|llm|bot|auto|model|kiro|claude|gpt|codex|gemini|assistant|tbd|todo|n\/a|none|null)\b/i;
const slugOf = (t) => String(t.slug || String(t.id || "").replace(/^\d+-/, ""));

function violations(text) {
  let tale;
  try {
    tale = JSON.parse(text);
  } catch {
    return []; // a fragment or a non-JSON file: fright-budget owns JSON validity
  }
  if (!tale || typeof tale !== "object" || Array.isArray(tale)) return [];
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  const r = tale.review && typeof tale.review === "object" ? tale.review : {};
  const named = typeof r.by === "string" && r.by.trim().length > 1 && !MACHINE.test(r.by.trim());
  const dated = typeof r.date === "string" && /^\d{4}-\d{2}-\d{2}/.test(r.date);
  if (r.status === "complete" && !(named && dated)) {
    v("complete.reviewer", 'review.status "complete" needs a named human reviewer (review.by, not an agent) and a date (review.date, YYYY-MM-DD)');
  }
  if (r.status === "complete" && r.needsNativeReview !== false) {
    v("complete.flag", 'review.status "complete" requires review.needsNativeReview: false (a native reviewer signed the modern text)');
  }
  if (r.needsNativeReview === false && !(named && dated)) {
    v("flag.unsigned", "review.needsNativeReview may be cleared only with a named reviewer (review.by) and date (review.date)");
  }
  if (r.needsNativeReview === true || r.needsNativeReview === undefined) {
    if (typeof tale.provenanceLabel === "string" && tale.provenanceLabel !== "Modern Boko draft") {
      v("label", `provenanceLabel is "${tale.provenanceLabel}" but the text is unreviewed: it must read "Modern Boko draft"`);
    }
    if (tale.hideProvenance === true || tale.showProvenance === false || tale.provenanceBadge === false) {
      v("label.hidden", 'the "Modern Boko draft" label cannot be hidden while review.needsNativeReview is true');
    }
  }
  const slug = slugOf(tale);
  const own = new Set([`audio/${slug}/`, `audio/${tale.id}/`]);
  for (const [i, b] of (Array.isArray(tale.beats) ? tale.beats : []).entries()) {
    const n = b?.n ?? i + 1;
    if (typeof b?.ha === "string") {
      if (b.ha !== b.ha.normalize("NFC")) v(`nfc.${n}`, `beat ${n} ha is not NFC-normalised`);
      if (/(^|[\s“"(])['ʼ’][bdk](?=\p{L})/u.test(b.ha)) {
        v(`hooked.${n}`, `beat ${n} ha uses an apostrophe stand-in for a hooked letter (write ɓ ɗ ƙ, not 'b 'd 'k)`);
      }
    }
    const a = b?.audio;
    const src = typeof a === "string" ? a : typeof a?.src === "string" ? a.src : null;
    if (src) {
      const norm = src.replace(/^\.?\/?(?:public\/)?/, "");
      if (!/^audio\//.test(norm) || ![...own].some((p) => norm.startsWith(p))) {
        v(`audio.${n}`, `beat ${n} audio "${src}" is not under audio/${slug}/ (never borrow another tale's clip; use null until this tale has a recording)`);
      }
    }
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
