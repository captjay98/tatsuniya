// Dread budget (FRIGHT-R8, D19). Pure. Every number is read from config/fright.json (`cfg`) or the tale's own budget.

export const KINDS = ["sound", "lamp", "text", "creature", "clip", "haptic"];
const BUDGET_KEYS = ["peakThreshold", "maxPeaks", "maxTotalScore", "minRecoverySeconds", "maxVibrationPulses"];
const isInt = (v) => Number.isInteger(v);

/**
 * Compile-time check (used by verify-tales). A tale may be stricter than the site ceilings, never looser.
 * @param {{beats?: unknown[], fright?: {events?: object[], budget?: object}}} tale
 * @param {{ceilings?: object, quietStartShare?: number, recoveryBeats?: number}} cfg config/fright.json
 * @returns {{ok: boolean, errors: string[]}}
 */
export function checkBudget(tale, cfg = {}) {
  const errors = [];
  const ceil = cfg.ceilings;
  const budget = tale?.fright?.budget;
  const events = tale?.fright?.events ?? [];
  const n = tale?.beats?.length ?? 0;
  if (!ceil) errors.push("config: ceilings missing from config/fright.json");
  if (!budget) errors.push("budget: tale.fright.budget missing");
  if (!ceil || !budget) return { ok: false, errors };

  for (const k of BUDGET_KEYS) if (!Number.isFinite(budget[k])) errors.push(`budget.${k}: missing or not a number`);
  if (errors.length) return { ok: false, errors };
  for (const k of ["maxPeaks", "maxTotalScore", "maxVibrationPulses"])
    if (budget[k] > ceil[k]) errors.push(`budget.${k}: ${budget[k]} is above the site ceiling ${ceil[k]}`);
  for (const k of ["peakThreshold", "minRecoverySeconds"])
    if (budget[k] < ceil[k]) errors.push(`budget.${k}: ${budget[k]} is below the site floor ${ceil[k]}`);

  const good = [];
  events.forEach((e, i) => {
    let bad = false;
    if (!isInt(e?.beat) || e.beat < 1 || e.beat > n) (bad = true), errors.push(`events[${i}].beat: ${e?.beat} is outside 1..${n}`);
    if (!KINDS.includes(e?.kind)) (bad = true), errors.push(`events[${i}].kind: "${e?.kind}" is not a known kind`);
    if (!isInt(e?.score) || e.score < 1 || e.score > 5) (bad = true), errors.push(`events[${i}].score: ${e?.score} is not an integer 1 to 5`);
    if (!bad) good.push(e);
  });

  const peaks = good.filter((e) => e.score >= budget.peakThreshold);
  if (peaks.length > budget.maxPeaks) errors.push(`peaks: ${peaks.length} is above maxPeaks ${budget.maxPeaks}`);
  const total = good.reduce((a, e) => a + e.score, 0);
  if (total > budget.maxTotalScore) errors.push(`total score: ${total} is above maxTotalScore ${budget.maxTotalScore}`);
  const pulses = good.filter((e) => e.kind === "haptic").length;
  if (pulses > budget.maxVibrationPulses) errors.push(`vibration: ${pulses} haptic events is above maxVibrationPulses ${budget.maxVibrationPulses}`);

  const share = cfg.quietStartShare ?? 0.2;
  const rec = cfg.recoveryBeats ?? 2;
  // F1: reading time is counted at a fast reader's pace (the cautious side), from the words of each beat's `ha`.
  const wps = Number.isFinite(cfg.fastReadingWps) && cfg.fastReadingWps > 0 ? cfg.fastReadingWps : 4;
  const beats = tale?.beats ?? [];
  const wordsOf = (b) => (typeof b?.ha === "string" ? b.ha.split(/\s+/).filter(Boolean).length : Array.isArray(b?.words) ? b.words.length : 0);
  const secondsBetween = (from, to) => {
    let w = 0;
    for (let i = from; i <= to; i++) w += wordsOf(beats[i - 1]);
    return w / wps;
  };
  for (const p of peaks) {
    if ((p.beat - 1) / n < share) errors.push(`quiet start: peak on beat ${p.beat} is in the first ${Math.round(share * 100)} percent`);
    // F10: the end of the tale is not recovery, so a peak needs `rec` beats after it.
    if (p.beat === n) errors.push(`quiet close: peak on the last beat ${p.beat}`);
    else if (n - p.beat < rec) errors.push(`quiet close: peak on beat ${p.beat} leaves fewer than ${rec} beats of recovery`);
    const loud = good.filter((e) => e.beat > p.beat && e.beat <= p.beat + rec && e.score >= 2);
    if (loud.length) errors.push(`recovery: beat(s) ${[...new Set(loud.map((e) => e.beat))].join(", ")} carry an event scoring 2 or more within ${rec} beats after the peak on beat ${p.beat}`);
    // Beats with no text at all (a bare structural test tale) have no reading time to measure; a real tale always has `ha`.
    if (p.beat < n && beats.some((b) => wordsOf(b) > 0)) {
      const next = good.filter((e) => e.beat > p.beat && e.score >= 2).sort((a, b) => a.beat - b.beat)[0];
      const secs = secondsBetween(p.beat + 1, next ? next.beat - 1 : n);
      if (secs < budget.minRecoverySeconds)
        errors.push(`recovery: about ${secs.toFixed(1)} s of reading after the peak on beat ${p.beat}, below minRecoverySeconds ${budget.minRecoverySeconds}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

const keyOf = (e) => `${e.beat}:${e.kind}:${e.score}`;

/**
 * Runtime gate. An event that breaks the budget is dropped, never queued; each event counts once per read-through.
 * `played` holds `{beat, kind, score, at, dropped?}` (build it with `record`). Dropped entries block a replay but do not count.
 * @param {object} budget the tale's DreadBudget
 * @param {object[]} played
 * @param {{beat: number, kind: string, score: number}} event
 * @param {number} nowSeconds reading time
 * @param {{beatCount?: number, cfg?: {quietStartShare?: number, recoveryBeats?: number}}} [ctx]
 * @returns {{play: boolean, reason: string}}
 */
export function mayPlay(budget, played, event, nowSeconds, ctx = {}) {
  const drop = (reason) => ({ play: false, reason });
  const cfg = ctx.cfg ?? {};
  if (played.some((p) => keyOf(p) === keyOf(event))) return drop("already-played");
  const live = played.filter((p) => !p.dropped);
  const isPeak = event.score >= budget.peakThreshold;

  const n = ctx.beatCount;
  if (isPeak && Number.isFinite(n) && n > 0) {
    if (event.beat === n) return drop("quiet-close");
    if ((event.beat - 1) / n < (cfg.quietStartShare ?? 0.2)) return drop("quiet-start");
  }
  if (isPeak && live.filter((p) => p.score >= budget.peakThreshold).length >= budget.maxPeaks) return drop("max-peaks");
  if (live.reduce((a, p) => a + p.score, 0) + event.score > budget.maxTotalScore) return drop("max-total");
  if (event.kind === "haptic" && live.filter((p) => p.kind === "haptic").length >= budget.maxVibrationPulses) return drop("max-pulses");

  if (event.score >= 2) {
    const rec = cfg.recoveryBeats ?? 2;
    // A peak may not land just before an event already played in its recovery window (a seek back).
    if (isPeak && live.some((p) => p.score >= 2 && p.beat > event.beat && p.beat <= event.beat + rec)) return drop("recovering");
    for (const p of live) {
      if (p.score < budget.peakThreshold || event.beat === p.beat) continue;
      const dBeat = event.beat - p.beat;
      if ((dBeat > 0 && dBeat <= rec) || (nowSeconds - p.at >= 0 && nowSeconds - p.at < budget.minRecoverySeconds)) return drop("recovering");
    }
  }
  return { play: true, reason: "ok" };
}

/**
 * Append to `played` without mutating it: a played event gets its time, a dropped one is marked so it is never replayed.
 * @param {object[]} played
 * @param {{beat: number, kind: string, score: number}} event
 * @param {number} nowSeconds
 * @param {{play: boolean}} result from mayPlay
 */
export function record(played, event, nowSeconds, result) {
  if (played.some((p) => keyOf(p) === keyOf(event))) return played;
  return [...played, { beat: event.beat, kind: event.kind, score: event.score, at: nowSeconds, ...(result.play ? {} : { dropped: true }) }];
}
