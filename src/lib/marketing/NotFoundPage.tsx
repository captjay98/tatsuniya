import { MarketingLayout } from "./MarketingLayout";

// MKT 6.9 (MKT-R11.1, R11.3; MKT-P23). The lamp that went out + motionless Gizo spider silk:
// one plain sentence (no internal '. ' or '? '), a link home, a link to the shelf, noindex, zero animations (Calm).

export function LampOut() {
  return (
    <div className="lamp-out" aria-hidden="true">
      <svg width="112" height="112" viewBox="0 0 128 128" focusable="false">
        {/* Gizo's motionless silk thread & trickster spider silhouette above the cold clay lamp */}
        <line x1="88" y1="4" x2="88" y2="40" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
        <ellipse cx="88" cy="46" rx="6" ry="4.5" fill="currentColor" />
        <path
          d="M82 44 C76 40 73 44 71 49 M82 47 C76 48 74 52 73 57 M94 44 C100 40 103 44 105 49 M94 47 C100 48 102 52 103 57"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Extinguished clay fitila */}
        <path d="M28 78 L100 78 L88 96 L40 96 Z" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="miter" />
        <path d="M54 96 L50 108 L78 108 L74 96" fill="none" stroke="currentColor" strokeWidth="2.6" />
        <path d="M64 78 L64 65" stroke="currentColor" strokeWidth="2" />
        <circle cx="64" cy="62" r="2.5" className="lamp-out-ember" />
      </svg>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <MarketingLayout>
      <article className="mkt-article mkt-not-found" data-page="not-found">
        <LampOut />
        <h1>The lamp has gone out</h1>
        <p data-not-found-line>Gizo spun over this path—there is no page at this address, and Dodo listens in the dark.</p>
        <p className="mkt-not-found-links">
          <a className="mkt-button" href="/">Back to the fire (home)</a>{" "}
          <a className="mkt-ghost" href="/shelf">Step to the shelf</a>
        </p>
      </article>
    </MarketingLayout>
  );
}
