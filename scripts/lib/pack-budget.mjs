// CORP 5.3 (CORP-R9.2, CORP-R7.9, CORP-P16): the pack budget of one tale, from the numbers of config/pack.json.
// listPackFiles reads what a tale names; checkPackBudget compares it with the config. No number is held here.
import fs from "node:fs";
import path from "node:path";

/**
 * The files of a tale's pack that can be sized now, with their kind (docs/interfaces.md section 7.2).
 * A file named but not on disk is returned in `missing` and not counted, except a clip, which counts at its
 * declared `bytes` so the clip limits still hold before the clip is rendered.
 * @param {any} tale
 * @param {string} root repo root; files live under root/public
 * @param {{ jsonBytes?: number }} [opts] jsonBytes: the size of the tale JSON when it is not on disk yet (compile)
 * @returns {{ files: { path: string, bytes: number, kind: string }[], missing: string[] }}
 */
export function listPackFiles(tale, root, opts = {}) {
  /** @type {Map<string, { path: string, bytes: number, kind: string }>} */
  const found = new Map();
  const missing = [];
  const size = (rel) => { try { return fs.statSync(path.join(root, "public", rel)).size; } catch { return null; } };
  const add = (rel, kind, declared) => {
    if (typeof rel !== "string" || !rel || found.has(rel)) return;
    const bytes = size(rel);
    if (bytes !== null) found.set(rel, { path: `public/${rel}`, bytes, kind });
    else if (Number.isInteger(declared)) found.set(rel, { path: `public/${rel}`, bytes: declared, kind });
    else if (!missing.includes(rel)) missing.push(rel);
  };

  if (typeof tale?.slug === "string") {
    const rel = `data/tales/${tale.slug}.json`;
    if (Number.isInteger(opts.jsonBytes)) found.set(rel, { path: `public/${rel}`, bytes: opts.jsonBytes, kind: "json" });
    else add(rel, "json");
  }
  for (const s of Object.values(tale?.scenes ?? {})) {
    add(s?.src, "plate");
    for (const l of Array.isArray(s?.layers) ? s.layers : []) add(l?.src, "layer");
    add(s?.atlas?.src, "sprite");
    // An effect ref that is a path names a lazy module file (kind "shader"); a built-in ref (fog) names none.
    for (const e of Array.isArray(s?.effects) ? s.effects : []) if (typeof e?.ref === "string" && e.ref.includes("/")) add(e.ref, "shader");
    for (const c of Array.isArray(s?.clips) ? s.clips : []) {
      add(c?.src, "clip", c?.bytes);
      add(c?.poster, "poster");
    }
  }
  for (const b of Array.isArray(tale?.beats) ? tale.beats : []) {
    add(b?.sourceSpread?.ajamiImg, "scan");
    add(b?.sourceSpread?.textImg, "scan");
    add(b?.audio?.src, "audio");
  }
  return { files: [...found.values()], missing };
}

/**
 * @param {{ path: string, bytes: number, kind: string }[]} files
 * @param {any} cfg a validated config/pack.json
 * @returns {{ key: string, file: string, bytes: number, limit: number, message: string }[]} one entry per failure
 */
export function checkPackBudget(files, cfg) {
  const out = [];
  const fail = (key, file, bytes, limit, what) => out.push({ key, file, bytes, limit, message: `${file}: ${what} is ${bytes}, over the limit ${limit} (${key} in config/pack.json)` });

  const total = files.reduce((n, f) => n + f.bytes, 0);
  if (total > cfg.maxBytes) fail("maxBytes", `pack of ${files.length} file(s)`, total, cfg.maxBytes, "the pack sum in bytes");
  for (const f of files) {
    if (f.kind === "plate" && f.bytes > cfg.plateTargetBytes) fail("plateTargetBytes", f.path, f.bytes, cfg.plateTargetBytes, "the plate in bytes");
    if (f.kind === "scan" && f.bytes > cfg.scanMaxBytes) fail("scanMaxBytes", f.path, f.bytes, cfg.scanMaxBytes, "the page scan in bytes");
    if (f.kind === "clip" && f.bytes > cfg.clipMaxBytes) fail("clipMaxBytes", f.path, f.bytes, cfg.clipMaxBytes, "the clip in bytes");
  }
  const clips = files.filter((f) => f.kind === "clip");
  if (clips.length > cfg.clipsPerTaleMax) fail("clipsPerTaleMax", `${clips.length} clip(s)`, clips.length, cfg.clipsPerTaleMax, "the clip count");
  const clipTotal = clips.reduce((n, f) => n + f.bytes, 0);
  if (clipTotal > cfg.clipBytesPerTaleMax) fail("clipBytesPerTaleMax", `${clips.length} clip(s)`, clipTotal, cfg.clipBytesPerTaleMax, "the clip total in bytes");
  return out;
}
