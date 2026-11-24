import { createFileRoute, notFound } from "@tanstack/react-router";
import "../../../styles/fonts.css";
import "../../../styles/tokens.css";
import "../../../styles/shelf.css";
import { landingFor } from "../../../lib/shelf-data";
import { SettingsSheet } from "../../../lib/ui/SettingsSheet";
import { PackControls } from "../../../lib/ui/PackControls";

// Tale landing page (docs/interfaces.md 6.1: title, source, content notes, fright level). Prerendered per slug.
// A Read link appears only for a tale that has a reader; every page links back to the shelf. LIB review SF-1.
// An unknown slug is a real 404 (review N-2) that still links back to the shelf.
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
  if (!t) return <NotFound />;
  return (
    <main className="shelf landing" data-landing={t.slug}>
      <h1>{t.title}</h1>
      <p className="shelf-source">{t.credit} · {t.minutes} min</p>
      <ul className="shelf-badges">
        <li className="shelf-badge" data-fright-badge>{t.frightLabel}</li>
        <li className={`shelf-badge${t.readHref ? "" : " is-coming"}`} data-status-badge>{t.status}</li>
      </ul>
      {t.contentNotes.length > 0 && <p data-content-notes>Content notes: {t.contentNotes.join(", ")}.</p>}
      {t.readHref ? <a className="shelf-read" href={t.readHref}>Read</a> : <p>This tale is not built yet.</p>}
      {t.readHref && <PackControls slug={t.slug} />}
      <div className="shelf-head-actions"><a className="shelf-read" href={t.shelfHref}>Back to the shelf</a> <SettingsSheet taleLevel={t.frightLevel} /></div>
    </main>
  );
}
