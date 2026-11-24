import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { TRAILER, endCardLabels, VOICE_OVER } from "../../content/marketing/trailer";
import trailerJson from "../../../config/trailer.json";
import { calmCut, trailerTimeline, type Shot } from "./trailer-timeline";
import { lampPosition } from "./lamp-position";
import type { createTrailerSound } from "./trailer-sound";
import type { TrailerConfig } from "../../content/marketing/lib/schema";

// MKT 5.4 (MKT-R3.5, R3.6, R17.2; MKT-P12). The lazy half of the trailer: it runs the timeline, draws the current shot and the captions,
// and starts the synthesised cues if the visitor pressed "Play trailer (sound)". It is loaded on the first press and not before.
// The clock only advances while not paused. The frame's data-t, data-shot and data-peak are written straight to the figure.

const CONFIG = trailerJson as unknown as TrailerConfig;
const src = (p: string) => `/${p}`;
const CAPTURE_ALT = "A page of the printed 1913 to 1914 source, shown as the reader shows it beside the text.";

function Pic({ base, alt, className }: { base: string; alt: string; className?: string }) {
  return (
    <picture className={className}>
      <source srcSet={src(`art/${base}.avif`)} type="image/avif" />
      <img src={src(`art/${base}.webp`)} alt={alt} aria-hidden={alt === "" ? true : undefined} draggable={false} decoding="async" />
    </picture>
  );
}

export type StageState = "playing" | "paused" | "ended";
type Sound = ReturnType<typeof createTrailerSound>;

export function TrailerStage({ calm, paused, sound, frameRef, onState }: { calm: boolean; paused: boolean; sound: Sound | null; frameRef: RefObject<HTMLElement | null>; onState: (s: StageState) => void }) {
  const timeline = useMemo(() => { const t = trailerTimeline(CONFIG); return calm ? calmCut(t) : t; }, [calm]);
  const pausedRef = useRef(paused);
  const [shotId, setShotId] = useState(timeline.shots[0]!.id);
  const [step, setStep] = useState(0);
  const [captionHa, setCaptionHa] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);

  // Pause and resume keep the picture's clock and the sound's clock together.
  useEffect(() => {
    pausedRef.current = paused;
    if (paused) sound?.pause(); else sound?.resume();
  }, [paused, sound]);

  useEffect(() => {
    const frame = frameRef.current, stage = stageRef.current;
    if (!frame || !stage) return;
    elapsed.current = 0;
    sound?.play(timeline);
    let raf = 0, last = performance.now(), ended = false, curShot = "", curStep = -1, curHa = false;
    const peakAt = timeline.peak?.at ?? null;
    const hausa = timeline.hausa[0];
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!pausedRef.current) elapsed.current = Math.min(timeline.seconds, elapsed.current + dt);
      const t = elapsed.current;
      const shot = [...timeline.shots].reverse().find((s) => t >= s.at) ?? timeline.shots[0]!;
      const p = Math.min(1, Math.max(0, (t - shot.at) / shot.dur));
      if (shot.id !== curShot) { curShot = shot.id; setShotId(shot.id); }
      const si = shot.feature === "fright-levels" ? Math.min(TRAILER.levels.length - 1, Math.floor(p * TRAILER.levels.length)) : -1;
      if (si !== curStep) { curStep = si; setStep(si); }
      const ha = !!hausa && hausa.shot === shot.id && t >= shot.at + Math.min(1, shot.dur / 4);
      if (ha !== curHa) { curHa = ha; setCaptionHa(ha); }
      frame.dataset.t = t.toFixed(2);
      frame.dataset.shot = shot.id;
      if (peakAt !== null && t >= peakAt && t < peakAt + 0.25) frame.dataset.peak = "true"; else delete frame.dataset.peak;
      // The lamp: it opens in the first second and a half of its shot, drifts, and the lamp-out shrinks it to nothing. Calm cross-fades instead.
      let open = 1, fade = 1;
      if (shot.feature === "lamp-death") { open = 1 - p; fade = 1 - p; }
      else if (shot.feature === "lamp") { open = Math.min(1, (t - shot.at) / 1.5); }
      else if (shot.feature === "fright-levels") { open = 1; }
      const edge = Math.min((t - shot.at) / 0.6, (shot.at + shot.dur - t) / 0.6, 1);
      if (calm) fade = Math.min(1, Math.max(0, edge));
      const b = { x0: 0, y0: 0, x1: stage.clientWidth, y1: stage.clientHeight };
      const pos = lampPosition(t, "idle-drift", null, b);
      stage.style.setProperty("--mkt-tr-open", String(Math.max(0, open)));
      stage.style.setProperty("--mkt-tr-fade", String(Math.max(0, fade)));
      stage.style.setProperty("--mkt-tr-x", `${calm ? b.x1 * 0.5 : pos.x}px`);
      stage.style.setProperty("--mkt-tr-y", `${calm ? b.y1 * 0.45 : pos.y}px`);
      if (t >= timeline.seconds && !ended) { ended = true; onState("ended"); sound?.stop(); return; }
      raf = requestAnimationFrame(tick);
    };
    onState("playing");
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); sound?.stop(); delete frame.dataset.peak; };
    // The timeline and the sound are fixed for this mount; Player remounts the stage (key) to replay or to change the cut.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shot: Shot = timeline.shots.find((s) => s.id === shotId) ?? timeline.shots[0]!;
  const end = shot.id === timeline.shots[timeline.shots.length - 1]!.id;
  const caption = captionHa ? timeline.hausa[0]!.text : shot.caption;
  const labels = endCardLabels(VOICE_OVER.audio);

  return (
    <div ref={stageRef} className="mkt-trailer-stage" data-shot={shot.id} data-calm={calm ? "true" : "false"}>
      {shot.plate && (
        <div className="mkt-trailer-lit">
          <Pic base={shot.plate} alt="" />
          {shot.creature && <Pic className="mkt-trailer-creature" base={shot.creature} alt="" />}
        </div>
      )}
      {shot.capture && (
        <div className="mkt-trailer-capture"><img src={src(shot.capture)} alt={CAPTURE_ALT} draggable={false} decoding="async" /></div>
      )}
      {shot.feature === "fright-levels" && (
        <ol className="mkt-trailer-levels" aria-label="The four levels">
          {TRAILER.levels.map((l, i) => <li key={l} data-on={i === step ? "true" : "false"}>{l}</li>)}
        </ol>
      )}
      {end && (
        <div className="mkt-trailer-endcard">
          <p className="mkt-trailer-endname">{TRAILER.endCard.title}</p>
          <p>{TRAILER.endCard.line}</p>
          <p className="mkt-trailer-endlabels">{labels.join(". ")}.</p>
        </div>
      )}
      {/* The art label belongs to painted art only (S-4): plate and creature shots. The scan is the 1913 print, so it gets a source line. */}
      {(shot.plate || shot.creature) && <p className="mkt-trailer-label">{TRAILER.plateLabel}</p>}
      {shot.capture && <p className="mkt-trailer-source">{TRAILER.captureSource}</p>}
      {/* Always rendered so a screen reader hears each line (UI-12); only the visual box is hidden when there is nothing to show. */}
      <p id="trailer-caption" className="mkt-trailer-caption" lang={captionHa ? "ha" : undefined} aria-live="polite" data-visual={caption && !end ? "true" : "false"}>{caption}</p>
    </div>
  );
}
