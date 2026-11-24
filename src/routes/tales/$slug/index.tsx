import { createFileRoute, notFound } from "@tanstack/react-router";
import "../../../styles/fonts.css";
import "../../../styles/tokens.css";
import "../../../styles/shelf.css";
import "../../../styles/public-pages.css";
import "../../../styles/marketing.css";
import { MarketingFooter } from "../../../lib/marketing/MarketingLayout";
import { waitlistSend } from "../../../lib/marketing/waitlist-send";
import { landingFor, SHELF_ENTRIES } from "../../../lib/shelf-data";
import { scansFor, SOURCE_ROWS } from "../../../lib/sources/sources-data";
import { SettingsSheet } from "../../../lib/ui/SettingsSheet";
import { PackControls } from "../../../lib/ui/PackControls";
import { TalePreview } from "../../../lib/marketing/TalePreview";

// Tale landing page (docs/interfaces.md 6.1: title, source, content notes, fright level). Prerendered per slug.
// A Read link appears only for a tale that has a reader; every page links back to the shelf. LIB review SF-1.
// An unknown slug is a real 404 (review N-2) that still links back to the shelf.
// MKT 3.2: the marketing footer, with the compact waitlist form (MKT-R7.2). DEPLOY-R7.7 forbids a server function in a tale route;
// the conflict and the conductor ruling D37 are in docs/spec-issues.md (24 Nov 2026) for the owner to confirm or revert.
export const Route = createFileRoute("/tales/$slug/")({
  beforeLoad: ({ params }) => { if (!landingFor(params.slug)) throw notFound(); },
  component: Landing,
  notFoundComponent: NotFound,
  head: ({ params }) => ({ meta: [{ title: `${landingFor(params.slug)?.title ?? "Tale"} · Tatsuniya` }] }),
});

function NotFound() {
  return (
    <main className="shelf landing" data-landing="unknown">
      <h1>Tale not found</h1>
      <p>There is no tale with that name on the shelf.</p>
      <a className="shelf-read" href="/shelf">Back to the shelf</a>
    </main>
  );
}

function Landing() {
  const { slug } = Route.useParams();
  const t = landingFor(slug);
  const entry = SHELF_ENTRIES.find((x) => x.slug === slug);
  if (!t || !entry) return <NotFound />;
  const scans = scansFor(entry);
  const pages = SOURCE_ROWS.find((r) => r.slug === slug)?.pages ?? null;
  return (
    <div className="shelf" data-landing={t.slug}>
      <header className="shelf-head">
        <a className="shelf-brand" href="/">Tatsuniya</a>
        <div className="shelf-head-actions">
          <a className="shelf-pill" href={t.shelfHref}>Shelf</a>
          <SettingsSheet taleLevel={t.frightLevel} />
        </div>
      </header>
      <main>
        <h1>{t.title}</h1>
        <p className="shelf-source">{t.credit} · {t.minutes} min</p>
        {pages && <p className="shelf-source" data-source-pages>Source pages (agent-checked): {pages}</p>}
        <ul className="shelf-badges">
          <li className="shelf-badge" data-fright-badge>{t.frightLabel}</li>
          <li className={`shelf-badge${t.readHref ? "" : " is-coming"}`} data-status-badge>{t.status}</li>
          <li className="shelf-badge" data-audio-badge>{t.audioBadge}</li>
        </ul>
        <p className="shelf-lede" data-fright-meaning>{t.frightLabel}: {t.frightMeaning}</p>
        {t.toldInDark && (
          <section className="shelf-dark-notice" data-dark-notice aria-label="Told in the dark">
            <h2>This tale is told in the dark</h2>
            <p data-content-notes>{t.contentNotes.length > 0 ? `Content notes: ${t.contentNotes.join(", ")}.` : "No content notes are recorded for this tale."} Gentle is one tap away in Settings.</p>
          </section>
        )}
        {!t.toldInDark && t.contentNotes.length > 0 && <p data-content-notes>Content notes: {t.contentNotes.join(", ")}.</p>}
        <TalePreview slug={t.slug} withNotes={false} />
        {t.readHref ? <a className="shelf-read is-primary" href={t.readHref}>Read</a> : <p>This tale is not built yet.</p>}
        {t.readHref && <PackControls slug={t.slug} />}
        <p className="shelf-note">
          {scans.map((s) => (<span key={s.href}><a href={s.href} rel="noopener noreferrer">{s.label}</a>{" "}</span>))}
        </p>
        <a className="shelf-read" href={t.shelfHref}>Back to the shelf</a>
      </main>
      <MarketingFooter send={waitlistSend} />
    </div>
  );
}
