import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Hash manifest of the owner-only files: everything under .kiro/hooks (except logs/ and the manifest itself)
 * plus .kiroignore. protect-kiro blocks edits as they are attempted; this is the backstop for the ones it cannot
 * see (a shell command it does not recognise, an editor outside Kiro): stop-gate compares the tree with the
 * manifest at the end of every turn and fails on any difference. The owner refreshes it after an intended edit:
 *   TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write
 */
export const MANIFEST = ".kiro/hooks/manifest.lock";
const EXTRA = [".kiroignore"];

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

function walk(root, rel, out) {
  const dir = path.join(root, rel);
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = `${rel}/${e.name}`;
    if (e.name === ".DS_Store") continue;
    if (e.isDirectory()) {
      if (r === ".kiro/hooks/logs") continue;
      walk(root, r, out);
    } else if (r !== MANIFEST) out.push(r);
  }
}

export function protectedFiles(root) {
  const files = [];
  walk(root, ".kiro/hooks", files);
  for (const f of EXTRA) if (fs.existsSync(path.join(root, f))) files.push(f);
  return files.sort();
}

export function buildManifest(root) {
  const files = {};
  for (const f of protectedFiles(root)) files[f] = sha(fs.readFileSync(path.join(root, f)));
  return { note: "SHA-256 of the owner-only files. Refresh with TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write", files };
}

export function writeManifest(root) {
  fs.writeFileSync(path.join(root, MANIFEST), JSON.stringify(buildManifest(root), null, 2) + "\n");
}

/** @returns {string[]} one line per difference between the tree and the manifest; empty means they match */
export function verifyManifest(root) {
  const file = path.join(root, MANIFEST);
  if (!fs.existsSync(file)) return [`${MANIFEST} is missing: the owner writes it with TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`];
  let want;
  try {
    want = JSON.parse(fs.readFileSync(file, "utf8")).files ?? {};
  } catch {
    return [`${MANIFEST} is not valid JSON`];
  }
  const have = buildManifest(root).files;
  const problems = [];
  for (const f of Object.keys(want)) {
    if (!(f in have)) problems.push(`${f}: missing (was in the manifest)`);
    else if (have[f] !== want[f]) problems.push(`${f}: changed since the manifest was written`);
  }
  for (const f of Object.keys(have)) if (!(f in want)) problems.push(`${f}: added (not in the manifest)`);
  return problems;
}
