import { useEffect, useState } from "react";
import "../../styles/settings.css";
import { clipBytesOf, download, packCacheName, remove, state, type PackState } from "../packs";
import { packControlView } from "../pack-view";
import { askBeforeClips } from "../lazy-plan";

// Pack state in text and one Download / Remove button (LIB-R6, LIB-R9.3). Prerendered as "Not downloaded"; the real state
// is read in the page after mount. Storage or Cache API failing leaves the text as it is.
// With data saving on and clips in the pack, Download first asks about the moving pictures (LIB-R8.4); nothing starts until an answer.
export function PackControls({ slug }: { slug: string }) {
  const [st, setSt] = useState<PackState>({ kind: "not-downloaded" });
  const [asking, setAsking] = useState(false);

  // The pack list (/data/packs.json) is read only when this tale already has a cache, or when the reader acts, so a page
  // that has nothing downloaded makes no request for it (and logs no 404 while no list is published yet).
  useEffect(() => {
    let live = true;
    const known = async () => {
      try { return typeof caches !== "undefined" && (await caches.keys()).includes(packCacheName(slug)); } catch { return false; }
    };
    void known().then((has) => (has ? state(slug) : null)).then((s) => { if (live && s) setSt(s); }).catch(() => undefined);
    return () => { live = false; };
  }, [slug]);

  const v = packControlView(st);
  const start = async (includeClips?: boolean) => {
    setAsking(false);
    setSt({ kind: "downloading", pct: 0 });
    const r = await download(slug, (p) => setSt({ kind: "downloading", pct: p.pct }), undefined, includeClips === undefined ? undefined : { includeClips });
    // A failed or full download keeps its own state (Retry, Not enough space); state() cannot see why it failed.
    if (r === "retry" || r === "no-space") setSt({ kind: r });
    else setSt(await state(slug));
  };
  const act = async () => {
    if (v.action === "remove") {
      await remove(slug);
      setSt(await state(slug));
      return;
    }
    const conn = typeof navigator === "undefined" ? undefined : (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    if (askBeforeClips(conn)) {
      let bytes = 0;
      try { bytes = await clipBytesOf(slug); } catch { bytes = 0; }
      if (bytes > 0) { setAsking(true); return; }
    }
    await start();
  };

  return (
    <div className="pack-controls" data-pack-controls={slug}>
      <span className={`pack-state${st.kind === "ready" || st.kind === "partial" ? " is-ready" : ""}`} role="status" data-pack-state={st.kind}>{v.label}</span>
      {v.action && !asking && <button type="button" className="pack-btn" data-pack-action={v.action} aria-busy={v.busy} onClick={() => void act()}>{v.actionText}</button>}
      {asking && (
        <div className="pack-ask" role="group" aria-labelledby={`pack-ask-${slug}`} data-pack-ask={slug}>
          <p className="pack-note" id={`pack-ask-${slug}`}>Download the moving pictures too? They use more data.</p>
          <button type="button" className="pack-btn" data-pack-clips="yes" onClick={() => void start(true)}>Yes</button>
          <button type="button" className="pack-btn" data-pack-clips="no" onClick={() => void start(false)}>Text and plates only</button>
        </div>
      )}
      {v.note && <p className="pack-note">{v.note}</p>}
    </div>
  );
}
