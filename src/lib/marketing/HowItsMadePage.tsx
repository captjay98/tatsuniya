import { SHELF_ENTRIES, type ShelfCard } from "../shelf-data";
import { SOURCE_ROWS, type ScanLink, type SourceRow } from "../sources/sources-data";
import { PREVIEWS, type Preview } from "./TalePreview";
import { MarketingLayout } from "./MarketingLayout";

// MKT 6.4 (MKT-R6.1 to R6.7; MKT-P17). How the edition is made. Every count and status is derived from the catalogue, the compiled
// tales' review fields and the source rows; anything with no source prints "not recorded". Server markup only.

export const NOT_RECORDED = "not recorded";

export interface HowRow { slug: string; title: string; launch: ShelfCard["launch"]; text: string; pages: string; reviewer: string; brief: string; narration: string }
export interface HowModel { launchCount: number; withTextCount: number; namedReviewers: number; rows: HowRow[]; scans: ScanLink[] }

export function howItsMadeModel(entries: readonly ShelfCard[], previews: Record<string, Preview>, sources: readonly SourceRow[]): HowModel {
  const rows: HowRow[] = entries.map((e) => {
    const p = previews[e.slug];
    const s = sources.find((x) => x.slug === e.slug);
    const by = p?.review.by?.trim() || null;
    return {
      slug: e.slug,
      title: e.title.en,
      launch: e.launch,
      text: !p ? "Coming" : by ? "Hausa reviewed" : "Modern Boko draft",
      pages: p && s?.pages ? s.pages : NOT_RECORDED,
      reviewer: by ?? NOT_RECORDED,
      brief: p?.plate?.brief ?? NOT_RECORDED,
      narration: s?.audio ?? NOT_RECORDED,
    };
  });
  const launch = rows.filter((r) => r.launch === "locked");
  const seen = new Set<string>();
  const scans: ScanLink[] = [];
  for (const s of sources) for (const l of s.scans) if (!seen.has(l.href) && l.href.includes("/details/")) { seen.add(l.href); scans.push(l); }
  return {
    launchCount: launch.length,
    withTextCount: launch.filter((r) => r.text !== "Coming").length,
    namedReviewers: launch.filter((r) => r.reviewer !== NOT_RECORDED).length,
    rows,
    scans,
  };
}

const SCAN_NAMES: Record<string, string> = {
  cu31924026472278: "Tremearne, Hausa Superstitions and Customs (1913): page scans on the Internet Archive",
  cu31924026919518: "Tremearne, Hausa Folk-Tales (1914): page scans on the Internet Archive",
  hausafolklorecus01rattuoft: "Rattray, Hausa Folk-Lore, volume one (1913): page scans on the Internet Archive",
  hausafolklorecus02rattuoft: "Rattray, Hausa Folk-Lore, volume two (1913): page scans on the Internet Archive",
};
/** A name for a scan link that tells the volumes apart; an id with no name here keeps the label the source rows gave it. */
const scanName = (l: ScanLink): string => SCAN_NAMES[l.href.split("/").pop() ?? ""] ?? l.label;

export function HowItsMadePage() {
  const m = howItsMadeModel(SHELF_ENTRIES, PREVIEWS, SOURCE_ROWS);
  return (
    <MarketingLayout current="how">
      <article className="mkt-article" data-page="how-its-made">
        <h1>How it&apos;s made</h1>
        <p>Each step below says what was done and what is on file. Where nothing is on file it says &quot;{NOT_RECORDED}&quot;.</p>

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
          <p>Narration is synthetic unless a tale has a human narrator with a written agreement. A synthetic voice is always labelled with its provider, and a tale with no voice says text only. Synthetic Hausa speech is not a Hausa speaker&apos;s voice until a Hausa reviewer says so.</p>
        </section>

        <section aria-labelledby="hm-sound">
          <h2 id="hm-sound">The sound</h2>
          <p>The sound bed is synthesised in the browser: Harmattan wind, bush crickets that go quiet as the lamp nears, a low drum throb, a reed groan late in the dark, breath, footsteps and silence. There is no recorded music and no sound before you press play.</p>
        </section>

        <section aria-labelledby="hm-people">
          <h2 id="hm-people">Who decides</h2>
          <p>No AI writes, improves or extends a tale. A person decides disputes and reviews the Hausa, and is named here only where a review names one. Notes and glosses are labelled as ours.</p>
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
