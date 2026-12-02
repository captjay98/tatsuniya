import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES } from "../../lib/marketing/seo";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/shelf.css";
import "../../styles/marketing.css";
import { FILTERS, badgeFor, bannerCandidate, comingEntries, freeCount, groupByTier, launchCount, type ShelfFilter } from "../../lib/library";
import { FRIGHT_LABEL, SHELF_ENTRIES, creditLine, type ShelfCard } from "../../lib/shelf-data";
import type { Progress, Settings } from "../../lib/storage";
import { loadStorage, loadClearData } from "../../lib/storage-lazy";
import { peekProgress, peekShelfSettings } from "../../lib/shelf-peek";
import { SettingsSheet } from "../../lib/ui/SettingsSheet";
import { PackControls } from "../../lib/ui/PackControls";
import { PageHead } from "../../lib/marketing/MarketingLayout";
import { toRoman } from "../../lib/marketing/FolioStamp";

// The Edition Shelf (docs/ui/screens.md S1, LIB 2.1 and 2.2 and 2.3). Prerendered: every card is in the server HTML, so a
// reader with JavaScript off sees the list. The filter and the Continue banner come from local stores after mount.
export const Route = createFileRoute("/shelf/")({
  component: Shelf,
  head: () => seoHead(SEO_PAGES["/shelf"]!, undefined, "/shelf"),
});

const READABLE = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.provenanceLabel !== "Coming").map((e) => e.slug);

const WATCHERS = [
  { id: "w1", side: "left", top: "24%" },
  { id: "w2", side: "right", top: "41%" },
  { id: "w3", side: "left", top: "63%" },
  { id: "w4", side: "right", top: "81%" },
] as const;

// Haunting chiaroscuro doorway plates for each launch tale (Late Night horror plates lead the shelf).
type DoorwayArt = { avif: string; webp: string; creatureAvif?: string; creatureWebp?: string };
const SHELF_DOORWAYS: Record<string, DoorwayArt> = {
  "auta-dodo": {
    avif: "/art/auta-dodo/town.avif",
    webp: "/art/auta-dodo/town.webp",
  },
  "dodo-magic-door": {
    avif: "/art/dodo-magic-door/door-horror.avif",
    webp: "/art/dodo-magic-door/door-horror.webp",
  },
  "baby-witch-town": {
    avif: "/art/baby-witch-town/s5.avif",
    webp: "/art/baby-witch-town/s5.webp",
  },
  "cheated-death": {
    avif: "/art/cheated-death/s4.avif",
    webp: "/art/cheated-death/s4.webp",
  },
  "water-of-ladi": {
    avif: "/art/water-of-ladi/s3.avif",
    webp: "/art/water-of-ladi/s3.webp",
    creatureAvif: "/art/water-of-ladi/s3-creature.avif",
    creatureWebp: "/art/water-of-ladi/s3-creature.webp",
  },
  "lion-leopard": {
    avif: "/art/lion-leopard/s4.avif",
    webp: "/art/lion-leopard/s4.webp",
    creatureAvif: "/art/lion-leopard/s4-creature.avif",
    creatureWebp: "/art/lion-leopard/s4-creature.webp",
  },
  "gizo-greedy-birds": {
    avif: "/art/gizo-greedy-birds/s2.avif",
    webp: "/art/gizo-greedy-birds/s2.webp",
    creatureAvif: "/art/gizo-greedy-birds/s2-creature.avif",
    creatureWebp: "/art/gizo-greedy-birds/s2-creature.webp",
  },
};

function Card({ e, first = false }: { e: ShelfCard; first?: boolean }) {
  const badge = badgeFor(e);
  const canRead = badge.readable && e.provenanceLabel !== "Coming";
  const door = SHELF_DOORWAYS[e.slug];
  const roman = toRoman(e.source.story);
  const dark = e.frightLevel === "full-dark";
  return (
    <li className={`shelf-card${badge.readable ? "" : " is-coming"}${dark ? " is-dark" : ""}`} data-card data-tale={e.slug}>
      {door && (
        <div className="shelf-door" aria-hidden="true" data-mkt-media="plate" data-mkt-label="AI-assisted art">
          <picture className="shelf-door-bg">
            <source srcSet={door.avif} type="image/avif" />
            <img src={door.webp} alt="" decoding="async" draggable={false} {...(first ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
          </picture>
          {door.creatureWebp && (
            <picture className="shelf-door-creature">
              {door.creatureAvif && <source srcSet={door.creatureAvif} type="image/avif" />}
              <img src={door.creatureWebp} alt="" decoding="async" draggable={false} {...(first ? {} : { loading: "lazy" as const })} />
            </picture>
          )}
          <span className="shelf-door-ember" />
          <span className="shelf-door-arch" />
        </div>
      )}
      <div className="shelf-card-body">
        <span className="shelf-roman" aria-hidden="true">{roman}</span>
        <p className="shelf-folio-kicker" aria-hidden="true">
          Story {roman} · {e.source.collection === "rattray-1913" ? "Rattray 1913" : "Tremearne 1913–14"}
        </p>
        <h3>{badge.readable ? <a href={`/tales/${e.slug}`}>{e.title.en}</a> : e.title.en}</h3>
        {e.title.ha !== "" && <p className="shelf-ha" lang="ha">{e.title.ha}</p>}
        <p className="shelf-source">{creditLine(e)} · {e.minutes} min</p>
        <ul className="shelf-badges">
          <li className="shelf-badge is-fright" data-fright-badge>{FRIGHT_LABEL[e.frightLevel]}</li>
          <li className={`shelf-badge${badge.status.startsWith("Coming") ? " is-coming" : ""}`} data-status-badge>{badge.status}</li>
          {canRead && <li className="shelf-badge" data-audio-badge>{badge.audio}</li>}
          {badge.free && <li className="shelf-badge is-free" data-free-marker>Free</li>}
        </ul>
        {canRead && (
          <div className="shelf-card-actions">
            <a className="shelf-read" href={`/tales/${e.slug}/read`}>Read</a>
            <PackControls slug={e.slug} />
          </div>
        )}
      </div>
    </li>
  );
}

function Shelf() {
  const shelfRef = useRef<HTMLDivElement>(null);
  const wickTimer = useRef<number | null>(null);
  const snapTimers = useRef<Record<string, number>>({});
  const watcherRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [filter, setFilter] = useState<ShelfFilter>("All");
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
    }, () => undefined);
    void peekProgress().then((p) => { if (live && p) setProg(p); }, () => undefined);
    return () => {
      live = false;
      if (wickTimer.current !== null) window.clearTimeout(wickTimer.current);
      for (const id of Object.values(snapTimers.current)) window.clearTimeout(id);
    };
  }, []);

  // Oil-lamp cursor wash + dying wick + peripheral watcher eyes that snap shut when approached.
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = shelfRef.current;
    if (!el || e.pointerType === "touch") return;
    el.style.setProperty("--lx", `${Math.round(e.clientX)}px`);
    el.style.setProperty("--ly", `${Math.round(e.clientY)}px`);
    delete el.dataset.wick;
    if (wickTimer.current !== null) window.clearTimeout(wickTimer.current);
    wickTimer.current = window.setTimeout(() => {
      if (shelfRef.current) shelfRef.current.dataset.wick = "guttering";
    }, 4000);

    for (let i = 0; i < WATCHERS.length; i++) {
      const w = watcherRefs.current[i];
      if (!w || w.dataset.snapped === "true") continue;
      const r = w.getBoundingClientRect();
      if (r.width === 0) continue;
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < 220) {
        w.dataset.snapped = "true";
        const key = WATCHERS[i]!.id;
        window.clearTimeout(snapTimers.current[key]);
        snapTimers.current[key] = window.setTimeout(() => {
          delete w.dataset.snapped;
        }, 4500);
      }
    }
  };

  const save = (patch: Partial<Settings>) => {
    setSaveFailed(false);
    void loadStorage().then((s) => s.update("settings", (cur) => ({ ...cur, ...patch }))).then((r) => { if (!r.ok) setSaveFailed(true); }, () => setSaveFailed(true));
  };
  const pickFilter = (f: ShelfFilter) => { setFilter(f); save({ filter: f }); };

  const groups = groupByTier(SHELF_ENTRIES, filter).filter((g) => g.entries.length > 0);
  const coming = filter === "All" ? comingEntries(SHELF_ENTRIES) : [];
  const none = groups.length === 0 && coming.length === 0;
  const cont = prog ? bannerCandidate(prog, SHELF_ENTRIES, READABLE) : null;
  const contTale = cont ? SHELF_ENTRIES.find((e) => e.slug === cont.slug) : undefined;

  const doClear = async () => {
    const [{ clearMyData, browserHandles }, storage] = await Promise.all([loadClearData(), loadStorage()]);
    const r = await clearMyData({ storage, ...browserHandles() });
    setConfirmClear(false);
    setProg(null);
    setFilter("All");
    setCleared(r.ok ? "Your data on this device is cleared." : "Some data could not be cleared. Try again, or clear this site's data in your browser.");
  };

  return (
    <div
      ref={shelfRef}
      className="shelf"
      data-ready={ready ? "true" : undefined}
      onPointerMove={onPointerMove}
    >
      <span className="shelf-lamp-wash" aria-hidden="true" />
      <div className="shelf-watchers" aria-hidden="true">
        {WATCHERS.map((w, i) => (
          <span
            key={w.id}
            ref={(el) => { watcherRefs.current[i] = el; }}
            className={`shelf-watcher is-${w.side}`}
            style={{ top: w.top }}
          >
            <span className="shelf-watcher-eye" />
            <span className="shelf-watcher-eye" />
          </span>
        ))}
      </div>
      <a className="shelf-skip" href="#main">Skip to content</a>
      {/* Owner, 28 Nov 2026 (review O-1): the shelf wears the night head. Settings and the 90s Tour stay, in a quiet row under the call. */}
      <div className="mkt shelf-night" data-head="own" data-page="inner"><PageHead current="tales" /></div>
      <header className="shelf-head">
        <div className="shelf-head-inner">
          <div className="shelf-head-actions">
            <SettingsSheet />
            <a className="shelf-pill" href="/judges">90s Tour</a>
          </div>
        </div>
      </header>
      <main id="main">
        <div className="shelf-masthead">
          <p className="shelf-kicker" aria-hidden="true">Zaure · Archive of 1913–1914 Night Tales</p>
          <h1>Tonight's tales</h1>
          <p className="shelf-lede">Hausa night tales from 1913 and 1914, with the printed page beside the text.</p>
          <p className="shelf-count">
            {launchCount(SHELF_ENTRIES) === 7 ? "Seven tales, with more to come" : `${launchCount(SHELF_ENTRIES)} tales, with more to come`}
            {" · "}
            <span data-free-count>Free: {freeCount(SHELF_ENTRIES)} of {launchCount(SHELF_ENTRIES)} tales</span>
          </p>
        </div>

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
        </div>

        {groups.map((g, gi) => (
          <section className="shelf-tier" key={g.night} aria-label={g.label}>
            <h2>{g.label}</h2>
            <ul className="shelf-list">{g.entries.map((e, ei) => <Card key={e.slug} e={e} first={gi === 0 && ei === 0} />)}</ul>
          </section>
        ))}

        {coming.length > 0 && (
          <section className="shelf-tier is-coming-tier" aria-label="Coming">
            <h2>Coming</h2>
            <ul className="shelf-list is-coming-list">{coming.map((e) => <Card key={e.slug} e={e} />)}</ul>
          </section>
        )}

        {none && <p className="shelf-empty" role="status">No tales match.</p>}

        <div className="shelf-utility">
          <p className="shelf-note">Tales are listed as they are built. A tale marked Coming has no reader yet.</p>
          <div>
            {!confirmClear && <button type="button" className="shelf-clear" data-clear-data onClick={() => { setCleared(null); setConfirmClear(true); }}>Clear my data</button>}
            {confirmClear && (
              <div className="shelf-confirm" role="alertdialog" aria-label="Clear my data" data-clear-confirm>
                <p>This removes your progress, saved words, bookmarks, settings and downloaded tales from this device.</p>
                <div className="shelf-confirm-actions">
                  <button type="button" className="shelf-clear is-danger" data-clear-yes onClick={() => void doClear()}>Clear now</button>
                  <button type="button" className="shelf-filter" onClick={() => setConfirmClear(false)}>Keep my data</button>
                </div>
              </div>
            )}
            {cleared && <p className="shelf-status" role="status" data-clear-status>{cleared}</p>}
            {/* Review S-2 (UI-12): the live region is always in the page; only its text changes, so the failure is announced. */}
            <p className="shelf-status" role="status" data-save-status data-save-failed={saveFailed ? "true" : undefined}>{saveFailed ? "Could not save this choice. It applies until you leave this page." : ""}</p>
          </div>
        </div>
      </main>
      <footer className="shelf-foot">
        <p className="shelf-note"><a href="/sources">About and sources</a> <a href="/how-its-made">How it is made</a> <a href="/faq">FAQ</a> <a href="/pricing">Pricing</a></p>
        <p className="shelf-note">Plates are AI-assisted art. Hausa shown as Modern Boko draft until a named Hausa reader signs it.</p>
      </footer>
    </div>
  );
}
