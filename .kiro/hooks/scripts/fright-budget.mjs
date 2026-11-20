import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * fright-budget (PreToolUse, tale JSON). Enforces the per-tale DREAD BUDGET of owner decision D5
 * (.kiro/specs/fright-engine FRIGHT-R8, R9; docs/interfaces.md section 1.1 `fright`, section 1.5 `config/fright.json`).
 * It replaces the old one-shock rule.
 *
 * A tale JSON has `fright.events[]` ({ beat, kind, score }) and `fright.budget`
 * ({ peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }).
 * Checked here (everything that can be judged from the file alone):
 *   shape        schemaVersion 2; level in gentle|night|full-dark|nightmare; dread[] one value in [0,1] per beat;
 *                silenceBefore[] in 1..N; events and budget both present; no legacy `shock` next to them;
 *   events       beat in 1..N, kind in the closed list, score an integer 1..5, at most the level's score cap
 *                (gentle 0, night 3, full-dark 4, nightmare 5);
 *   budget       numbers present and within the ceilings of config/fright.json (built-in proposal if absent);
 *   peaks        count of events with score >= peakThreshold <= maxPeaks; sum of scores <= maxTotalScore;
 *   quiet start  no peak in the first 20 percent of the beats; quiet close: no peak on the last beat;
 *   recovery     after a peak on beat p, no event scoring 2 or more on beats p+1 and p+2;
 *   haptics      at most maxVibrationPulses `haptic` events, each one a peak;
 *   review.haSha256 equals the SHA-256 of beats[].ha (unchanged from the old rule).
 * NOT checked here (needs reading time or playback): `minRecoverySeconds` in seconds, silence before each peak
 * (silence-check), and the per-session drop rule. The compiler, verify-tales and the stage check those.
 *
 * LEGACY MODE: a tale with neither `events` nor `budget` is judged by the old rule (at most one `fright.shock`),
 * so the pre-D5 mock instance (mocks/theater/data/tales/86-auta-da-dodo.json) still passes. Remove this mode
 * when that instance is migrated.
 */
const HOOK = "fright-budget";
const LEVELS = ["gentle", "night", "full-dark", "nightmare"];
const CAP = { gentle: 0, night: 3, "full-dark": 4, nightmare: 5 };
const KINDS = ["sound", "lamp", "text", "creature", "clip", "haptic"];
const DEFAULT_CEILINGS = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };

/** Site ceilings: config/fright.json `ceilings` if present and readable, else the D19 starting values (docs/decisions.md). */
function ceilings() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "config/fright.json"), "utf8"));
    return { ...DEFAULT_CEILINGS, ...(cfg && typeof cfg.ceilings === "object" ? cfg.ceilings : {}) };
  } catch {
    return DEFAULT_CEILINGS;
  }
}

const isInt = (x) => Number.isInteger(x);
const isNum = (x) => typeof x === "number" && Number.isFinite(x);

function legacyShock(fright, n, v) {
  const s = fright.shock;
  if (s === null || s === undefined) return;
  if (typeof s !== "object" || Array.isArray(s)) return v("shock.type", "fright.shock must be a single object or null");
  if (s.once === false) v("shock.once", "fright.shock.once must be true (legacy tale: at most one shock)");
  if (s.count !== undefined && (typeof s.count !== "number" || s.count < 0 || s.count > 1)) {
    v("shock.count", `fright.shock.count (${s.count}) exceeds the legacy budget of 1`);
  }
  if (s.once !== true && s.count !== 1 && s.once !== false) v("shock.declare", "fright.shock must declare once: true or count: 1");
  if (!isInt(s.beat) || s.beat < 1 || s.beat > n) v("shock.beat", `fright.shock.beat (${s.beat}) is out of range 1..${n}`);
}

function budgetViolations(fright, n, v) {
  const { events, budget } = fright;
  if (Object.hasOwn(fright, "shock")) v("shock.key", "fright.shock is the pre-dread-budget field and must not appear beside events and budget");
  if (!Array.isArray(events)) v("events.type", "fright.events must be an array");
  if (!budget || typeof budget !== "object" || Array.isArray(budget)) {
    v("budget.type", "fright.budget must be an object { peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }");
  }
  if (!Array.isArray(events) || !budget || typeof budget !== "object" || Array.isArray(budget)) return;

  const ceil = ceilings();
  const ints = ["peakThreshold", "maxPeaks", "maxTotalScore", "maxVibrationPulses"];
  let budgetOk = true;
  for (const k of ints) {
    if (!isInt(budget[k]) || budget[k] < 0) { v(`budget.${k}`, `fright.budget.${k} must be a non-negative integer`); budgetOk = false; }
  }
  if (!isNum(budget.minRecoverySeconds) || budget.minRecoverySeconds < 0) {
    v("budget.minRecoverySeconds", "fright.budget.minRecoverySeconds must be a non-negative number");
    budgetOk = false;
  }
  if (isInt(budget.peakThreshold) && (budget.peakThreshold < 1 || budget.peakThreshold > 5)) {
    v("budget.peakThreshold.range", `fright.budget.peakThreshold (${budget.peakThreshold}) must be 1..5`);
    budgetOk = false;
  }
  if (budgetOk) {
    // Upper ceilings: counts and totals. Floors: a tale may be stricter, never looser, on the threshold and the recovery time.
    for (const k of ["maxPeaks", "maxTotalScore", "maxVibrationPulses"]) {
      if (budget[k] > ceil[k]) v(`ceiling.${k}`, `fright.budget.${k} (${budget[k]}) is above the site ceiling ${ceil[k]} in config/fright.json`);
    }
    if (budget.peakThreshold < ceil.peakThreshold) v("ceiling.peakThreshold", `fright.budget.peakThreshold (${budget.peakThreshold}) is below the site minimum ${ceil.peakThreshold}`);
    if (budget.minRecoverySeconds < ceil.minRecoverySeconds) v("ceiling.minRecoverySeconds", `fright.budget.minRecoverySeconds (${budget.minRecoverySeconds}) is below the site minimum ${ceil.minRecoverySeconds}`);
  }

  const cap = CAP[fright.level];
  const good = [];
  events.forEach((e, i) => {
    const at = `fright.events[${i}]`;
    let ok = true;
    if (!e || typeof e !== "object" || Array.isArray(e)) return v(`event.${i}`, `${at} must be { beat, kind, score }`);
    if (!isInt(e.beat) || e.beat < 1 || e.beat > n) { v(`event.${i}.beat`, `${at}.beat (${e.beat}) is out of range 1..${n}`); ok = false; }
    if (!KINDS.includes(e.kind)) { v(`event.${i}.kind`, `${at}.kind "${e.kind}" must be one of ${KINDS.join(", ")}`); ok = false; }
    if (!isInt(e.score) || e.score < 1 || e.score > 5) { v(`event.${i}.score`, `${at}.score (${e.score}) must be an integer 1..5`); ok = false; }
    else if (cap !== undefined && e.score > cap) { v(`event.${i}.cap`, `${at}.score (${e.score}) is above the cap ${cap} of level "${fright.level}"`); }
    if (ok) good.push(e);
  });
  if (!budgetOk) return;

  const peaks = good.filter((e) => e.score >= budget.peakThreshold);
  if (peaks.length > budget.maxPeaks) v("peaks", `${peaks.length} peaks (score >= ${budget.peakThreshold}) exceed fright.budget.maxPeaks ${budget.maxPeaks}`);
  const total = good.reduce((s, e) => s + e.score, 0);
  if (total > budget.maxTotalScore) v("total", `the event scores add up to ${total}, above fright.budget.maxTotalScore ${budget.maxTotalScore}`);
  for (const p of peaks) {
    if (p.beat <= 0.2 * n) v(`quiet-start.${p.beat}`, `a peak on beat ${p.beat} falls in the first 20 percent of ${n} beats`);
    if (p.beat === n) v("quiet-close", `a peak on the last beat (${n}): the closing beat must be quiet`);
    const loud = good.filter((e) => e.beat > p.beat && e.beat <= p.beat + 2 && e.score >= 2);
    if (loud.length) v(`recovery.${p.beat}`, `beat(s) ${[...new Set(loud.map((e) => e.beat))].join(", ")} carry an event scoring 2 or more within 2 beats after the peak on beat ${p.beat}`);
  }
  const haptics = good.filter((e) => e.kind === "haptic");
  if (haptics.length > budget.maxVibrationPulses) v("haptic.count", `${haptics.length} haptic events exceed fright.budget.maxVibrationPulses ${budget.maxVibrationPulses}`);
  for (const h of haptics) if (h.score < budget.peakThreshold) v(`haptic.peak.${h.beat}`, `the haptic event on beat ${h.beat} (score ${h.score}) is not a peak: vibration is allowed only on a peak`);
}

function violations(text) {
  const t = text.trim();
  if (!t.startsWith("{")) return fragmentViolations(t);
  let tale;
  try {
    tale = JSON.parse(t);
  } catch (err) {
    return [{ id: "json", msg: `is not valid JSON: ${err.message}` }];
  }
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (!tale || typeof tale !== "object" || Array.isArray(tale)) return [{ id: "not-object", msg: "is not a JSON object" }];
  if (tale.schemaVersion !== 2) v("schema", "must declare schemaVersion: 2");
  const beats = Array.isArray(tale.beats) ? tale.beats : null;
  if (!beats || beats.length === 0) v("beats", "must contain a non-empty beats[] array");
  const n = beats ? beats.length : 0;

  const fright = tale.fright;
  if (!fright || typeof fright !== "object") {
    v("fright", "is missing required fright block");
    return out;
  }
  if (!LEVELS.includes(fright.level)) v("level", `has invalid fright.level "${fright.level}" (expected ${LEVELS.join(", ")})`);
  if (!Array.isArray(fright.dread) || fright.dread.length !== n) v("dread.length", `fright.dread length (${fright.dread?.length}) must equal beats.length (${n})`);
  (Array.isArray(fright.dread) ? fright.dread : []).forEach((d, i) => {
    if (!isNum(d) || d < 0 || d > 1) v(`dread.${i}`, `fright.dread[${i}] = ${d} is outside [0, 1]`);
  });
  if (!Array.isArray(fright.silenceBefore)) {
    v("silence", "fright.silenceBefore must be an array of beat numbers");
  } else {
    for (const b of fright.silenceBefore) if (!isInt(b) || b < 1 || b > n) v(`silence.${b}`, `fright.silenceBefore beat ${b} is out of range 1..${n}`);
  }

  const modern = fright.events !== undefined || fright.budget !== undefined;
  if (modern) {
    if (fright.events === undefined) v("events.missing", "fright.budget is declared without fright.events");
    if (fright.budget === undefined) v("budget.missing", "fright.events is declared without fright.budget");
    budgetViolations(fright, n, v);
  } else {
    if (fright.level === "nightmare") v("nightmare.legacy", 'fright.level "nightmare" needs fright.events and fright.budget');
    legacyShock(fright, n, v);
  }

  if (beats) {
    const expected = crypto.createHash("sha256").update(beats.map((b) => String(b?.ha || "").trim()).join("\n"), "utf8").digest("hex");
    const got = tale.review?.haSha256;
    if (typeof got !== "string" || !/^[a-f0-9]{64}$/.test(got)) v("sha.format", "review.haSha256 must be a 64-character hex SHA-256 digest");
    else if (got !== expected) v("sha.match", `review.haSha256 (${got}) does not match beats[].ha SHA-256 (${expected})`);
  }
  return out;
}

/** A partial snippet (patch hunk, edit to a file not on disk): only what is visible in the snippet can be judged. */
function fragmentViolations(t) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (/"level"\s*:\s*"(?!(?:gentle|night|full-dark|nightmare)")[^"]*"/.test(t)) v("level", `sets an invalid fright.level (must be ${LEVELS.join(", ")})`);
  for (const m of t.matchAll(/"score"\s*:\s*(-?\d+(?:\.\d+)?)/g)) {
    const s = Number(m[1]);
    if (!Number.isInteger(s) || s < 1 || s > 5) v(`score:${m[1]}`, `has a scare event score ${m[1]} outside the integers 1..5`);
  }
  if (/"once"\s*:\s*false/.test(t)) v("shock.once", "fright.shock.once must be true (legacy tale: at most one shock)");
  if (/"count"\s*:\s*(?:[2-9]|\d{2,}|-\d+)/.test(t) && /"shock"/.test(t)) v("shock.count", "exceeds the legacy shock count of 1");
  const dread = t.match(/"dread"\s*:\s*\[([^\]]*)\]/s);
  if (dread && dread[1].split(",").map((s) => s.trim()).filter(Boolean).map(Number).some((x) => !Number.isFinite(x) || x < 0 || x > 1)) {
    v("dread.range", "has a fright.dread value outside [0, 1]");
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
