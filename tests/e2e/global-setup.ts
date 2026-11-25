// Snapshot of the built output for the specs that serve dist/client as plain files (TE-7). zero-errors.spec.ts runs a bare
// `vite build` in its beforeAll, which empties dist/ while other workers read it; those readers saw "no h1" mid-run. The copy is
// taken once, before any worker starts, from the build `npm run verify` (or the developer) made; the readers use
// process.env.TATSU_DIST_SNAPSHOT. With no build there is no snapshot and each reader fails loudly ("run npm run build"), never skips.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export default function globalSetup(): () => void {
  const src = path.resolve("dist/client");
  if (!fs.existsSync(path.join(src, "index.html"))) return () => undefined;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tatsuniya-dist-"));
  fs.cpSync(src, dir, { recursive: true });
  process.env.TATSU_DIST_SNAPSHOT = dir;
  return () => fs.rmSync(dir, { recursive: true, force: true });
}
