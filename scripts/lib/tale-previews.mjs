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
    const b = t.beats.find((x) => x && x.n === 1) ?? null; // beat n = 1, not whatever is first in the array (review N-d)
    if (!b) continue;
    const s = t.scenes[b.sceneId];
    if (!s) continue;
    // A plate is previewed only when its file ships under public/art/<slug>/ (PL-9, UI-3): a pending plate is null, never drawn or labelled.
    const shipped = typeof s.src === "string" && s.src.startsWith(`art/${t.slug}/`) && fs.existsSync(path.join(root, "public", s.src));
    out[t.slug] = {
      plate: shipped ? { avif: s.src, webp: s.src.replace(/\.avif$/, ".webp"), alt: s.alt, scene: b.sceneId, brief: s.brief ?? null } : null,
      firstBeat: { ha: b.ha, en: b.en, page: b.sourcePage },
      review: { status: t.review?.status ?? "unknown", by: t.review?.by ?? null },
    };
  }
  return out;
}

/** Beat 1's journey for How it's made (owner, 28 Nov 2026), kept out of tale-previews.json so the pages that bundle the previews stay in
 *  budget: the 1913 print line, the page scans, the print-to-modern change list and the proofread record, as on file. */
export function buildJourneys(root) {
  const dir = path.join(root, "public/data/tales");
  const out = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    let t;
    try { t = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { continue; }
    if (!t || !t.slug || !Array.isArray(t.beats) || !t.scenes) continue;
    const b = t.beats.find((x) => x && x.n === 1);
    if (!b) continue;
    out[t.slug] = { print: b.colonial1913 ?? null, scans: scansFor(b), changes: changesFor(root, t.slug, b.n), proofread: proofreadFor(root, t.slug, b.colonial1913) };
  }
  return out;
}

/** The beat's page scans as the reader's Source sheet shows them (Hausa page, then English page), the same image once. */
function scansFor(b) {
  const sp = b.sourceSpread ?? {};
  const all = [{ img: sp.ajamiImg, caption: sp.leftCaption }, { img: sp.textImg, caption: sp.rightCaption }];
  return all.filter((s, i) => s.img && all.findIndex((x) => x.img === s.img) === i);
}

/** The print-to-modern change list of one beat, from corpus/clean/<slug>.boko.md ("<n>: print -> modern; ..."). [] when none is on file. */
function changesFor(root, slug, n) {
  const f = path.join(root, "corpus/clean", `${slug}.boko.md`);
  if (!fs.existsSync(f)) return [];
  const line = fs.readFileSync(f, "utf8").split("\n").find((l) => l.startsWith(`${n}:`));
  if (!line) return [];
  return line.slice(`${n}:`.length).split(";").map((x) => x.trim()).filter((x) => x.includes("->")).map((x) => { const [from, to] = x.split("->").map((y) => y.trim()); return { from, to }; });
}

/** The proofread record of the paragraph holding the beat's print line, from corpus/clean/<slug>.json. null when none is on file. */
function proofreadFor(root, slug, print) {
  const f = path.join(root, "corpus/clean", `${slug}.json`);
  if (!fs.existsSync(f) || !print) return null;
  try {
    const c = JSON.parse(fs.readFileSync(f, "utf8"));
    return (c.paragraphs ?? []).find((p) => typeof p?.colonial1913 === "string" && p.colonial1913.includes(print))?.proofread ?? null;
  } catch { return null; }
}
