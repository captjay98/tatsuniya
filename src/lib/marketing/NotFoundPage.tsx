import { MarketingLayout } from "./MarketingLayout";

// MKT 6.9 (MKT-R11.1, R11.3; MKT-P23). The lamp that went out: one plain sentence, a link home, a link to the shelf, noindex.
// Calm: no sound, no flash, nothing moves (the ember is a still dot), so Reduced Motion has nothing to stop.

export function LampOut() {
  return (
    <div className="lamp-out" aria-hidden="true">
      <svg width="96" height="96" viewBox="0 0 128 128" focusable="false">
        <path d="M30 74 L98 74 L88 92 L40 92 Z" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="miter" />
        <path d="M54 92 L50 104 L78 104 L74 92" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M64 74 L64 62" stroke="currentColor" strokeWidth="2" />
        <circle cx="64" cy="60" r="2" className="lamp-out-ember" />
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
        <p data-not-found-line>There is no page at this address.</p>
        <p className="mkt-not-found-links"><a className="mkt-link" href="/">Tatsuniya home</a> <a className="mkt-link" href="/shelf">Go to the shelf</a></p>
      </article>
    </MarketingLayout>
  );
}
