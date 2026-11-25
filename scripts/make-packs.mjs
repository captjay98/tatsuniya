// Usage: node scripts/make-packs.mjs   Writes public/data/packs.json (LIB 4.1). Exit 0 written, 2 a file a tale names is missing.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPacks, writePacks } from "./lib/make-packs.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try {
  writePacks(root);
  const { packs } = buildPacks(root, { warn() {} });
  for (const [slug, p] of Object.entries(packs)) console.log(`make-packs: ${slug} ${p.files.length} files, ${p.bytes} bytes`);
} catch (e) {
  console.error(`make-packs: ${e instanceof Error ? e.message : e}`);
  process.exit(2);
}
