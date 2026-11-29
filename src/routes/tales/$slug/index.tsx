import { createFileRoute, notFound } from "@tanstack/react-router";
import { seoHead, ldString } from "../../../lib/marketing/seo";
import { taleSeo } from "../../../lib/marketing/seo-tales";
import { creativeWorkLd } from "../../../lib/marketing/seo-tale-ld";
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
import { ArewaSigil } from "../../../lib/marketing/ArewaSigil";
import { toRoman } from "../../../lib/marketing/FolioStamp";

// Tale landing page (docs/interfaces.md 6.1: title, source, content notes, fright level). Prerendered per slug.
// A Read link appears only for a tale that has a reader; every page links back to the shelf. LIB review SF-1.
// An unknown slug is a real 404 (review N-2) that still links back to the shelf.
// MKT 3.2: the marketing footer, with the compact waitlist form (MKT-R7.2). DEPLOY-R7.7 forbids a server function in a tale route;
// the conflict and the conductor ruling D37 are in docs/spec-issues.md (24 Nov 2026) for the owner to confirm or revert.
export const Route = createFileRoute("/tales/$slug/")({
  beforeLoad: ({ params }) => { if (!landingFor(params.slug)) throw notFound(); },
  component: Landing,
  notFoundComponent: NotFound,
  head: ({ params }) => {
    const page = taleSeo(params.slug);
    // The preview quotes Hausa with hooked letters, which come from the latin-ext face: fetch it with the page so the line does not reflow.
    const ext = { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/gentium-plus-400-normal-latin-ext.woff2", crossOrigin: "anonymous" as const };
    if (!page) return { meta: [{ title: "Tale · Tatsuniya" }] };
    const h = seoHead(page, undefined, `/tales/${params.slug}`);
    return { ...h, links: [...(h.links ?? []), ext] };
  },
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
  const ld = creativeWorkLd(slug); // MKT 7.2: rendered in the page, so the head (in the entry chunk) stays small
  const roman = toRoman(entry.source.story);
  return (
    <div className="shelf shelf-landing" data-landing={t.slug}>
      <a className="shelf-skip" href="#main">Skip to content</a>
      <header className="shelf-head">
        <div className="shelf-head-inner">
          <a className="shelf-brand" href="/"><ArewaSigil />Tatsuniya</a>
          <div className="shelf-head-actions">
            <a className="shelf-pill" href={t.shelfHref}>Shelf</a>
            <SettingsSheet taleLevel={t.frightLevel} />
          </div>
        </div>
      </header>
      <main id="main">
        {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />}
        <div className="shelf-masthead shelf-landing-head">
          <span className="shelf-roman" aria-hidden="true">{roman}</span>
          <p className="shelf-kicker" aria-hidden="true">
            Story {roman} · {entry.source.collection === "rattray-1913" ? "Rattray 1913" : "Tremearne 1913–14"}
          </p>
          <h1>{t.title}</h1>
          {t.readHref && <p className="shelf-source" data-draft-label><strong>{t.status}</strong></p>}
          <p className="shelf-source">{t.credit} · {t.minutes} min</p>
          {pages && <p className="shelf-source" data-source-pages>Source pages: {pages}</p>}
          <ul className="shelf-badges">
            <li className="shelf-badge is-fright" data-fright-badge>{t.frightLabel}</li>
            {!t.readHref && <li className="shelf-badge is-coming" data-status-badge>{t.status}</li>}
            <li className="shelf-badge" data-audio-badge>{t.audioBadge}</li>
          </ul>
          <div className="shelf-card-actions">
            {t.readHref && <a className="shelf-read is-primary" href={t.readHref}>Read</a>}
            {t.readHref && <PackControls slug={t.slug} />}
          </div>
          <p className="shelf-lede" data-fright-meaning style={{ marginTop: 16 }}>{t.frightLabel}: {t.frightMeaning}</p>
        </div>
        {t.toldInDark && (
          <section className="shelf-dark-notice" data-dark-notice aria-label="Told in the dark">
            <h2>This tale is told in the dark</h2>
            <p data-content-notes>{t.contentNotes.length > 0 ? `Content notes: ${t.contentNotes.join(", ")}.` : "No content notes are recorded for this tale."} Gentle is one tap away in Settings.</p>
          </section>
        )}
        {!t.toldInDark && t.contentNotes.length > 0 && <p data-content-notes>Content notes: {t.contentNotes.join(", ")}.</p>}
        <TalePreview slug={t.slug} withNotes={false} />
        {!t.readHref && <p>This tale is not built yet.</p>}
        <p className="shelf-note">
          {scans.map((s) => (<span key={s.href}><a href={s.href} rel="noopener noreferrer">{s.label}</a>{" "}</span>))}
        </p>
        <a className="shelf-back" href={t.shelfHref}>← Back to the shelf</a>
      </main>
      <MarketingFooter send={waitlistSend} />
    </div>
  );
}
