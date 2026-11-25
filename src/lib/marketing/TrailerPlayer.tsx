import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { TRAILER, VOICE_OVER, transcript } from "../../content/marketing/trailer";
import { HERO } from "../../content/marketing/hero";
import trailerJson from "../../../config/trailer.json";
import { CALM_KEY, calmReason, type CalmReason } from "./hero-state";
import { createTrailerSound } from "./trailer-sound";
import { peekSettingsJson } from "../storage-kv"; // read only, no schema library: the reader owns the settings record
import type { StageState } from "./TrailerStage";
import type { TrailerConfig } from "../../content/marketing/lib/schema";

// MKT 5.4 (MKT-R3.5, R3.6, R17.1, R17.2; MKT-P12). The trailer island. On load it is a poster, the content notes, two start buttons and
// the transcript: nothing plays, no AudioContext exists, no media element is on the page, and the stage's script is not requested.
// The first press loads TrailerStage (lazy). "Play trailer (sound)" builds the AudioContext inside that same press.

const TrailerStage = lazy(() => import("./TrailerStage").then((m) => ({ default: m.TrailerStage })));
const entries = transcript(trailerJson as unknown as TrailerConfig);
const stamp = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Phase = "poster" | "playing" | "paused" | "ended";

/** A failed chunk load (or a throw in the stage) must not take the home page down: it falls back to the poster with a notice (S-1). */
class StageBoundary extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.bad ? null : this.props.children; }
}

export function TrailerPlayer() {
  const frameRef = useRef<HTMLElement>(null);
  const soundRef = useRef<ReturnType<typeof createTrailerSound> | null>(null);
  const sessionCalm = useRef(false);
  const turn = useRef(0);
  const [phase, setPhase] = useState<Phase>("poster");
  const [run, setRun] = useState(0);
  const [withSound, setWithSound] = useState(false);
  const [reason, setReason] = useState<CalmReason | null>(null);
  const [ready, setReady] = useState(false);
  const [notSaved, setNotSaved] = useState(false);
  const [canSound, setCanSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => {
    soundRef.current?.destroy();
    soundRef.current = null;
    setFailed(true);
    setPhase("poster");
  }, []);

  /** Calm from the system, the reader's settings and the Calm control. Fails closed on unreadable settings (same rule as the hero). */
  const decide = useCallback(async () => {
    const mine = ++turn.current;
    let stored: string | null = null;
    try { stored = localStorage.getItem(CALM_KEY); } catch { /* blocked storage: no Calm record to honour */ }
    let settingsJson: string | null = null;
    let unreadable = false;
    try {
      const r = await peekSettingsJson();
      if (r.ok) settingsJson = r.json; else unreadable = true;
    } catch { unreadable = true; }
    if (mine !== turn.current) return;
    const r = unreadable ? "unreadable-settings" : calmReason({ prefersReducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches, prefersReducedData: matchMedia("(prefers-reduced-data: reduce)").matches, settingsJson, stored });
    setReason(r ?? (sessionCalm.current ? "chosen" : null));
    setReady(true);
  }, []);

  useEffect(() => {
    decide();
    setCanSound(typeof window !== "undefined" && typeof (window.AudioContext || (window as any).webkitAudioContext) === "function");
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", decide);
    return () => { mq.removeEventListener("change", decide); soundRef.current?.destroy(); soundRef.current = null; };
  }, [decide]);

  const start = (sound: boolean) => {
    setFailed(false);
    soundRef.current?.destroy();
    soundRef.current = null;
    if (sound) {
      const s = createTrailerSound();
      if (s.start()) soundRef.current = s; // built inside this press
    }
    setWithSound(soundRef.current !== null);
    setRun((n) => n + 1);
    setPhase("playing");
  };
  const onState = useCallback((s: StageState) => { setPhase((p) => (s === "ended" ? "ended" : p === "paused" ? p : "playing")); }, []);
  const togglePause = () => setPhase((p) => (p === "playing" ? "paused" : p === "paused" ? "playing" : p));

  const toggleCalm = () => {
    setNotSaved(false);
    if (reason === "chosen") {
      sessionCalm.current = false;
      try { localStorage.removeItem(CALM_KEY); } catch { setNotSaved(true); }
    } else {
      sessionCalm.current = true;
      try { localStorage.setItem(CALM_KEY, "1"); } catch { setNotSaved(true); }
    }
    decide();
  };

  const calm = reason !== null;
  const forced = reason !== null && reason !== "chosen";
  const why = notSaved ? HERO.notSaved : reason ? HERO.calmWhy[reason] : null;
  const playing = phase !== "poster";

  return (
    <section id="trailer" className="mkt-trailer" aria-labelledby="trailer-h" data-island={ready ? "live" : "static"}>
      <h2 id="trailer-h">{TRAILER.heading}</h2>
      <figure ref={frameRef} className="mkt-trailer-frame" data-state={phase} data-calm={ready && reason ? reason : undefined} data-media="trailer" data-mkt-media="plate" data-mkt-label={TRAILER.plateLabel}>
        {playing ? (
          <StageBoundary key={run} onFail={onFail}>
            <Suspense fallback={<div className="mkt-trailer-stage" aria-hidden="true" />}>
              <TrailerStage key={`${run}-${calm ? "calm" : "live"}`} calm={calm} paused={phase === "paused"} sound={withSound ? soundRef.current : null} frameRef={frameRef} onState={onState} />
            </Suspense>
          </StageBoundary>
        ) : (
          <>
            <picture className="mkt-trailer-poster">
              <source srcSet={`/${TRAILER.poster.avif}`} type="image/avif" />
              <img src={`/${TRAILER.poster.webp}`} alt={TRAILER.poster.alt} draggable={false} decoding="async" loading="lazy" />
            </picture>
            {/* While playing, the stage draws its own label on painted shots only (S-4). */}
            <figcaption className="mkt-trailer-label">{TRAILER.plateLabel}</figcaption>
          </>
        )}
      </figure>
      {failed && <p className="mkt-trailer-failed" role="status">{TRAILER.loadFailed}</p>}
      <p className="mkt-trailer-notes">{TRAILER.levelNote} {TRAILER.notesLead} {HERO.notes.join(", ")}. {TRAILER.headphones}</p>
      <div className="mkt-trailer-actions">
        {phase === "poster" && (
          <>
            {/* Disabled until the island has hydrated and decided Calm: a press before then would have no handler. */}
            {canSound && <button type="button" className="mkt-button" disabled={!ready} onClick={() => start(true)}>{TRAILER.playSound}</button>}
            <button type="button" className={canSound ? "mkt-ghost" : "mkt-button"} disabled={!ready} onClick={() => start(false)}>{TRAILER.playQuiet}</button>
          </>
        )}
        {(phase === "playing" || phase === "paused") && (
          <button type="button" className="mkt-ghost" onClick={togglePause}>{phase === "paused" ? TRAILER.resume : TRAILER.pause}</button>
        )}
        {phase === "ended" && <button type="button" className="mkt-button" onClick={() => start(withSound)}>{TRAILER.replay}</button>}
        {ready && <button type="button" className="mkt-ghost" aria-pressed={calm} disabled={forced} onClick={toggleCalm}>{TRAILER.calm}</button>}
      </div>
      {calm && ready && <p className="mkt-trailer-calmwhy" role="status">{TRAILER.calmOn} {why}</p>}
      {VOICE_OVER.audio === null && <p className="mkt-trailer-voice">{TRAILER.voiceAbsent}</p>}
      <details className="mkt-trailer-transcript">
        <summary>{TRAILER.transcript}</summary>
        <ol>
          {entries.map((e) => <li key={`${e.shot}-${e.lang}`}><span className="mkt-trailer-time">{stamp(e.at)}</span> <span lang={e.lang === "ha" ? "ha" : undefined}>{e.text}</span></li>)}
        </ol>
      </details>
    </section>
  );
}
