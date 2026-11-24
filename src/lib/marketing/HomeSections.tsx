import { HOME } from "../../content/marketing/home";
import { NOTHING_CHARGED, TIERS } from "../../content/marketing/tiers";
import { launchCards, stretchCards, type TaleCard } from "./tale-cards";

// MKT 6.1, 6.2 (MKT-R2.7, R4.1 to R4.4). The home page after the hero and the trailer: how it works, the tales, the tiers, the closing
// action. Plain server markup, no script of its own: every section reads without JavaScript.

const src = (p: string) => `/${p}`;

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
              <figcaption>{s.media.caption} <span className="mkt-label">{s.media.label}</span></figcaption>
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
  return (
    <li className="mkt-card" data-tale-card={c.slug} data-launch={c.launch} data-status={c.status}>
      <h3><a href={c.href}>{c.title}</a></h3>
      <p className="mkt-muted">{c.credit}</p>
      <ul className="mkt-badges" aria-label="About this tale">
        <li className="mkt-badge" data-fright>{c.frightLabel}</li>
        <li className="mkt-badge" data-status>{c.status}</li>
        {c.provenanceLabel !== c.status && <li className="mkt-badge" data-provenance>{c.provenanceLabel}</li>}
        <li className="mkt-badge" data-audio>{c.audioBadge}</li>
      </ul>
      <p className="mkt-muted" data-content-notes>{c.contentNotes.length > 0 ? `Content notes: ${c.contentNotes.join(", ")}.` : "No content notes are recorded for this tale."}</p>
    </li>
  );
}

export function HomeTales() {
  const launch = launchCards();
  const coming = stretchCards();
  return (
    <section id="tales" className="mkt-section" aria-labelledby="tales-h">
      <h2 id="tales-h">{HOME.tales.heading}</h2>
      <p>{HOME.tales.lead}</p>
      <p className="mkt-muted">{HOME.tales.comingNote}</p>
      <ul className="mkt-cards mkt-rail" aria-label="The tales, launch tales first and the three Coming last" tabIndex={0}>
        {[...launch, ...coming].map((c) => <TaleCardItem key={c.slug} c={c} />)}
      </ul>
    </section>
  );
}

export function HomeTiers() {
  return (
    <section id="tiers" className="mkt-section" aria-labelledby="tiers-h">
      <h2 id="tiers-h">{HOME.tiers.heading}</h2>
      <ul className="mkt-cards mkt-rail" aria-label="The three tiers" tabIndex={0}>
        {TIERS.map((t) => (
          <li key={t.id} className="mkt-card" data-tier={t.id}>
            <h3>{t.name}</h3>
            <p>{t.includes}</p>
            <a className="mkt-ghost" href={t.href}>{t.action}</a>
          </li>
        ))}
      </ul>
      <p className="mkt-muted">{NOTHING_CHARGED}</p>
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
