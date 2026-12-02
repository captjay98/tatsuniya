import { HOME } from "../../content/marketing/home";
import { NOTHING_CHARGED, TIERS } from "../../content/marketing/tiers";
import { launchCards, stretchCards, type TaleCard } from "./tale-cards";

// MKT 6.1, 6.2 (MKT-R2.7, R4.1 to R4.4). Visual-first Blood & Ash hybrid home sections after the hero and trailer:
// painted plates lead each step and launch doorway card; AI-assisted art disclosure lives cleanly in the footer and /how-its-made.

const src = (p: string) => `/${p}`;

// Verified doorway plates for the seven launch tales, by short id: public/art/<slug>/<plate>.avif and .webp (tests/unit/FrameOneArtTest.ts reads this map).
export const DOORWAY_PLATES: Record<string, string> = {
  "auta-dodo": "town",
  "dodo-magic-door": "door-horror",
  "baby-witch-town": "s5",
  "cheated-death": "s4",
  "water-of-ladi": "s3",
  "gizo-greedy-birds": "s2",
  "lion-leopard": "s4",
};

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mkt-section" aria-labelledby="how-it-works-h">
      <h2 id="how-it-works-h">{HOME.how.heading}</h2>
      <ol className="mkt-steps mkt-rail" aria-label="The four steps" tabIndex={0}>
        {HOME.how.steps.map((s) => (
          <li key={s.n} className="mkt-step">
            <figure className="mkt-step-media" data-mkt-media={s.media.kind} data-mkt-label={s.media.label}>
              <picture>
                {s.media.avif && <source srcSet={src(s.media.avif)} type="image/avif" />}
                <img src={src(s.media.webp)} alt={s.media.alt} loading="lazy" decoding="async" draggable={false} />
              </picture>
              {s.media.kind === "scan" && (
                <figcaption>{s.media.caption} <span className="mkt-label">{s.media.label}</span></figcaption>
              )}
            </figure>
            <h3><span className="mkt-step-n">{s.n}.</span> {s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TaleCardItem({ c }: { c: TaleCard }) {
  const plate = DOORWAY_PLATES[c.slug];
  const art = `/art/${c.slug}/${plate}`;
  return (
    <li className={plate ? "mkt-card mkt-door-card" : "mkt-card mkt-door-card is-coming"} data-card data-tale-card={c.slug} data-level={c.frightLabel} data-launch={c.launch} data-status={c.status}>
      {plate && (
        <figure className="mkt-door-art" data-mkt-media="plate" data-mkt-label="AI-assisted art">
          <picture>
            <source srcSet={`${art}.avif`} type="image/avif" />
            <img src={`${art}.webp`} alt="" aria-hidden="true" decoding="async" draggable={false} />
          </picture>
          <span className="mkt-door-ember" aria-hidden="true" />
        </figure>
      )}
      <div className="mkt-door-body">
        <h3><a href={c.href}>{c.title}</a></h3>
        <p className="mkt-muted mkt-door-credit">{c.credit}</p>
        <ul className="mkt-badges" aria-label="About this tale">
          <li className="mkt-badge" data-fright>{c.frightLabel}</li>
          <li className="mkt-badge" data-status>{c.status}</li>
          {c.provenanceLabel !== c.status && <li className="mkt-badge" data-provenance>{c.provenanceLabel}</li>}
          <li className="mkt-badge" data-audio>{c.audioBadge}</li>
        </ul>
        <p className="mkt-muted mkt-door-notes" data-content-notes>{c.contentNotes.length > 0 ? `Notes: ${c.contentNotes.join(", ")}.` : "No content notes."}</p>
      </div>
    </li>
  );
}

// Showcase the darkest folk-horror tales first in the home doorway rail, with lighter Dusk fables behind.
const FRIGHT_RANK: Record<string, number> = { "Full Dark": 0, Night: 1, Gentle: 2 };

export function HomeTales() {
  const launch = [...launchCards()].sort((a, b) => (FRIGHT_RANK[a.frightLabel] ?? 3) - (FRIGHT_RANK[b.frightLabel] ?? 3));
  const coming = stretchCards();
  return (
    <section id="tales" className="mkt-section" aria-labelledby="tales-h">
      <div className="mkt-section-head">
        <h2 id="tales-h">{HOME.tales.heading}</h2>
        <p className="mkt-muted">{HOME.tales.lead} {HOME.tales.comingNote}</p>
      </div>
      <ul className="mkt-cards mkt-rail" aria-label="The tales, launch tales first and the three Coming last" tabIndex={0}>
        {[...launch, ...coming].map((c) => <TaleCardItem key={c.slug} c={c} />)}
      </ul>
    </section>
  );
}

// The Night Edition leads, as on /pricing (owner, 28 Nov 2026, review O-3).
const TIER_ORDER: readonly string[] = ["night-edition", "free", "course-licence"];

export function HomeTiers() {
  return (
    <section id="tiers" className="mkt-section" aria-labelledby="tiers-h">
      <div className="mkt-section-head">
        <h2 id="tiers-h">{HOME.tiers.heading}</h2>
        <p className="mkt-muted">{NOTHING_CHARGED}</p>
      </div>
      <ul className="mkt-cards mkt-rail" aria-label="The three tiers" tabIndex={0}>
        {[...TIERS].sort((a, b) => TIER_ORDER.indexOf(a.id) - TIER_ORDER.indexOf(b.id)).map((t) => (
          <li key={t.id} className="mkt-card" data-card data-tier={t.id}>
            <h3>{t.name}</h3>
            <p>{t.includes}</p>
            <a className="mkt-ghost" href={t.href}>{t.action}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeClosing() {
  return (
    <section id="closing" className="mkt-section" aria-labelledby="closing-h">
      <h2 id="closing-h">{HOME.closing.heading}</h2>
      <p>{HOME.closing.text}</p>
      <a className="mkt-button" href="/shelf">{HOME.closing.action}</a>
    </section>
  );
}
