// LIB 4.1 (LIB-R6.4, LIB-R8.1; docs/interfaces.md section 7.2): public/data/packs.json, one pack per tale.
// The file list of a tale comes from listPackFiles (the same list the budget check sizes); no limit is held here, the
// limits are judged by scripts/bundle-budget.mjs from config/pack.json. Lazy is true for sprite, shader and clip files.
import fs from "node:fs";
import path from "node:path";
import { listPackFiles } from "./pack-budget.mjs";

const LAZY_KINDS = new Set(["sprite", "shader", "clip"]);

/**
 * @param {string} root repo root
 * @returns {{ schemaVersion: 1, packs: Record<string, { bytes: number, files: { url: string, bytes: number, kind: string, lazy: boolean }[] }> }}
 */
export function buildPacks(root) {
  const dir = path.join(root, "public/data/tales");
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").sort() : [];
  /** @type {Record<string, any>} */
  const packs = {};
  for (const name of names) {
    const tale = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    const slug = tale.slug ?? name.replace(/\.json$/, "");
    const { files, missing } = listPackFiles({ ...tale, slug }, root);
    if (missing.length) throw new Error(`pack ${slug}: named in the tale but not on disk: ${missing.join(", ")}`);
    // A clip counts at its declared size in the budget check before it is rendered, but a pack that lists it would always end partial.
    const absent = files.filter((f) => !fs.existsSync(path.join(root, f.path)));
    if (absent.length) throw new Error(`pack ${slug}: listed but not on disk: ${absent.map((f) => f.path.replace(/^public\//, "")).join(", ")}`);
    const list = files
      .map((f) => ({ url: `/${f.path.replace(/^public\//, "")}`, bytes: f.bytes, kind: f.kind, lazy: LAZY_KINDS.has(f.kind) }))
      .sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));
    packs[slug] = { bytes: list.reduce((n, f) => n + f.bytes, 0), files: list };
  }
  return { schemaVersion: 1, packs };
}

/** Write public/data/packs.json (stable key order, trailing newline) and return its path. */
export function writePacks(root) {
  const file = path.join(root, "public/data/packs.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(buildPacks(root), null, 2)}\n`);
  return file;
}
