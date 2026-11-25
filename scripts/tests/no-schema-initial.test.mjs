// MKT 7.4 follow-up (conductor ruling under D39, 25 Nov 2026). The schema library (zod) is loaded only when the visitor acts
// (opens or changes a setting, presses Download, clears data), never in the initial JS of /shelf or a tale landing page.
// Reads the real build (run npm run build first); a missing build fails, never skips (TE-5).
// Run: node --test scripts/tests/no-schema-initial.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { measureSite } from "../marketing-budget.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dist = path.join(root, "dist");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));
// zod's own issue codes: present in any chunk that carries the library.
const ZOD = /invalid_type|too_small|invalid_union/;

test("the shelf and every tale landing page load no schema code before the visitor acts", () => {
  assert.ok(fs.existsSync(path.join(dist, "client/index.html")), "dist/client/index.html is missing: run npm run build first");
  const m = measureSite(dist, cfg);
  const targets = m.routes.filter((r) => r.route === "/shelf" || /^\/tales\/[a-z0-9-]+$/.test(r.route));
  const built = fs.readdirSync(path.join(dist, "client/tales"), { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(dist, "client/tales", d.name, "index.html"))).map((d) => `/tales/${d.name}`);
  assert.ok(built.length > 0, "no built tale landing page");
  assert.ok(targets.some((r) => r.route === "/shelf"), "/shelf is not a built route");
  assert.deepEqual(targets.filter((r) => r.route !== "/shelf").map((r) => r.route).sort(), built.sort(), "a built tale page is missing from the measured routes");
  for (const r of targets) {
    const withSchema = r.jsFiles.filter((f) => ZOD.test(fs.readFileSync(path.join(dist, "client/assets", f), "utf8")));
    assert.deepEqual(withSchema, [], `${r.route} loads schema code in its initial JS`);
  }
});

test("the settings sheet and the shelf reach storage through a dynamic import only", () => {
  const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
  for (const f of ["src/lib/ui/SettingsSheet.tsx", "src/routes/shelf/index.tsx"]) {
    const src = read(f);
    // A type-only import is erased; a value import of storage (or clear-data, which imports it) pulls zod into the page.
    assert.doesNotMatch(src, /^import \{(?![^}]*\btype\b[^}]*\}$)[^}]*\} from "[./]+\/(lib\/)?storage";?$/m, `${f} imports storage values statically`);
    assert.doesNotMatch(src, /^import (?!type)[^\n]*from "[./]+(\/lib)?\/storage";?$/m, `${f} imports storage values statically`);
    assert.doesNotMatch(src, /^import (?!type)[^\n]*from "[./]+(\/lib)?\/clear-data";?$/m, `${f} imports clear-data statically`);
  }
});
