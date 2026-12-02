import { SHELF_ENTRIES, landingFor } from "../shelf-data";
import { SOURCE_ROWS, type ScanLink } from "../sources/sources-data";
import { PREVIEWS } from "./TalePreview";
import { MarketingLayout } from "./MarketingLayout";
import FACTS from "../judges/judge-facts.json";
import { JOURNEYS } from "./journeys";
import { NOT_RECORDED, howItsMadeModel } from "./how-model";

export { NOT_RECORDED, howItsMadeModel, type HowRow, type HowModel } from "./how-model";
export { JOURNEYS, type Journey } from "./journeys";

const KIRO_ITEMS = [
  ["specs", "specs"],
  ["steering", "steering files"],
  ["hooks", "hooks"],
  ["agents", "specialist agents"],
  ["skills", "skills"],
  ["workflows", "workflows"],
] as const;

// MKT 6.4 (MKT-R6.1 to R6.7; MKT-P17). How the edition is made. Every count and status is derived from the catalogue, the compiled
// tales' review fields and the source rows (how-model.ts); anything with no source prints "not recorded". Server markup only.

const SCAN_NAMES: Record<string, string> = {
  cu31924026472278: "Tremearne, Hausa Superstitions and Customs (1913): page scans on the Internet Archive",
  cu31924026919518: "Tremearne, Hausa Folk-Tales (1914): page scans on the Internet Archive",
  hausafolklorecus01rattuoft: "Rattray, Hausa Folk-Lore, volume one (1913): page scans on the Internet Archive",
  hausafolklorecus02rattuoft: "Rattray, Hausa Folk-Lore, volume two (1913): page scans on the Internet Archive",
};
/** A name for a scan link that tells the volumes apart; an id with no name here keeps the label the source rows gave it. */
const scanName = (l: ScanLink): string => SCAN_NAMES[l.href.split("/").pop() ?? ""] ?? l.label;

/** A line with the given words marked, each found left to right after the last (the change list follows the line's own order). A mark
 *  covers the whole token, punctuation included, so its edges sit on spaces: the label guard and screen readers read the line unbroken. */
function Marked({ line, words }: { line: string; words: readonly string[] }) {
  const key = (s: string) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}]/gu, "");
  // Every occurrence of a changed word is marked (review S-7), so a word that appears twice is marked twice. A change of two or more words
  // (a word-division fix) is marked only where those words stand together. Compared by letters only, so the print's capitals and its
  // punctuation do not hide a match. A mark covers the whole token, so its edges sit on spaces.
  const toks = line.split(/(\s+)/);
  const at = toks.map((t, i) => (/^\s*$/.test(t) ? -1 : i)).filter((i) => i >= 0);
  const hit = new Set<number>();
  for (const w of words) {
    const ws = w.split(/\s+/).map(key).filter(Boolean);
    if (ws.length === 0) continue;
    for (let a = 0; a + ws.length <= at.length; a++) {
      if (ws.every((x, k) => key(toks[at[a + k]!]!) === x)) ws.forEach((_, k) => hit.add(at[a + k]!));
    }
  }
  return <>{toks.map((t, i) => (hit.has(i) ? <mark key={i}>{t}</mark> : t))}</>;
}

/** One beat's journey from the printed page to the lamp (owner, 28 Nov 2026): beat 1 of the first launch tale in build order. Each step
 *  shows the thing itself and the record on file for it, and says so when nothing is on file. */
function Journey() {
  const lead = SHELF_ENTRIES.find((e) => e.launch === "locked");
  const p = lead ? PREVIEWS[lead.slug] : undefined;
  if (!lead || !p) return null;
  const fb = { ...p.firstBeat, ...(JOURNEYS[lead.slug] ?? { print: null, scans: [], changes: [], proofread: null }) };
  const en = fb.page.match(/EN p\. (\d+)/)?.[1];
  const read = landingFor(lead.slug)?.readHref ?? null;
  const pr = fb.proofread;
  return (
    <section aria-labelledby="hm-journey" className="mkt-journey" data-journey data-journey-tale={lead.slug}>
      <h2 id="hm-journey">One line, from the page to the lamp</h2>
      <p className="mkt-journey-lede">The first line of {lead.title.en}, step by step.</p>
      <ol className="mkt-journey-steps">
        <li data-card data-step="page">
          <p className="mkt-journey-n">I · The page</p>
          <div className="mkt-journey-scans">
            {(fb.scans ?? []).map((s, i) => (
              <figure key={s.img} data-mkt-media="scan" data-mkt-label="Public domain scan">
                <img src={`/${s.img}`} srcSet={`/${s.img.replace(/\.webp$/, "-720.webp")} 720w, /${s.img} 900w`} sizes="15rem" alt={`A printed page: ${s.caption}.`} decoding="async" {...(i === 0 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
                <figcaption>{s.caption}. <span className="mkt-label">Public domain scan</span></figcaption>
              </figure>
            ))}
          </div>
          <p className="mkt-journey-record">Scanned by the Internet Archive. In the public domain.</p>
        </li>
        <li data-card data-step="print">
          <p className="mkt-journey-n">II · The print, as printed</p>
          {fb.print && (
            <div data-mkt-media="modern-boko" data-mkt-label="Agent-checked">
              <blockquote className="mkt-journey-line" lang="ha"><Marked line={fb.print} words={(fb.changes ?? []).map((c) => c.from)} /></blockquote>
              <p className="mkt-label">Agent-checked</p>
            </div>
          )}
          <p className="mkt-journey-record">{pr ? `Checked against the scan: ${pr.by}, ${pr.date}. Not proofread by a person yet.` : `Proofread record: ${NOT_RECORDED}.`} Source page {fb.page}.</p>
        </li>
        <li data-card data-step="modern">
          <p className="mkt-journey-n">III · The same words, modern spelling</p>
          <div data-mkt-media="modern-boko" data-mkt-label="Modern Boko draft">
            <blockquote className="mkt-journey-line" lang="ha"><Marked line={fb.ha} words={(fb.changes ?? []).map((c) => c.to)} /></blockquote>
            <p className="mkt-label">Modern Boko draft</p>
          </div>
          <p className="mkt-journey-record">
            {fb.changes && fb.changes.length > 0 ? `${fb.changes.length} spellings changed, every occurrence marked in both lines.` : `Change list: ${NOT_RECORDED}.`}{" "}
            Spelling and word division only: no word added, dropped or moved. {p.review.by ? `Signed by ${p.review.by}.` : "No named Hausa reviewer yet."}
          </p>
        </li>
        <li data-card data-step="english">
          <p className="mkt-journey-n">IV · The printed English</p>
          <blockquote className="mkt-journey-line" lang="en">{fb.en}</blockquote>
          <p className="mkt-journey-record">The 1913 translation, as printed{en ? `, p. ${en}` : ""}. Not rewritten.</p>
        </li>
        {p.plate && (
          <li data-card data-step="plate">
            <p className="mkt-journey-n">V · The plate</p>
            <figure className="mkt-journey-plate" data-mkt-media="plate" data-mkt-label="AI-assisted art">
              <picture>
                <source srcSet={`/${p.plate.avif}`} type="image/avif" />
                <img src={`/${p.plate.webp}`} alt={p.plate.alt} loading="lazy" decoding="async" />
              </picture>
              <figcaption><span className="mkt-label">AI-assisted art</span></figcaption>
            </figure>
            <p className="mkt-journey-record">Tool, prompt, date and terms: {p.plate.brief ?? NOT_RECORDED}.</p>
          </li>
        )}
        {p.plate && (
          <li data-card data-step="lamp">
            <p className="mkt-journey-n">VI · The lamp</p>
            <figure className="mkt-journey-plate is-lamp" data-mkt-media="plate" data-mkt-label="AI-assisted art">
              <picture>
                <source srcSet={`/${p.plate.avif}`} type="image/avif" />
                <img src={`/${p.plate.webp}`} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              </picture>
              <picture className="is-lit" aria-hidden="true">
                <source srcSet={`/${p.plate.avif}`} type="image/avif" />
                <img src={`/${p.plate.webp}`} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              </picture>
              <figcaption><span className="mkt-label">AI-assisted art</span></figcaption>
            </figure>
            <p className="mkt-journey-record">In the reader the plate stays dark until you carry the lamp across it. {read && <a href={read}>Read this line by lamplight</a>}</p>
          </li>
        )}
      </ol>
    </section>
  );
}

export function HowItsMadePage() {
  const m = howItsMadeModel(SHELF_ENTRIES, PREVIEWS, SOURCE_ROWS);
  return (
    <MarketingLayout current="how">
      <article className="mkt-article" data-page="how-its-made">
        <h1>How it&apos;s made</h1>
        <p>Each step below says what was done and what is on file. Where nothing is on file it says &quot;{NOT_RECORDED}&quot;.</p>

        <Journey />
        <section aria-labelledby="hm-sources">
          <h2 id="hm-sources">The sources</h2>
          <p>The tales come from R. S. Rattray, Hausa Folk-Lore (1913), told by Malam Shaihu, and A. J. N. Tremearne, Hausa Superstitions and Customs (1913) and Hausa Folk-Tales (1914). The 1913 and 1914 texts and scans are in the public domain.</p>
          <ul className="mkt-list">
            {m.scans.map((l) => <li key={l.href}><a href={l.href} rel="noopener noreferrer">{scanName(l)}</a></li>)}
          </ul>
          <p>The line for each tale, with its pages and narration, is on the <a href="/sources">Sources page</a>.</p>
        </section>

        <section aria-labelledby="hm-transcript">
          <h2 id="hm-transcript">The transcript</h2>
          <p>A transcript is called proofread only with a record: who, which page, when. A check by an agent is called agent-checked and nothing more. The text is the printed telling. Where a scan and the print disagree, the scan wins and the change is recorded.</p>
        </section>

        <section aria-labelledby="hm-boko">
          <h2 id="hm-boko">The Modern Boko respelling</h2>
          <p>The modern Hausa spelling re-spells the print and never changes a word. It is shown as Modern Boko draft until a named Hausa reader signs it. {m.withTextCount} of {m.launchCount} launch tales have text today, and {m.namedReviewers} of {m.launchCount} have a named Hausa reviewer on file.</p>
        </section>

        <section aria-labelledby="hm-plates">
          <h2 id="hm-plates">The plates</h2>
          <p>Plates are AI-assisted. The tool and the prompt for each are recorded in art/briefs/&lt;tale-id&gt;.md. A Hausa reader is to review every plate before it ships. No plate review is recorded yet. Plates and audio carry the terms recorded in their briefs.</p>
        </section>

        <section aria-labelledby="hm-narration">
          <h2 id="hm-narration">The narration</h2>
          <p>Narration is synthetic unless a tale has a human narrator with a written agreement. A synthetic voice is always labelled synthetic voice (AI), and a tale with no voice says text only. Synthetic Hausa speech is not a Hausa speaker&apos;s voice until a Hausa reviewer says so.</p>
        </section>

        <section aria-labelledby="hm-sound">
          <h2 id="hm-sound">The sound</h2>
          <p>The sound bed is synthesised in the browser: Harmattan wind, bush crickets that go quiet as the lamp nears, a low drum throb, a reed groan late in the dark, breath, footsteps and silence. There is no recorded music and no sound before you press play.</p>
        </section>

        <section aria-labelledby="hm-people">
          <h2 id="hm-people">Who decides</h2>
          <p>No AI writes, improves or extends a tale. A person decides disputes and reviews the Hausa, and is named here only where a review names one. Notes and glosses are labelled as ours.</p>
        </section>

        <section aria-labelledby="hm-kiro" data-kiro-section>
          <h2 id="hm-kiro">Built with Kiro</h2>
          <p>
            The edition is specified, steered and verified through <code>.kiro/</code> in the public repository (counted by{" "}
            <code>scripts/judge-facts.mjs</code>):{" "}
            {KIRO_ITEMS.map(([key, label], idx) => {
              const raw = (FACTS?.counts as Record<string, unknown> | undefined)?.[key];
              const val = Number.isInteger(raw) ? String(raw) : NOT_RECORDED;
              return (
                <span key={key}>
                  {idx > 0 ? ", " : ""}
                  <strong data-hm-kiro={key}>{val}</strong> {label}
                </span>
              );
            })}
            .
          </p>
          <ul className="mkt-list">
            <li><strong>Specs (<code>.kiro/specs/</code>):</strong> requirements, correctness properties and task graphs across the 2.5D reader stage, fright levels, offline PWA packs, classroom packets and provenance labels.</li>
            <li><strong>Steering (<code>.kiro/steering/</code>):</strong> domain rules for 1913–1914 Hausa orthography, cultural respect, dread budgets and zero runtime AI calls.</li>
            <li><strong>Hooks (<code>.kiro/hooks/</code>):</strong> deterministic checks that hold each tale file to its corpus transcript and its dread budget, block edits to the owner-only hook files, keep controls at 44 px and text at 12 px or more, and hold the reader&apos;s script under 200 KB.</li>
          </ul>
        </section>

        <section aria-labelledby="hm-licence">
          <h2 id="hm-licence">Licences</h2>
          <p>The repository is under the MIT licence. The 1913 and 1914 texts and scans are in the public domain. Plates and audio carry the terms recorded in their briefs.</p>
        </section>

        <section aria-labelledby="hm-table">
          <h2 id="hm-table">Tale by tale</h2>
          <div className="mkt-table-wrap" role="region" aria-label="Tale by tale" tabIndex={0}>
            <table className="mkt-table">
              <thead><tr><th scope="col">Tale</th><th scope="col">Text</th><th scope="col">Source pages</th><th scope="col">Hausa reviewer</th><th scope="col">Plate brief</th><th scope="col">Narration</th></tr></thead>
              <tbody>
                {m.rows.map((r) => (
                  <tr key={r.slug} data-hm-row={r.slug}>
                    <th scope="row">{r.title}</th>
                    <td>{r.text}</td>
                    <td>{r.pages}</td>
                    <td>{r.reviewer}</td>
                    <td>{r.brief}</td>
                    <td>{r.narration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>
    </MarketingLayout>
  );
}
