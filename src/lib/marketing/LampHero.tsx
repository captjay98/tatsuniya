import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { HERO } from "../../content/marketing/hero";
import { lampPosition, type Point } from "./lamp-position";
import { CALM_KEY, arrowMove, calmReason, heroLuminance, phaseAt, smoothTo, type CalmReason } from "./hero-state";
import type { createHeroSound } from "./hero-sound";
import { peekSettingsJson } from "../storage-kv"; // read only, no schema library: the reader owns the settings record

// MKT 4.2 to 4.5 (MKT-R2.1 to R2.6, R17.1 to R17.3). The home hero. The server renders the Calm hero (static plate lit at the token
// position, same text and links, no script-only controls). After hydration the live hero starts unless Reduced Motion, Gentle or the
// "Calm" control says otherwise. The stage's children are React-owned markup; only inline custom properties and data attributes are
// written by the animation loop, so a re-render never fights it.

const src = (p: string) => `/${p}`;

function Pic({ avif, webp, alt, className, lazy }: { avif: string; webp: string; alt: string; className?: string; lazy?: boolean }) {
  return (
    <picture className={className}>
      <source srcSet={src(avif)} type="image/avif" />
      <img src={src(webp)} alt={alt} aria-hidden={alt === "" ? true : undefined} draggable={false} decoding="async" loading={lazy ? "lazy" : "eager"} />
    </picture>
  );
}

type Input = { input: boolean; lit: boolean; target: Point | null; pos: Point };

export function LampHero({ children }: { children?: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const st = useRef<Input>({ input: false, lit: false, target: null, pos: { x: 0, y: 0 } });
  const sessionCalm = useRef(false);
  const decideTurn = useRef(0);
  const soundRef = useRef<ReturnType<typeof createHeroSound> | null>(null);
  const [ready, setReady] = useState(false);
  const [reason, setReason] = useState<CalmReason | null>(null);
  const [notSaved, setNotSaved] = useState(false);
  const [canSound, setCanSound] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const live = ready && reason === null;

  /** Decide Calm or live from the system, the reader's settings and the Calm control. Fails closed on unreadable settings. */
  const decide = useCallback(async () => {
    const turn = ++decideTurn.current;
    let stored: string | null = null;
    try { stored = localStorage.getItem(CALM_KEY); } catch { /* blocked storage: no Calm record to honour */ }
    // The reader keeps settings in IndexedDB (localStorage is only the fallback), so read them through the shared storage.
    // Until this read finishes `ready` stays false and the hero is Calm; a failed read keeps it Calm (review B-1, C-1).
    let settingsJson: string | null = null;
    let unreadable = false;
    try {
      const r = await peekSettingsJson();
      if (r.ok) settingsJson = r.json; else unreadable = true;
    } catch { unreadable = true; }
    if (turn !== decideTurn.current) return; // a later decision supersedes this one
    const r = unreadable
      ? "unreadable-settings"
      : calmReason({ prefersReducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches, prefersReducedData: matchMedia("(prefers-reduced-data: reduce)").matches, settingsJson, stored });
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

  // Calm hero: no sound either (MKT-R2.5 "Calm: no motion, no sound").
  useEffect(() => { if (!live && soundRef.current?.isOn()) { soundRef.current.stop(); setSoundOn(false); } }, [live]);

  // The live loop: drift, hint, sweep, user control. It writes --lx, --ly and --mkt-breath on the stage and data-phase, nothing else.
  useEffect(() => {
    const el = stageRef.current;
    if (!live || !el) return;
    const s = st.current;
    s.input = false; s.lit = false; s.target = null;
    const t0 = performance.now();
    let last = t0;
    let raf = 0;
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      const b = { x0: 0, y0: 0, x1: el.clientWidth, y1: el.clientHeight };
      const mode = phaseAt(t, s);
      let p: Point;
      if (mode === "user-control") {
        p = lampPosition(t, mode, smoothTo(s.pos, s.target ?? s.pos, now - last), b);
      } else {
        p = lampPosition(t, mode, null, b);
      }
      s.pos = p;
      last = now;
      el.style.setProperty("--lx", `${p.x.toFixed(1)}px`);
      el.style.setProperty("--ly", `${p.y.toFixed(1)}px`);
      el.style.setProperty("--mkt-breath", heroLuminance(t, true).toFixed(3));
      if (el.dataset.phase !== mode) el.dataset.phase = mode;
      if (hintRef.current) hintRef.current.hidden = mode !== "hint";
      raf = requestAnimationFrame(frame);
    };
    // Start at the Calm position so nothing jumps when the loop takes over.
    s.pos = { x: el.clientWidth * 0.52, y: el.clientHeight * 0.44 };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      for (const k of ["--lx", "--ly", "--mkt-breath"]) el.style.removeProperty(k);
      delete el.dataset.phase;
      if (hintRef.current) hintRef.current.hidden = true;
    };
  }, [live]);

  const local = (e: PointerEvent<HTMLDivElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const take = (e: PointerEvent<HTMLDivElement>) => {
    st.current.input = true;
    st.current.target = local(e);
    e.currentTarget.dataset.phase = "user-control";
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer has nothing to capture */ }
    take(e);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    if (e.pointerType === "mouse" || e.buttons > 0) take(e);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!live) return;
    const el = e.currentTarget;
    const from = st.current.target ?? st.current.pos;
    const next = arrowMove(from, e.key, { x0: 0, y0: 0, x1: el.clientWidth, y1: el.clientHeight });
    if (!next) return;
    e.preventDefault();
    st.current.input = true;
    st.current.target = next;
    el.dataset.phase = "user-control";
  };
  const lightLamp = () => {
    if (st.current.input) { st.current.input = false; st.current.target = null; }
    st.current.lit = true;
    if (stageRef.current) stageRef.current.dataset.phase = "idle-sweep";
  };

  const toggleSound = async () => {
    if (soundRef.current?.isOn()) { soundRef.current.stop(); setSoundOn(false); return; }
    // The sound module loads on the first press, not with the page: it is not needed before a gesture (no sound before the
    // first tap), and keeping it out of the first load holds the home JS ceiling (132,000 B gz, D39). The click's user
    // activation is sticky, so the AudioContext made a moment later may still start.
    if (!soundRef.current) { const { createHeroSound } = await import("./hero-sound"); soundRef.current ??= createHeroSound(); }
    setSoundOn(soundRef.current.start());
  };

  const toggleCalm = () => {
    setNotSaved(false);
    if (reason === "chosen") {
      sessionCalm.current = false;
      try { localStorage.removeItem(CALM_KEY); } catch { setNotSaved(true); }
      decide();
      return;
    }
    sessionCalm.current = true;
    try { localStorage.setItem(CALM_KEY, "1"); } catch { setNotSaved(true); }
    decide();
  };

  const forced = reason !== null && reason !== "chosen";
  const why = notSaved ? HERO.notSaved : reason ? HERO.calmWhy[reason] : null;

  return (
    <section className="mkt-hero" aria-label={HERO.name} data-island={ready ? "live" : "static"}>
      <figure className="mkt-hero-plate" data-mkt-media="plate" data-mkt-label={HERO.plateLabel}>
        <div
          id="hero-stage"
          ref={stageRef}
          className="mkt-hero-stage"
          role="group"
          aria-label={HERO.lampGroup}
          tabIndex={live ? 0 : undefined}
          data-live={live ? "true" : "false"}
          data-calm={ready && reason ? reason : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onKeyDown={onKeyDown}
        >
          <div className="mkt-hero-dark"><Pic avif={HERO.plate.avif} webp={HERO.plate.webp} alt="" /></div>
          <div className="mkt-hero-lit">
            <Pic avif={HERO.plate.avif} webp={HERO.plate.webp} alt={HERO.plate.alt} />
            <Pic className="mkt-hero-creature" avif={HERO.creature.avif} webp={HERO.creature.webp} alt="" />
          </div>
        </div>
        <p className="mkt-hero-hint" ref={hintRef} aria-hidden="true" hidden>{HERO.hint}</p>
        {ready && (
          <div className="mkt-hero-tools">
            {live && (
              <button type="button" className="mkt-ghost" onClick={lightLamp}>
                <span className="mkt-flame" aria-hidden="true" />
                {HERO.light}
              </button>
            )}
            {live && canSound && (
              <button type="button" className="mkt-ghost" aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? HERO.soundOff : HERO.soundOn}</button>
            )}
            <button type="button" className="mkt-ghost" aria-pressed={reason !== null} disabled={forced} onClick={toggleCalm}>{HERO.calm}</button>
          </div>
        )}
      </figure>
      <div className="mkt-hero-copy">
        {children}
        <div className="mkt-hero-actions">
          <a className="mkt-button" href="/shelf">{HERO.primary}</a>
        </div>
        <p className="mkt-hero-notes">{HERO.levelNote} {HERO.notesLead} {HERO.notes.join(", ")}.</p>
        {why && <p className="mkt-hero-calmwhy" role="status">{why}</p>}
      </div>
    </section>
  );
}
