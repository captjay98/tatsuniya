import { useEffect, useRef, useState } from "react";
import { PublicShell } from "../public/PublicShell";
import { TOUR_END, TOUR_STEPS } from "../tour";
import { landingFor } from "../shelf-data";
import { markTourSeen, stepHref } from "./tour-flag";

export interface JudgeFacts {
  generatedFrom: "filesystem";
  counts: Record<"specs" | "hooks" | "agents" | "skills" | "steering" | "workflows", number>;
  gate: { ranAt: string | null; results: { command: string; exit: number | null }[] };
}

const COUNT_KEYS = ["specs", "hooks", "agents", "skills", "steering", "workflows"] as const;

/** A facts value is shown only if it is whole. Anything else is "facts unavailable" with no number (JUDGE-R1.4). */
export function readFacts(raw: unknown): JudgeFacts | null {
  const f = raw as Partial<JudgeFacts> | null;
  if (!f || typeof f !== "object" || !f.counts || !f.gate || !Array.isArray(f.gate.results)) return null;
  for (const k of COUNT_KEYS) if (!Number.isInteger(f.counts[k]) || f.counts[k] < 0) return null;
  for (const r of f.gate.results) if (!r || typeof r.command !== "string" || !(r.exit === null || Number.isInteger(r.exit))) return null;
  return f as JudgeFacts;
}

function Facts({ facts }: { facts: JudgeFacts | null }) {
  if (!facts) return <p className="pub-note" data-facts="unavailable">Build: facts unavailable, so no numbers are shown.</p>;
  return (
    <div data-facts="ok">
      <h3>What is in <code>.kiro/</code></h3>
      <ul className="pub-counts">
        {COUNT_KEYS.map((k) => <li key={k}>{facts.counts[k]} {k}</li>)}
      </ul>
      <h3>The quality gate</h3>
      <p>{facts.gate.ranAt ? `Gate: last recorded ${facts.gate.ranAt}.` : "Gate: not run (no recorded run)."} A command with no recorded result says not run.</p>
      <ul className="pub-gate">
        {facts.gate.results.map((r) => (
          <li key={r.command}><code>{r.command}</code>: {r.exit === null ? "not run" : `exit ${r.exit}`}</li>
        ))}
      </ul>
    </div>
  );
}

/** /judges and #judge-drawer (docs/ui/screens.md S13). The facts are passed in, so they are in the prerendered HTML and work offline. */
export function JudgesPage({ facts }: { facts: unknown }) {
  const [open, setOpen] = useState(true);
  const opener = useRef<HTMLButtonElement>(null);
  const checked = readFacts(facts);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      markTourSeen(window.localStorage);
      opener.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    markTourSeen(window.localStorage);
    opener.current?.focus();
  };

  return (
    <PublicShell page="judges" title="The 90-second tour" lede="Four stops in How Auta Killed Dodo, one tap each. Skip any, repeat any, leave at any time.">
      <button ref={opener} type="button" id="btn-judge-tour" className="pub-button" aria-expanded={open} aria-controls="judge-drawer" onClick={() => setOpen((o) => !o)}>
        {open ? "Hide the walkthrough" : "Show the walkthrough"}
      </button>
      <aside id="judge-drawer" className="judge-drawer" aria-label="90-second interactive walkthrough" hidden={!open}>
        <div className="judge-head">
          <h2>90s walkthrough</h2>
          <button type="button" id="close-judge-tour" className="icon-close" aria-label="Close walkthrough" onClick={close}>&times;</button>
        </div>
        <ol className="judge-steps">
          {TOUR_STEPS.map((s) => (
            <li key={s.id}>
              <a className="judge-jump" href={stepHref(s)} onClick={() => markTourSeen(window.localStorage)} data-step={s.id}>{s.label}</a>
            </li>
          ))}
        </ol>
        <a className="judge-skip" href={TOUR_END.href} onClick={() => markTourSeen(window.localStorage)}>Skip the tour and open the shelf</a>
      </aside>

      <section aria-labelledby="facts">
        <h2 id="facts">How it is built</h2>
        <Facts facts={checked} />
      </section>

      <section aria-labelledby="end" className="pub-end">
        <h2 id="end">{TOUR_END.sentence}</h2>
        <p>Free to read, with no account. A tale marked Coming is not ready yet. {TOUR_END.stretchNote}</p>
        <ul className="pub-links" aria-label="Free tales">
          {TOUR_END.freeTales.map((t) => {
            const read = landingFor(t.id)?.readHref ?? null;
            return (
              <li key={t.id} data-free-tale={t.id}>
                {read ? <a href={read}>{t.title}</a> : <span>{t.title} (Coming)</span>}
              </li>
            );
          })}
        </ul>
        <a className="pub-button" href={TOUR_END.href}>{TOUR_END.linkLabel}</a>
      </section>
    </PublicShell>
  );
}
