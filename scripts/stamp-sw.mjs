// Usage: node scripts/stamp-sw.mjs [dist/client]. Exit 0 stamped, 2 usage or read error. See scripts/lib/stamp-sw.mjs.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stampSw } from "./lib/stamp-sw.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try {
  const r = stampSw({ template: path.join(root, "public/sw.js"), distClient: path.resolve(root, process.argv[2] ?? "dist/client") });
  console.log(`stamp-sw: version ${r.version}, ${r.assets.length} hashed assets`);
} catch (e) {
  console.error(`stamp-sw: ${e.message}`);
  process.exit(2);
}
