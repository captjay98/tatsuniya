import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * silence-check (PreToolUse, tale JSON). Held silence around the dread budget of owner decision D5
 * (FRIGHT-R1.2, FRIGHT-R10.3, FRIGHT-R8.3; docs/interfaces.md section 1 `fright`).
 *   1. Every PEAK (a `fright.events[]` entry with score >= fright.budget.peakThreshold, default 4 when no budget)
 *      needs its beat in `fright.silenceBefore`: the held silence before each peak.
 *   2. A run of more than four consecutive beats with dread above 0.7 needs a `silenceBefore` beat inside the run
 *      (kept from the old rule: sustained dread without a pause is not pacing).
 *   3. A tale that reaches dread 0.75 or more, or uses "seven-stones", needs a non-empty `silenceBefore`
 *      (kept; for a tale with events rule 1 is the sharper test, for a legacy tale this is the whole rule).
 * The silence length in milliseconds (900) and `minRecoverySeconds` are playback matters: the stage and the
 * compiler check them. fright-budget checks the shape and the budget; this hook never repeats those checks, and
 * ignores events it cannot read.
 */
const HOOK = "silence-check";
const isInt = Number.isInteger;

function silenceViolations(fright) {
  const out = [];
  const { dread, silenceBefore, interactive } = fright;
  if (!Array.isArray(dread) || !Array.isArray(silenceBefore)) {
    out.push({ id: "arrays", msg: `must define fright.dread[] and fright.silenceBefore[] arrays` });
    return out;
  }

  // Rule 1: a held silence before each peak.
  if (Array.isArray(fright.events)) {
    const threshold = isInt(fright.budget?.peakThreshold) ? fright.budget.peakThreshold : 4;
    const silent = new Set(silenceBefore);
    const missing = new Set();
    for (const e of fright.events) {
      if (e && isInt(e.beat) && isInt(e.score) && e.score >= threshold && !silent.has(e.beat)) missing.add(e.beat);
    }
    for (const b of [...missing].sort((a, c) => a - c)) {
      out.push({ id: `peak-silence.${b}`, msg: `has a peak on beat ${b} with no silence held before it (add ${b} to fright.silenceBefore)` });
    }
  }

  // Rule 2: any consecutive run of dread > 0.7 longer than 4 beats must contain a beat in silenceBefore.
  let runStart = -1;
  let runLen = 0;
  for (let i = 0; i <= dread.length; i++) {
    const val = i < dread.length ? dread[i] : 0;
    if (val > 0.7) {
      if (runStart === -1) runStart = i;
      runLen++;
    } else {
      if (runLen > 4) {
        const hasSilenceInRun = silenceBefore.some((b) => b >= runStart + 1 && b <= runStart + runLen);
        if (!hasSilenceInRun) {
          out.push({
            id: `run:${runStart + 1}-${runStart + runLen}`,
            msg: `has ${runLen} consecutive beats (beats ${runStart + 1}..${runStart + runLen}) with dread > 0.7 without a silenceBefore pause`,
          });
        }
      }
      runStart = -1;
      runLen = 0;
    }
  }

  // Rule 3: peak dread >= 0.75 or seven-stones needs at least one silenceBefore beat.
  const maxDread = dread.reduce((m, x) => Math.max(m, typeof x === "number" ? x : 0), 0);
  if ((maxDread >= 0.75 || interactive === "seven-stones") && silenceBefore.length === 0) {
    out.push({ id: "peak", msg: `reaches peak dread ${maxDread} (or uses seven-stones) with an empty fright.silenceBefore[]` });
  }
  return out;
}

function violations(text, targetPath) {
  const t = text.trim();
  if (!t.startsWith("{")) {
    // A partial snippet holding both arrays can still be judged; anything else is left to the whole-file check.
    const d = t.match(/"dread"\s*:\s*\[([^\]]*)\]/s);
    const s = t.match(/"silenceBefore"\s*:\s*\[([^\]]*)\]/s);
    if (!d || !s) return [];
    const nums = (m) => m[1].split(",").map((x) => x.trim()).filter(Boolean).map(Number);
    return silenceViolations({ dread: nums(d), silenceBefore: nums(s) });
  }
  let tale;
  try {
    tale = JSON.parse(t);
  } catch {
    return []; // fright-budget reports invalid JSON
  }
  const f = tale?.fright;
  if (!f || typeof f !== "object") return [{ id: "fright", msg: "is missing required fright block" }];
  return silenceViolations(f);
}

guardText(HOOK, SCOPES[HOOK], violations);
