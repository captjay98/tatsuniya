// The one path every scare event takes (FRIGHT-R8.6, R11.1, R1.4; FRIGHT-P3, P21, P23). Pure apart from the sinks it is given.
// An event is refused by Reduced Motion, by the reader's level, or by the dread budget (`mayPlay`); a refusal is reported
// with a `dread-dropped` event and never queued. A played event is reported with a `dread` event (its `peak` flag marks
// a peak; docs/interfaces.md section 4) and sent to the sound cue plus the effect of its kind. One `played` list serves
// every kind, so a revisit is refused whatever the kind was (FRIGHT-R8.6).
import { mayPlay, record } from "./dread-budget.js";
import { normLevel } from "./first-run.js";

const KIND_SINK = { lamp: "lamp", creature: "creature", haptic: "haptic" };

/**
 * @param {{
 *   events: {beat: number, kind: string, score: number}[],
 *   budget?: object, played: object[], now: number, beatCount?: number, cfg?: object,
 *   mode: string, reducedMotion?: boolean,
 *   sinks?: {sound?: Function, lamp?: Function, creature?: Function, haptic?: Function},
 *   emit?: (e: object) => void,
 * }} a `events` are the tale's own events on the beat; `mode` is the effective mode
 * @returns {object[]} the new played list
 */
export function routePeaks({ events, budget, played, now, beatCount, cfg = {}, mode, reducedMotion = false, sinks = {}, emit = () => {} }) {
  let list = played;
  const lvl = normLevel(mode);
  const cap = lvl === "gentle" ? 0 : (cfg.levelScoreCap?.[lvl] ?? 0);
  for (const e of events ?? []) {
    if (reducedMotion) { emit({ type: "dread-dropped", beat: e.beat, reason: "reduced-motion" }); continue; }
    if (e.score > cap) { emit({ type: "dread-dropped", beat: e.beat, reason: "level" }); continue; } // not recorded: a darker level may play it
    const r = budget ? mayPlay(budget, list, e, now, { beatCount, cfg }) : { play: false, reason: "no-budget" };
    list = record(list, e, now, r);
    if (!r.play) { emit({ type: "dread-dropped", beat: e.beat, reason: r.reason === "already-played" ? "revisit" : "budget" }); continue; }
    emit({ type: "dread", beat: e.beat, kind: e.kind, score: e.score, peak: e.score >= budget.peakThreshold });
    sinks.sound?.(e);
    const k = KIND_SINK[e.kind];
    if (k) sinks[k]?.(e);
  }
  return list;
}
