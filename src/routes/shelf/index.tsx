import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES } from "../../lib/marketing/seo";
import { useEffect, useState } from "react";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/shelf.css";
import { FILTERS, badgeFor, bannerCandidate, comingEntries, freeCount, groupByTier, launchCount, type ShelfFilter } from "../../lib/library";
import { FRIGHT_LABEL, SHELF_ENTRIES, creditLine, type ShelfCard } from "../../lib/shelf-data";
import type { Progress, Settings } from "../../lib/storage";
import { loadStorage, loadClearData } from "../../lib/storage-lazy";
import { peekProgress, peekShelfSettings } from "../../lib/shelf-peek";
import { SettingsSheet } from "../../lib/ui/SettingsSheet";
import { PackControls } from "../../lib/ui/PackControls";

// The Edition Shelf (docs/ui/screens.md S1, LIB 2.1 and 2.2 and 2.3). Prerendered: every card is in the server HTML, so a
// reader with JavaScript off sees the list. The filter, Family Mode and the Continue banner come from local stores after mount.
export const Route = createFileRoute("/shelf/")({
  component: Shelf,
  head: () => seoHead(SEO_PAGES["/shelf"]!, undefined, "/shelf"),
});

const READABLE = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.provenanceLabel !== "Coming").map((e) => e.slug);

function Card({ e }: { e: ShelfCard }) {
  const badge = badgeFor(e);
  const canRead = badge.readable && e.provenanceLabel !== "Coming";
  return (
    <li className={`shelf-card${badge.readable ? "" : " is-coming"}`} data-tale={e.slug}>
      <h3>{badge.readable ? <a href={`/tales/${e.slug}`}>{e.title.en}</a> : e.title.en}</h3>
      {e.title.ha !== "" && <p className="shelf-ha" lang="ha">{e.title.ha}</p>}
      <p className="shelf-source">{creditLine(e)} · {e.minutes} min</p>
      <ul className="shelf-badges">
        <li className="shelf-badge" data-fright-badge>{FRIGHT_LABEL[e.frightLevel]}</li>
        <li className={`shelf-badge${badge.status.startsWith("Coming") ? " is-coming" : ""}`} data-status-badge>{badge.status}</li>
        {canRead && <li className="shelf-badge" data-audio-badge>{badge.audio}</li>}
        {badge.free && <li className="shelf-badge is-free" data-free-marker>Free</li>}
      </ul>
      {canRead && <PackControls slug={e.slug} />}
      {canRead && <a className="shelf-read" href={`/tales/${e.slug}/read`}>Read</a>}
    </li>
  );
}

function Shelf() {
  const [filter, setFilter] = useState<ShelfFilter>("All");
  const [family, setFamily] = useState(false);
  const [prog, setProg] = useState<Progress | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [cleared, setCleared] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  // Preferences and progress come from the stores after mount. Storage failing means defaults and no banner.
  useEffect(() => {
    let live = true;
    setReady(true); // hydrated: the controls now work (tests and assistive tech can rely on this marker)
    // Read without the schema library (shelf-peek.ts): it loads on the first action, never with the page (MKT-R13.2).
    void peekShelfSettings().then((s) => {
      if (!live) return;
      if (s.filter && (FILTERS as readonly string[]).includes(s.filter)) setFilter(s.filter);
      if (typeof s.familyMode === "boolean") setFamily(s.familyMode);
    }, () => undefined);
    void peekProgress().then((p) => { if (live && p) setProg(p); }, () => undefined);
    return () => { live = false; };
  }, []);

  const save = (patch: Partial<Settings>) => {
    setSaveFailed(false);
    void loadStorage().then((s) => s.update("settings", (cur) => ({ ...cur, ...patch }))).then((r) => { if (!r.ok) setSaveFailed(true); }, () => setSaveFailed(true));
  };
  const pickFilter = (f: ShelfFilter) => { setFilter(f); save({ filter: f }); };
  const toggleFamily = () => { const next = !family; setFamily(next); save({ familyMode: next }); };

  const groups = groupByTier(SHELF_ENTRIES, family, filter).filter((g) => g.entries.length > 0);
  const coming = filter === "All" ? comingEntries(SHELF_ENTRIES).filter((e) => !family || e.frightLevel !== "full-dark") : [];
  const none = groups.length === 0 && coming.length === 0;
  // The banner follows Family Mode (LIB-R1.4): a full-dark tale is never offered while it is on.
  const cont = prog ? bannerCandidate(prog, SHELF_ENTRIES, READABLE, family) : null;
  const contTale = cont ? SHELF_ENTRIES.find((e) => e.slug === cont.slug) : undefined;

  const doClear = async () => {
    const [{ clearMyData, browserHandles }, storage] = await Promise.all([loadClearData(), loadStorage()]);
    const r = await clearMyData({ storage, ...browserHandles() });
    setConfirmClear(false);
    setProg(null);
    setFilter("All");
    setFamily(false);
    setCleared(r.ok ? "Your data on this device is cleared." : "Some data could not be cleared. Try again, or clear this site's data in your browser.");
  };

  return (
    <div className="shelf" data-ready={ready ? "true" : undefined}>
      <a className="shelf-skip" href="#main">Skip to content</a>
      <header className="shelf-head">
        <a className="shelf-brand" href="/">Tatsuniya</a>
        <div className="shelf-head-actions">
          <SettingsSheet />
          <a className="shelf-pill" href="/judges">90s Tour</a>
        </div>
      </header>
      <main id="main">
        <h1>Tonight's tales</h1>
        <p className="shelf-lede">Hausa night tales from 1913 and 1914, with the printed page beside the text.</p>
        <p className="shelf-count">
          {launchCount(SHELF_ENTRIES) === 7 ? "Seven tales, with more to come" : `${launchCount(SHELF_ENTRIES)} tales, with more to come`}
          {" · "}
          <span data-free-count>Free: {freeCount(SHELF_ENTRIES)} of {launchCount(SHELF_ENTRIES)} tales</span>
        </p>

        {cont && contTale && (
          <section className="shelf-continue" data-continue aria-label="Continue tonight">
            <p><strong>Continue tonight:</strong> {contTale.title.en}, beat {cont.beatIdx + 1}</p>
            <a className="shelf-read" href={`/tales/${cont.slug}/read`}>Continue</a>
          </section>
        )}

        <div className="shelf-controls">
          {FILTERS.map((f) => (
            <button key={f} type="button" className="shelf-filter" data-filter={f} aria-pressed={filter === f} onClick={() => pickFilter(f)}>{f}</button>
          ))}
          <button type="button" role="switch" className="shelf-switch" aria-checked={family} onClick={toggleFamily}>Family Mode</button>
        </div>

        {groups.map((g) => (
          <section className="shelf-tier" key={g.night} aria-label={g.label}>
            <h2>{g.label}</h2>
            <ul className="shelf-list">{g.entries.map((e) => <Card key={e.slug} e={e} />)}</ul>
          </section>
        ))}

        {coming.length > 0 && (
          <section className="shelf-tier" aria-label="Coming">
            <h2>Coming</h2>
            <ul className="shelf-list">{coming.map((e) => <Card key={e.slug} e={e} />)}</ul>
          </section>
        )}

        {none && <p className="shelf-empty" role="status">No tales match; turn off Family Mode.</p>}

        <p className="shelf-note">Tales are listed as they are built. A tale marked Coming has no reader yet.</p>

        <div>
          {!confirmClear && <button type="button" className="shelf-clear" data-clear-data onClick={() => { setCleared(null); setConfirmClear(true); }}>Clear my data</button>}
          {confirmClear && (
            <div role="alertdialog" aria-label="Clear my data" data-clear-confirm>
              <p>This removes your progress, saved words, bookmarks, settings and downloaded tales from this device.</p>
              <button type="button" className="shelf-clear" data-clear-yes onClick={() => void doClear()}>Clear now</button>{" "}
              <button type="button" className="shelf-filter" onClick={() => setConfirmClear(false)}>Keep my data</button>
            </div>
          )}
          {cleared && <p className="shelf-status" role="status" data-clear-status>{cleared}</p>}
          {/* Review S-2 (UI-12): the live region is always in the page; only its text changes, so the failure is announced. */}
          <p className="shelf-status" role="status" data-save-status data-save-failed={saveFailed ? "true" : undefined}>{saveFailed ? "Could not save this choice. It applies until you leave this page." : ""}</p>
        </div>
      </main>
      <footer className="shelf-foot">
        <p className="shelf-note"><a href="/sources">About and sources</a> <a href="/how-its-made">How it is made</a> <a href="/faq">FAQ</a> <a href="/pricing">Pricing</a></p>
      </footer>
    </div>
  );
}
