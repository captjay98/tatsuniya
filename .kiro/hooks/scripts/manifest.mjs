import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest, verifyManifest, writeManifest } from "./manifest-lib.mjs";

// node .kiro/hooks/scripts/manifest.mjs --check   exit 0 if the protected files match the manifest, else 1
// TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write   owner only: record the current hashes
const root = process.env.TATSU_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const mode = process.argv[2];
if (mode === "--write") {
  if (process.env.TATSU_OWNER_EDIT !== "1") {
    process.stderr.write("manifest --write is for the owner only: set TATSU_OWNER_EDIT=1 yourself after reviewing the change. An agent never refreshes the manifest.\n");
    process.exit(3);
  }
  writeManifest(root);
  console.log(`manifest written: ${Object.keys(buildManifest(root).files).length} files`);
} else if (mode === "--check") {
  const problems = verifyManifest(root);
  console.log(problems.length ? problems.join("\n") : `manifest ok: ${Object.keys(buildManifest(root).files).length} protected files match`);
  process.exit(problems.length ? 1 : 0);
} else {
  process.stderr.write("usage: manifest.mjs --check | --write (owner only)\n");
  process.exit(64);
}
