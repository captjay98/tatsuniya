import { createFileRoute, notFound } from "@tanstack/react-router";
import { seoHead, ldString } from "../../../lib/marketing/seo";
import { taleSeo } from "../../../lib/marketing/seo-tales";
import { creativeWorkLd } from "../../../lib/marketing/seo-tale-ld";
import "../../../styles/fonts.css";
import "../../../styles/tokens.css";
import "../../../styles/shelf.css";
import "../../../styles/public-pages.css";
import "../../../styles/marketing.css";
import { MarketingFooter, PageHead } from "../../../lib/marketing/MarketingLayout";
import { waitlistSend } from "../../../lib/marketing/waitlist-send";
import { landingFor, SHELF_ENTRIES } from "../../../lib/shelf-data";
import { scansFor } from "../../../lib/sources/sources-data";
import { SettingsSheet } from "../../../lib/ui/SettingsSheet";
import { PackControls } from "../../../lib/ui/PackControls";
import { TalePreview } from "../../../lib/marketing/TalePreview";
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
  const ld = creativeWorkLd(slug); // MKT 7.2: rendered in the page, so the head (in the entry chunk) stays small
  const roman = toRoman(entry.source.story);
  return (
    <div className="shelf shelf-landing" data-landing={t.slug}>
      <a className="shelf-skip" href="#main">Skip to content</a>
      {/* Owner, 29 Nov 2026: the tale pages wear the night head; Shelf and Settings stay, in a quiet row under the call (as on /shelf). */}
      <div className="mkt shelf-night" data-head="own" data-page="inner"><PageHead current="tales" /></div>
      <header className="shelf-head">
        <div className="shelf-head-inner">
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
          <p className="shelf-kicker">
            Story {roman} · {entry.source.collection === "rattray-1913" ? "Malam Shaihu · Rattray 1913" : "Tremearne 1913–14"}
          </p>
          <h1>{t.title}</h1>
          <ul className="shelf-badges">
            <li className="shelf-badge is-fright" data-fright-badge>{t.frightLabel}</li>
            {!t.readHref && <li className="shelf-badge is-coming" data-status-badge>{t.status}</li>}
            <li className="shelf-badge" data-audio-badge>{t.audioBadge}</li>
            <li className="shelf-badge">{t.minutes} min</li>
            {t.contentNotes.length > 0 && <li className="shelf-badge is-caution" data-content-notes>Content notes: {t.contentNotes.join(", ")}.</li>}
          </ul>
          <div className="shelf-card-actions">
            {t.readHref && <a className="shelf-read is-primary" href={t.readHref}>Read</a>}
            {t.readHref && <PackControls slug={t.slug} />}
          </div>
        </div>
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
