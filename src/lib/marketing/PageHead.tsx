import { useEffect, useRef } from "react";
import { NIGHT } from "../../content/marketing/night";
import { NAV_LINKS, type NavKey } from "./nav";

/**
 * The header of every marketing page except home (owner, 28 Nov 2026; home has NightHead). No logo, no bar, no buttons: the call opens
 * the page and two ember eyes in the corner are the menu. A <details>, so the pages open with no script. Escape (focus back on the eyes)
 * and a tap or focus outside close it (UI-12). "Tatsuniya" is the first link inside, so every page has a way home.
 */
export function PageHead({ current }: { current?: NavKey }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // Escape, a tap outside and focus leaving close the menu (UI-12). That code is the same night-watch module the home page uses, fetched
    // the first time the menu opens, so no page pays for it up front (the tale pages have about 60 bytes of script room).
    const opened = () => { if (d.open) import("./night-watch").then((m) => m.menu(d)).catch(() => { /* the menu still opens and closes with no script */ }); };
    d.addEventListener("toggle", opened);
    d.dataset.armed = "true"; // the toggle listener is attached; tests wait for it
    return () => d.removeEventListener("toggle", opened);
  }, []);
  return (
    <header className="mkt-night mkt-night-page">
      <div className="mkt-night-inner">
        <p className="mkt-night-say"><span className="mkt-night-call" lang="ha">{NIGHT.call}</span></p>
        <details className="mkt-eyes" ref={ref}>
          <summary className="mkt-eyes-summary">
            <span className="mkt-eyes-pair" aria-hidden="true"><span className="mkt-eye" /><span className="mkt-eye" /></span>
            <span className="mkt-sr">{NIGHT.eyesLabel}</span>
            <span className="mkt-eyes-cue" aria-hidden="true">{NIGHT.eyesCue}</span>
          </summary>
          <nav aria-label="Pages" className="mkt-eyes-sheet">
            <ul>
              <li><a href="/">Tatsuniya</a></li>
              {NAV_LINKS.filter((l) => l.built).map((l) => <li key={l.key}><a href={l.href} aria-current={current === l.key ? "page" : undefined}>{l.label}</a></li>)}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
