import type { ReactNode } from "react";
import { HERO } from "../../content/marketing/hero";
import { TRAILER, VOICE_OVER, transcript } from "../../content/marketing/trailer";
import trailerJson from "../../../config/trailer.json";
import type { TrailerConfig } from "../../content/marketing/lib/schema";

// Review B-1 (MKT-R13). The markup the server renders for the hero and the trailer, kept in the first chunk so the islands' code
// (LampHero, TrailerPlayer: lamp loop, WebAudio, stage) can load after the first input (Deferred.tsx). Each view is the island's
// own first render: not ready, not live, no sound button. tests/unit/HomeStaticTest.ts compares the text of each with its island.

const src = (p: string) => `/${p}`;
const stamp = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const entries = transcript(trailerJson as unknown as TrailerConfig);

function Pic({ avif, webp, alt, className, lazy }: { avif: string; webp: string; alt: string; className?: string; lazy?: boolean }) {
  return (
    <picture className={className}>
      <source srcSet={src(avif)} type="image/avif" />
      <img src={src(webp)} alt={alt} aria-hidden={alt === "" ? true : undefined} draggable={false} decoding="async" loading={lazy ? "lazy" : "eager"} />
    </picture>
  );
}

export function HeroStatic({ children }: { children?: ReactNode }) {
  return (
    <section className="mkt-hero" aria-label={HERO.name} data-island="static">
      <figure className="mkt-hero-plate" data-mkt-media="plate" data-mkt-label={HERO.plateLabel}>
        <div id="hero-stage" className="mkt-hero-stage" role="group" aria-label={HERO.lampGroup} data-live="false">
          <div className="mkt-hero-dark"><Pic avif={HERO.plate.avif} webp={HERO.plate.webp} alt="" /></div>
          <div className="mkt-hero-lit">
            <Pic avif={HERO.plate.avif} webp={HERO.plate.webp} alt={HERO.plate.alt} />
            <Pic className="mkt-hero-creature" avif={HERO.creature.avif} webp={HERO.creature.webp} alt="" />
          </div>
        </div>
        <p className="mkt-hero-hint" aria-hidden="true" hidden>{HERO.hint}</p>
        <figcaption className="mkt-hero-label">{HERO.plateLabel}</figcaption>
      </figure>
      <div className="mkt-hero-copy">
        {children}
        <div className="mkt-hero-actions">
          <a className="mkt-button" href="/shelf">{HERO.primary}</a>
        </div>
        <p className="mkt-hero-notes">{HERO.levelNote} {HERO.notesLead} {HERO.notes.join(", ")}.</p>
      </div>
    </section>
  );
}

export function TrailerStatic() {
  return (
    <section id="trailer" className="mkt-trailer" aria-labelledby="trailer-h" data-island="static">
      <h2 id="trailer-h">{TRAILER.heading}</h2>
      <figure className="mkt-trailer-frame" data-state="poster" data-media="trailer" data-mkt-media="plate" data-mkt-label={TRAILER.plateLabel}>
        <picture className="mkt-trailer-poster">
          <source srcSet={`/${TRAILER.poster.avif}`} type="image/avif" />
          <img src={`/${TRAILER.poster.webp}`} alt={TRAILER.poster.alt} draggable={false} decoding="async" loading="lazy" />
        </picture>
        <figcaption className="mkt-trailer-label">{TRAILER.plateLabel}</figcaption>
      </figure>
      <p className="mkt-trailer-notes">{TRAILER.levelNote} {TRAILER.notesLead} {HERO.notes.join(", ")}. {TRAILER.headphones}</p>
      <div className="mkt-trailer-actions">
        <button type="button" className="mkt-button" disabled>{TRAILER.playQuiet}</button>
      </div>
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
