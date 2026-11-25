import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import "../../../../styles/fonts.css";
import "../../../../styles/tokens.css";
import "../../../../stage/reader.css";
import "../../../../stage/reader-phone.css";
// Class packet print styles (review S1): #packet-dialog lives in this route's stage markup.
import "../../../../styles/print.css";
import { mountStage } from "../../../../stage/stage.js";
import { browserStorage } from "../../../../lib/storage";
import { recordProgress, resumePoint, type ProgressPatch } from "../../../../lib/progress";
import { readerSettings } from "../../../../lib/reader-settings";
import { landingFor } from "../../../../lib/shelf-data";
import { download } from "../../../../lib/packs";
import { createReportClient, sendViaServerFn } from "../../../../lib/report-client";
import "../../../../styles/settings.css";

// Client-only reader island (READ-R1.5, READ-R8.1). React renders one empty host element and never renders, diffs
// or re-renders anything inside it: mountStage inserts the ported stage markup once and returns destroy().
export const Route = createFileRoute("/tales/$slug/read/")({
  ssr: false,
  component: Reader,
});

// The compiled tale (public/data/tales/<slug>.json, written by scripts/compile-tales.mjs). A tale that has not been
// compiled has no file there and the reader says it is not ready. auta-dodo is a "Modern Boko draft": needsNativeReview
// is true and no beat has audio. (V-1: the reader used to load the 6-beat mock demo, public/demo/.)
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const taleUrl = (slug: string): string | null => (SLUG.test(slug) && landingFor(slug)?.readHref ? `/data/tales/${slug}.json` : null);

type Handle = { destroy(): void; on(type: string, fn: (e: Record<string, unknown>) => void): () => void };
class NetworkFailure extends Error {}

function Reader() {
  const { slug } = Route.useParams();
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error" | "not-downloaded">("loading");
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);

  // F-2 (LIB-R7.2): the Download action appears when the connection returns, and goes when it drops.
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    const url = taleUrl(slug);
    if (!url) {
      setStatus("missing");
      return;
    }
    let handle: Handle | null = null;
    let stopReports = () => {};
    let cancelled = false;
    fetch(url)
      // F-4: only the rejection of this fetch is a network failure (the tale is in no cache and there is no connection).
      .catch(() => { throw new NetworkFailure(); })
      .then((r) => {
        if (r.status === 404) { if (!cancelled) setStatus("missing"); return null; }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(async (tale) => {
        if (!tale || cancelled || !host.current) return;
        // LIB-R2.1, FRIGHT-R3.7: the beat and the Seven Stones count resume from tatsuniya.progress.v2 (docs/interfaces.md §8),
        // read through storage.ts (IndexedDB, then localStorage). A failed read means a fresh start; reading goes on.
        const storage = browserStorage();
        const saved = await resumePoint(storage, slug).catch(() => null);
        // B-1: the choices made in the settings sheet (shelf, landing) reach the stage. A failed read passes nothing.
        const stored = await storage.get("settings").catch(() => null);
        const chosen = stored && stored.ok ? readerSettings(stored.value) : {};
        if (cancelled || !host.current) return;
        const initial: { beatIdx?: number; stonesThrown?: number } = {};
        if (saved && saved.beatIdx > 0) initial.beatIdx = saved.beatIdx;
        if (saved?.stonesThrown != null) initial.stonesThrown = saved.stonesThrown;
        const reports = createReportClient({
          storage,
          send: sendViaServerFn(async (body) => {
            const { submitMistakeReport } = await import("../../../../server/functions");
            return submitMistakeReport({ data: body });
          }),
          online: () => navigator.onLine,
          now: () => Date.now(),
        });
        const h = mountStage(host.current, tale, { ...chosen, ...(Object.keys(initial).length ? { initial } : {}), reportSubmit: (b: unknown) => reports.submit(b) }) as Handle;
        handle = h;
        // PACK-R5.3: a report kept offline goes out when the connection returns, and a stuck one is tried again on a timer.
        const retry = (reason: "online" | "tick") => {
          void reports.flush(reason).then((o) => {
            const el = document.getElementById("report-status");
            if (o && el && (o.kind === "sent" || o.kind === "rejected") && document.getElementById("report-dialog")?.hasAttribute("open")) el.textContent = o.message;
          }).catch(() => undefined);
        };
        const onOnline = () => retry("online");
        window.addEventListener("online", onOnline);
        const timer = window.setInterval(() => retry("tick"), 15_000);
        stopReports = () => { window.removeEventListener("online", onOnline); window.clearInterval(timer); };
        retry("online");
        const beatCount = Array.isArray(tale?.beats) ? tale.beats.length : undefined;
        const save = (patch: ProgressPatch) => { void recordProgress(storage, slug, { ...patch, ...(beatCount ? { beatCount } : {}) }, new Date()).catch(() => undefined); };
        h.on("beat", (e) => save({ beatIdx: Number(e.index) || 0 }));
        h.on("level", (e) => save({ frightMode: String(e.to) }));
        // SF-6: the level the tale opened at (the tale's own, or Night on a first run) is stored once on ready, not only on a change.
        h.on("ready", () => {
          const lv = document.documentElement.dataset.fright;
          if (lv) save({ frightMode: lv });
        });
        h.on("stone", (e) => save({ stonesThrown: Number(e.thrown) }));
        h.on("ended", () => save({ completed: true }));
        // PACK-R3.4: the Exam switch inside the reader is kept across reloads, in the same store the settings sheet writes.
        h.on("settings", (e) => {
          const s = (e.settings ?? {}) as { exam?: unknown };
          if (typeof s.exam === "boolean") { const exam = s.exam; void storage.update("settings", (cur) => ({ ...cur, exam })).catch(() => undefined); }
        });
        setStatus("ready");
      })
      .catch((e) => {
        if (!cancelled) setStatus(e instanceof NetworkFailure ? "not-downloaded" : "error");
      });
    return () => {
      cancelled = true;
      stopReports();
      handle?.destroy();
    };
  }, [slug]);

  return (
    <>
      {status === "missing" && (
        <main className="reader-missing">
          <p>This tale is not ready to read yet.</p>
        </main>
      )}
      {status === "not-downloaded" && (
        // LIB-R7.2, screens.md S16: an uncached tale opened offline. The Download action needs the network, so it shows online only.
        <main className="reader-missing" id="reader-not-downloaded">
          <h1>Not downloaded</h1>
          <p>This tale is not on this device yet. {online ? "Download it to read it with no connection." : "Connect to the internet to download it, then you can read it offline."}</p>
          {online && (
            <button type="button" className="pack-btn" id="btn-reader-download" aria-busy={busy} disabled={busy} onClick={() => { setBusy(true); void download(slug).then((r) => { if (r === "ready" || r === "partial") window.location.reload(); else setBusy(false); }).catch(() => setBusy(false)); }}>
              {busy ? "Downloading…" : "Download offline"}
            </button>
          )}
          <p><a href="/shelf">Back to shelf</a></p>
        </main>
      )}
      {status === "error" && (
        <main className="reader-missing">
          <p>The tale could not be loaded.</p>
        </main>
      )}
      <div id="reader-root" ref={host} data-status={status} />
    </>
  );
}
