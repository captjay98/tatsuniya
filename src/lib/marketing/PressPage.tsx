import { SHELF_ENTRIES, type ShelfCard } from "../shelf-data";
import { CREDIT_LINES } from "../sources/sources-data";
import { LABEL_KINDS } from "../../content/marketing/labels";
import { CONTEST_QUOTE, CONTEST_STATEMENT, PRESS_DESCRIPTION, PRESS_HOSTING, PRESS_NOT_RUN } from "../../content/marketing/press";
import FACTS from "../judges/judge-facts.json";
import ASSETS from "./press-assets.json";
import CONFIG from "../../../config/marketing.json";
import { MarketingLayout } from "./MarketingLayout";
import { OWNER_NAME } from "./seo";

// MKT 6.7 and 6.8 (MKT-R9.1 to R9.5, MKT-R10.1; MKT-P20, MKT-P21). The press kit. Every count is read: the tale count from the
// catalogue, the Kiro counts from judge-facts.json ("not run" when absent), the file sizes from press-assets.json, which
// scripts/make-press.mjs writes from the files themselves. Screenshots and the trailer are listed only when they exist.
// This page, and only this page, names the contest (D13; tests/unit/ContestOnlyOnPressTest.ts).

export interface PressFile { id: string; href: string; bytes: number; width?: number; height?: number; kind: string; licence: string }
export interface PressShot { href: string; width: number; height: number; bytes: number; licence?: string }
export interface PressAssets {
  generatedBy: string;
  stack: { name: string; package: string; version: string }[];
  files: PressFile[];
  screenshots: PressShot[];
  trailer: { href: string; bytes: number } | null;
  bonus: { id: string; href: string; bytes: number }[];
}
type Facts = typeof FACTS;
type Config = Omit<typeof CONFIG, "contact"> & { contact: string | null };
export interface PressProps { facts?: Facts; assets?: PressAssets; config?: Config; entries?: readonly ShelfCard[] }

const KIRO_KEYS = ["specs", "hooks", "agents", "skills", "steering", "workflows"] as const;
const SHOT_LICENCE = "Screenshot of Tatsuniya. The plates in it are AI-assisted art; the page scans are public domain.";

export const kb = (bytes: number): string => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export function pressModel(entries: readonly ShelfCard[], facts: Facts, assets: PressAssets, cfg: Config) {
  const counts = (facts?.counts ?? {}) as Partial<Record<(typeof KIRO_KEYS)[number], number>>;
  return {
    launchCount: entries.filter((e) => e.launch === "locked").length,
    freeCount: entries.filter((e) => e.launch === "locked" && e.free).length,
    kiro: KIRO_KEYS.map((k) => ({ key: k, value: Number.isInteger(counts[k]) ? String(counts[k]) : PRESS_NOT_RUN })),
    gate: facts?.gate?.ranAt ? `last recorded ${facts.gate.ranAt}` : PRESS_NOT_RUN,
    wide: assets.screenshots.filter((s) => s.width === 1440),
    phone: assets.screenshots.filter((s) => s.width === 390),
    contact: cfg.contact && cfg.contact.trim() ? cfg.contact.trim() : null,
  };
}

function Shot({ s }: { s: PressShot }) {
  return <li><a href={s.href}>{s.href.split("/").pop()}</a> <span className="mkt-muted">{s.width} x {s.height}, {kb(s.bytes)}. {s.licence ?? SHOT_LICENCE}</span></li>;
}

export function PressPage(props: PressProps) {
  const { facts = FACTS, assets = ASSETS as PressAssets, config = CONFIG as Config, entries = SHELF_ENTRIES } = props;
  const m = pressModel(entries, facts, assets, config);
  // The voice label the tales carry (owner ruling 26 Nov 2026, "(AI)"). "synthetic voice (Spitch)" stays in labels.ts for the .spitch file
  // path but no tale uses it, so Press does not list it (visual review r1 B-1).
  const voices = LABEL_KINDS.voice.filter((v) => v === "synthetic voice (AI)");
  return (
    <MarketingLayout current="press">
      <article className="mkt-article mkt-press" data-page="press">
        <h1>Press</h1>
        <p className="mkt-lede" data-press-description>{PRESS_DESCRIPTION}</p>

        <section aria-labelledby="pr-facts">
          <h2 id="pr-facts">Fact sheet</h2>
          <dl className="mkt-facts">
            <dt>What it is</dt><dd>A reader and scholarly edition of Hausa folk-tales printed in 1913 and 1914, for phones and computers, that works offline once a tale is downloaded.</dd>
            <dt>Tales</dt><dd data-fact="tales">{m.launchCount} launch tales, with more to come. {m.freeCount} are free to read.</dd>
            <dt>Sources</dt><dd><ul className="mkt-plain"><li>{CREDIT_LINES.rattray}</li><li>{CREDIT_LINES.tremearne}</li></ul>The 1913 and 1914 texts and scans are in the public domain (Internet Archive).</dd>
            <dt>Licence</dt><dd>The code is under the MIT licence. Plates, synthetic audio and any human narration carry their own terms, recorded where each lives.</dd>
            <dt>Stack</dt><dd data-fact="stack">{assets.stack.map((s) => `${s.name} ${s.version}`).join(", ")}.</dd>
            <dt>Hosting</dt><dd>{PRESS_HOSTING}</dd>
            <dt>Not in it</dt><dd>No accounts, no live checkout, no analytics, no third-party requests and no AI at runtime.</dd>
          </dl>
        </section>

        <section aria-labelledby="pr-labels">
          <h2 id="pr-labels">The labels it uses</h2>
          <ul className="mkt-plain">
            <li><strong>AI-assisted art</strong>: every painted plate. The tool and prompt are recorded in its brief.</li>
            <li><strong>Modern Boko draft</strong>: the modern Hausa respelling, until a named Hausa reader signs it.</li>
            <li><strong>Agent-checked</strong>: a check made by an agent. It is never called reviewed.</li>
            <li><strong>{voices.join(" or ")}</strong>: a synthesised voice (owner ruling 26 Nov 2026: one label, whatever the provider). A tale with no voice says text only.</li>
          </ul>
        </section>

        <section aria-labelledby="pr-credits">
          <h2 id="pr-credits">Credits</h2>
          <ul className="mkt-plain">
            <li>Rattray&apos;s tales were told by Malam Shaihu and translated by R. S. Rattray (1913).</li>
            <li>Tremearne&apos;s tales are from Hausa oral tradition, collected and translated by A. J. N. Tremearne (1913, 1914).</li>
            <li>Built by {OWNER_NAME}, with Kiro.</li>
          </ul>
        </section>

        <section aria-labelledby="pr-assets">
          <h2 id="pr-assets">Files</h2>
          <ul className="mkt-list" data-press-files>
            {assets.files.map((f) => (
              <li key={f.id} data-file={f.id}><a href={f.href}>{f.href.split("/").pop()}</a> <span className="mkt-muted">{f.kind}{f.width ? `, ${f.width} x ${f.height}` : ""}, {kb(f.bytes)}. {f.licence}</span></li>
            ))}
          </ul>
          <h3>Screenshots</h3>
          {m.wide.length + m.phone.length === 0 ? (
            <p data-screenshots="none">Screenshots at 1440 x 900 and 390 x 844: not captured yet. They are added here from docs/evidence/ui once the visual review has run.</p>
          ) : (
            <ul className="mkt-list" data-screenshots="listed">
              {[...m.wide, ...m.phone].map((s) => <Shot key={s.href} s={s} />)}
            </ul>
          )}
          <h3>Trailer</h3>
          {assets.trailer ? (
            <ul className="mkt-list" data-trailer="listed"><li><a href={assets.trailer.href}>{assets.trailer.href.split("/").pop()}</a> <span className="mkt-muted">WebM, {kb(assets.trailer.bytes)}. Plates are AI-assisted art; captions on every line; sound synthesised in the browser.</span></li></ul>
          ) : (
            <p data-trailer="none">The trailer file: not rendered yet. The trailer plays on the home page.</p>
          )}
        </section>

        <section aria-labelledby="pr-kiro">
          <h2 id="pr-kiro">Built with Kiro</h2>
          <p>Counted from the repository by scripts/judge-facts.mjs.</p>
          <dl className="mkt-facts">
            {m.kiro.map((k) => <div key={k.key} className="mkt-fact-row"><dt>{k.key}</dt><dd data-kiro={k.key}>{k.value}</dd></div>)}
            <div className="mkt-fact-row"><dt>Verify gate</dt><dd data-gate>{m.gate}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="pr-contest">
          <h2 id="pr-contest">The contest entry</h2>
          <blockquote className="mkt-quote">
            <p>{CONTEST_STATEMENT} &quot;{CONTEST_QUOTE}&quot;.</p>
          </blockquote>
          <p>Material for the write-up, as plain text built from the project&apos;s own records:</p>
          <ul className="mkt-list" data-press-bonus>
            {assets.bonus.map((b) => <li key={b.id}><a href={b.href}>{b.id === "blog-outline" ? "Blog outline, from the devlog" : "Short post for social media"}</a> <span className="mkt-muted">Text, {kb(b.bytes)}. Ours, MIT licence.</span></li>)}
          </ul>
        </section>

        {m.contact && <p data-contact>Press contact: {m.contact}</p>}
      </article>
    </MarketingLayout>
  );
}
