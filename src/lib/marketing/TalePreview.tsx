import { SHELF_ENTRIES, landingFor } from "../shelf-data";
import { SOURCE_ROWS } from "../sources/sources-data";
import { launchCards, stretchCards } from "./tale-cards";
import PREVIEW_DATA from "./tale-previews.json";

// MKT 6.3 (MKT-R5.1 to R5.4, R17.3, R17.4; MKT-P16, P14, P38). What a tale page shows beyond the library's landing: the content notes,
// one spoiler-free plate and the first beat, the dark-tale sentence, and "Coming" with the waitlist link for a tale with no text.
// Plain server markup: no audio, no video, no script of its own. The preview data is generated from the compiled tales
// (scripts/make-tale-previews.mjs) and checked against them by tests/unit/TalePreviewPageTest.ts.

export type Preview = { plate: { avif: string; webp: string; alt: string; scene: string; brief: string | null } | null; firstBeat: { ha: string; en: string; page: string }; review: { status: string; by: string | null } };
export const PREVIEWS = PREVIEW_DATA as Record<string, Preview>;

/** The sentence for a dark tale (MKT-R5.3). Only `baby-witch-town` may say the worst is never drawn: it is that tale's staging rule. */
export function darkSentence(slug: string): string | null {
  const e = SHELF_ENTRIES.find((x) => x.slug === slug);
  if (!e || e.frightLevel !== "full-dark") return null;
  if (slug === "baby-witch-town") return "The worst of this story is told through darkness and sound and is never drawn. Gentle is one tap away in Settings.";
  return "This tale is told in the dark, and its threat is shown only as a shape in the lamplight. Gentle is one tap away in Settings.";
}

export function TalePreview({ slug, withNotes = true }: { slug: string; withNotes?: boolean }) {
  const t = landingFor(slug);
  if (!t) return null;
  const p = PREVIEWS[slug];
  const pages = SOURCE_ROWS.find((r) => r.slug === slug)?.pages ?? null;
  const dark = darkSentence(slug);
  return (
    <section className="mkt-preview" data-tale-preview={slug} aria-label="Preview">
      {withNotes && <p data-content-notes>{t.contentNotes.length > 0 ? `Content notes: ${t.contentNotes.join(", ")}.` : "No content notes are recorded for this tale."}</p>}
      {dark && <p data-dark-sentence>{dark}</p>}
      {withNotes && <p className="mkt-muted" data-summary>Summary: not recorded.</p>}
      {/* Review F-8: on the tale page the route already prints the pages (with its one "agent-checked" label), so only the standalone preview repeats them. */}
      {withNotes && pages && <p className="mkt-muted" data-pages>Source pages: {pages}</p>}
      {p ? (
        <>
          {p.plate && (
            <figure className="mkt-preview-plate" data-mkt-media="plate" data-mkt-label="AI-assisted art">
              <picture>
                <source srcSet={`/${p.plate.avif}`} type="image/avif" />
                <img src={`/${p.plate.webp}`} alt={p.plate.alt} loading={withNotes ? "lazy" : "eager"} fetchPriority={withNotes ? undefined : "high"} decoding="async" draggable={false} />
              </picture>
              <figcaption>The first scene. <span className="mkt-label">AI-assisted art</span></figcaption>
            </figure>
          )}
          <div className="mkt-preview-beat" data-mkt-media="modern-boko" data-mkt-label="Modern Boko draft">
            <p className="mkt-preview-ha" lang="ha">{p.firstBeat.ha}</p>
            <p className="mkt-label">Modern Boko draft</p>
          </div>
          <p className="mkt-preview-en" lang="en">{p.firstBeat.en}</p>
          <p className="mkt-muted">First line, source page {p.firstBeat.page}. The rest is in the tale.</p>
        </>
      ) : (
        <p className="mkt-coming" data-coming>
          <span className="mkt-badge">Coming</span> This tale is not ready to read yet. <a href="/pricing#night">Join the waitlist</a> to hear when it is.
        </p>
      )}
    </section>
  );
}

/** /tales without JavaScript: every tale as a link, launch tales in build order, then the three that are Coming (MKT-R5.1). */
export function TalesList() {
  return (
    <section className="mkt-section" aria-labelledby="tales-list-h">
      <h1 id="tales-list-h">The tales</h1>
      <p>Seven tales, with more to come. Open the shelf to read.</p>
      <ul className="mkt-list" aria-label="The launch tales">
        {launchCards().map((c) => (
          <li key={c.slug}><a href={c.href}>{c.title}</a> <span className="mkt-muted">{c.frightLabel}, {c.status}</span></li>
        ))}
      </ul>
      <h2 className="mkt-sub">Coming</h2>
      <ul className="mkt-list" aria-label="Tales that are coming">
        {stretchCards().map((c) => (
          <li key={c.slug}><a href={c.href}>{c.title}</a> <span className="mkt-muted">{c.frightLabel}, {c.status}</span></li>
        ))}
      </ul>
      <a className="mkt-button" href="/shelf">Open the shelf</a>
    </section>
  );
}
