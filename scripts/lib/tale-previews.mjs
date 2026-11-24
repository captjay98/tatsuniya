// MKT 6.3 (MKT-R5.2). The spoiler-free preview of each compiled tale: the plate of beat 1's own scene and beat 1's two lines, copied from
// public/data/tales/<slug>.json. Nothing is written by hand; tests/unit/TalePreviewPageTest.ts fails if src/lib/marketing/tale-previews.json drifts.
import fs from "node:fs";
import path from "node:path";

/** @param {string} root repo root @returns {Record<string, {plate: {avif: string, webp: string, alt: string, scene: string}, firstBeat: {ha: string, en: string, page: string}, review: {status: string, by: string | null}}>} */
export function buildPreviews(root) {
  const dir = path.join(root, "public/data/tales");
  const out = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    let t;
    try { t = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { continue; }
    if (!t || !t.slug || !Array.isArray(t.beats) || !t.beats.length || !t.scenes) continue; // not a compiled tale (index, packs, fright ...)
    const b = t.beats[0];
    const s = t.scenes[b.sceneId];
    if (!s) continue;
    out[t.slug] = {
      plate: { avif: s.src, webp: s.src.replace(/\.avif$/, ".webp"), alt: s.alt, scene: b.sceneId, brief: s.brief ?? null },
      firstBeat: { ha: b.ha, en: b.en, page: b.sourcePage },
      review: { status: t.review?.status ?? "unknown", by: t.review?.by ?? null },
    };
  }
  return out;
}
