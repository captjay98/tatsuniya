import { useEffect, useRef } from "react";
import { NIGHT } from "../../content/marketing/night";
import { NAV_LINKS } from "./MarketingLayout";

// Home without a header bar (owner ruling 27 Nov 2026, docs/spec-issues.md "Home without a header bar"; tests/unit/HomeNightHeadTest.ts,
// tests/e2e/home-night-head.spec.ts). The hero opens on two ember eyes and the storyteller's call alone. The eyes are a <details>, so
// the five page links work with no script, and two more pairs wait in the dark (CSS alone, live hero only). Everything that needs
// script (Escape with focus back on the eyes, closing when focus or a tap leaves the menu, the eyes turning, shutting from the lamp, the
// other pairs hiding and being shut by a movement) is night-watch.ts, fetched on the first input or the first opening of the menu, so the
// home page's first load stays inside its size limit.

const INPUTS = ["pointermove", "pointerdown", "keydown", "touchstart", "wheel"] as const;

export function NightHead() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const load = () => import("./night-watch");
    const first = (e: Event) => {
      if (document.getElementById("hero-stage")?.dataset.live !== "true") return; // Calm, Gentle, Reduced Motion: nothing moves
      for (const t of INPUTS) document.removeEventListener(t, first);
      const p = e as PointerEvent;
      load().then((m) => m.arm(p.clientX, p.clientY)).catch(() => { /* the menu works without it */ });
    };
    const opened = () => { if (d.open) load().then((m) => m.menu(d)).catch(() => { /* the menu works without it */ }); };
    for (const t of INPUTS) document.addEventListener(t, first, { passive: true });
    d.addEventListener("toggle", opened);
    return () => {
      for (const t of INPUTS) document.removeEventListener(t, first);
      d.removeEventListener("toggle", opened);
    };
  }, []);

  return (
    <header className="mkt-night">
      <div className="mkt-night-inner">
        <p className="mkt-night-say"><span className="mkt-night-call" lang="ha">{NIGHT.call}</span></p>
        <details className="mkt-eyes" ref={ref}>
          <summary className="mkt-eyes-summary">
            <span className="mkt-eyes-pair" aria-hidden="true"><span className="mkt-eye" /><span className="mkt-eye" /></span>
            <span className="mkt-sr">{NIGHT.eyesLabel}</span>
            <span className="mkt-eyes-cue" aria-hidden="true">{NIGHT.eyesCue}</span>
          </summary>
          <nav aria-label="Pages" className="mkt-eyes-sheet">
            <ul>{NAV_LINKS.filter((l) => l.built).map((l) => <li key={l.key}><a href={l.href}>{l.label}</a></li>)}</ul>
          </nav>
        </details>
      </div>
      <div className="mkt-watchers is-wait" aria-hidden="true">
        <span className="mkt-watch" data-w="1"><span className="mkt-eye" /><span className="mkt-eye" /></span>
        <span className="mkt-watch" data-w="2"><span className="mkt-eye" /><span className="mkt-eye" /></span>
      </div>
    </header>
  );
}
