import { PublicShell } from "../public/PublicShell";
import { CREDIT_LINES, NO_TALE_HAS_AUDIO, PRIVACY, SOURCE_ROWS, type SourceRow } from "./sources-data";
import { FolioStamp } from "../marketing/FolioStamp";
import { JOURNEYS } from "../marketing/journeys";

function Row({ r }: { r: SourceRow }) {
  const scan = JOURNEYS[r.slug]?.scans[0];
  return (
    <li className="pub-card" data-tale={r.slug}>
      {scan && (
        <figure className="pub-card-scan" data-mkt-media="scan" data-mkt-label="Public domain scan">
          <img src={`/${scan.img}`} alt={`The first printed page of ${r.title}: ${scan.caption}.`} loading="lazy" decoding="async" />
          <figcaption><span className="mkt-label">Public domain scan</span></figcaption>
        </figure>
      )}
      <FolioStamp story={r.story} page={r.pages} collection={r.collection} />
      <h3>{r.title}</h3>
      <dl className="pub-dl">
        <dt>Book</dt><dd>{r.book}, story {r.story}</dd>
        <dt>Pages</dt><dd>{r.pages ?? "Pages are recorded when the tale is compiled from its checked transcript."}</dd>
        <dt>Scan</dt>
        <dd>
          <ul className="pub-links">
            {r.scans.map((s) => <li key={s.href}><a href={s.href} rel="noopener">{s.label}</a></li>)}
          </ul>
        </dd>
        <dt>Narration</dt><dd data-audio-line>{r.audio}</dd>
        <dt>Status</dt><dd>{r.coming ? "Coming" : r.status}</dd>
      </dl>
    </li>
  );
}

/** About and sources (docs/ui/screens.md S14). Static: no script, so it prerenders and works offline from the shell cache. */
export function SourcesPage() {
  const launch = SOURCE_ROWS.filter((r) => r.launch === "locked");
  const stretch = SOURCE_ROWS.filter((r) => r.launch !== "locked");
  return (
    <PublicShell page="sources" title="About and sources" lede="Where each text comes from, who told it, who collected it and under what licence.">
      <section aria-labelledby="credits">
        <h2 id="credits">Credits</h2>
        <p>Malam Shaihu told the tales Rattray printed in 1913. Rattray and Tremearne collected the tales we read. The credit lines are the ones printed on every tale:</p>
        <ul className="pub-credits">
          <li lang="en">{CREDIT_LINES.rattray}</li>
          <li lang="en">{CREDIT_LINES.tremearne}</li>
        </ul>
        <p>The books are R. S. Rattray, <em>Hausa Folk-Lore, Customs, Proverbs, Etc.</em> (1913), and A. J. N. Tremearne, <em>Hausa Superstitions and Customs</em> (1913) and <em>Hausa Folk-Tales</em> (1914).</p>
        <p>The 1913 and 1914 editors' comparative notes are theirs, from their period. We keep them as attributed notes and do not present them as our view.</p>
      </section>

      <section aria-labelledby="licence">
        <h2 id="licence">Licence and status of the text</h2>
        <ul>
          <li>This repository is under the MIT licence (<code>LICENSE</code>).</li>
          <li>The 1913 and 1914 source texts and their scans are in the public domain (Internet Archive).</li>
          <li>The painted plates are labelled AI-assisted and carry their own terms.</li>
          <li>The reader shows the 1913 print beside a modern Boko respelling. The respelling is a Modern Boko draft until a named native Hausa reviewer signs it. A check by an agent is labelled agent-checked, never reviewed.</li>
        </ul>
      </section>

      <section aria-labelledby="tales">
        <h2 id="tales">Each tale and its scan</h2>
        <p className="pub-muted">Seven tales, with more to come. The tales marked Coming are not ready to read yet.</p>
        <ol className="pub-cards" aria-label="Launch tales">{launch.map((r) => <Row key={r.slug} r={r} />)}</ol>
        <h3 className="pub-sub">Coming</h3>
        <ul className="pub-coming-line" data-coming-line aria-label="Coming tales">
          {stretch.map((r) => (
            <li key={r.slug} data-tale={r.slug}>
              <FolioStamp story={r.story} page={r.pages} collection={r.collection} />
              <span className="pub-coming-title">{r.title}</span> <span className="pub-pill">Coming</span> · {r.book}, story {r.story} · {r.scans.map((s, i) => <span key={s.href}>{i > 0 ? ", " : ""}<a href={s.href} rel="noopener">{s.label}</a></span>)}
            </li>
          ))}
        </ul>
        <p className="pub-muted">Pages are recorded when the tale is compiled from its checked transcript.</p>
      </section>

      <section aria-labelledby="voice">
        <h2 id="voice">Narration</h2>
        <p>A voice is human narration, synthetic voice (AI), or absent. Each tale above shows the kind its own data carries.{" "}
          {NO_TALE_HAS_AUDIO ? "Today no tale has a recording, so each one is text only." : "A tale with no recording is text only."} A tale never borrows another tale's audio.</p>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy">Privacy</h2>
        <ul>
          <li>No account, no payment, no analytics and no third-party requests.</li>
          <li>The waitlist form sends: <code>{PRIVACY.waitlistFields.join(", ")}</code>.</li>
          <li>A mistake report sends: <code>{PRIVACY.reportFields.join(", ")}</code>.</li>
          <li>Nothing else leaves your device. Your place in a tale and your saved words stay on it.</li>
        </ul>
      </section>
    </PublicShell>
  );
}
