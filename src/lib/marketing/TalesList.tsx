import { launchCards, stretchCards } from "./tale-cards";

// Split from TalePreview.tsx so /tales (which moves on to the shelf when JavaScript runs) does not fetch the preview data and the
// sources table it never uses: the route imports this file only (otherJsGzipBytes, tests/e2e/shelf-js-fetched.spec.ts).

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
