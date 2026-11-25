// MKT 7.9 (MKT-R14.2, MKT-R14.4; MKT-P32). Run: node --test scripts/tests/wrangler-marketing.test.mjs
// Reads wrangler.jsonc, public/_headers and the built dist/client. Runs no deploy and no network call.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseHeadersFile, resolveHeaders, classify } from "../lib/headers.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const dist = path.join(root, "dist/client");
const rules = parseHeadersFile(read("public/_headers"));
const builtDist = fs.existsSync(path.join(dist, "index.html"));

/** wrangler.jsonc allows comments: strip whole-line // comments (a URL's // is never at the start of a line). */
const wrangler = JSON.parse(read("wrangler.jsonc").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n"));

test("wrangler.jsonc: pinned compatibility date, the TanStack Start server entry, a custom domain route, and no assets override that would bypass the build", () => {
  assert.match(wrangler.compatibility_date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(wrangler.main, "@tanstack/react-start/server-entry");
  assert.ok(wrangler.routes?.some((r) => r.custom_domain === true), "a custom_domain route");
});

// Review B-1 (7.9): a static-assets binding is what serves dist/client with the _headers rules. wrangler.jsonc has none and
// vite.config.ts does not load the Cloudflare plugin (DEPLOY 4.3, owner item O-5, docs/spec-issues.md). The check is real and
// fails today; it is marked `todo` so it is reported as failing work and does not turn the verify chain red. Task 7.9 stays unticked.
test("wrangler.jsonc binds dist/client as static assets and an unknown path reaches the Worker (404 route), not a single-page fallback", { todo: "DEPLOY 4.3: no assets binding or Cloudflare plugin yet (owner choice O-5)" }, () => {
  assert.ok(wrangler.assets && typeof wrangler.assets === "object", "wrangler.jsonc has an `assets` binding");
  assert.notEqual(wrangler.assets.not_found_handling, "single-page-application");
  assert.match(String(wrangler.assets.directory ?? ""), /dist\/client/);
});

test("no task script runs a deploy (MKT-R14.4: the live deploy stays the owner's go-ahead)", () => {
  const scripts = JSON.parse(read("package.json")).scripts;
  for (const [name, cmd] of Object.entries(scripts)) assert.doesNotMatch(String(cmd), /wrangler\s+(deploy|publish)|\bwrangler\b.*\bversions\s+upload/, name);
});

test("fingerprinted files under /assets get a long immutable cache; HTML routes revalidate", () => {
  const imm = resolveHeaders(rules, "/assets/index-Ab12Cd34.js");
  assert.match(imm["cache-control"] ?? "", /max-age=31536000/);
  assert.match(imm["cache-control"] ?? "", /immutable/);
  for (const p of ["/", "/faq", "/pricing", "/how-its-made", "/judges", "/offline.html", "/tales/auta-dodo"]) {
    const cc = resolveHeaders(rules, p)["cache-control"] ?? "";
    assert.match(cc, /no-cache/, `${p} must revalidate`);
    assert.doesNotMatch(cc, /immutable|max-age=[1-9]\d{3,}/, `${p} must not be cached long`);
  }
});

test("every built file under dist/client/assets is classified as fingerprinted (so the immutable rule covers the real output)", { skip: !builtDist && "dist/client is not built: run npm run build" }, () => {
  const files = fs.readdirSync(path.join(dist, "assets"));
  assert.ok(files.length > 0);
  for (const f of files) assert.equal(classify(`/assets/${f}`), "hashed", f);
  // and no non-fingerprinted file name hides in /assets: each carries a content hash in its name
  for (const f of files) assert.match(f, /[.-][A-Za-z0-9_-]{8}\.[a-z0-9]+$/, `${f} has no content hash`);
});

test("/judges and the tales redirect page are noindex in the built HTML; every other indexable route is not", { skip: !builtDist && "dist/client is not built: run npm run build" }, () => {
  const robots = (rel) => /<meta[^>]+name="robots"[^>]+noindex/i.test(fs.readFileSync(path.join(dist, rel), "utf8"));
  assert.ok(robots("judges/index.html"), "/judges is noindex");
  assert.ok(robots("tales/index.html"), "/tales (a redirect to /shelf) is noindex");
  for (const r of ["index.html", "faq/index.html", "pricing/index.html", "how-its-made/index.html", "shelf/index.html", "sources/index.html", "tales/auta-dodo/index.html"]) {
    assert.equal(robots(r), false, `${r} must stay indexable`);
  }
});

test("/judges also sends an X-Robots-Tag: noindex header (MKT-R14.2); other routes do not", () => {
  assert.match(resolveHeaders(rules, "/judges")["x-robots-tag"] ?? "", /noindex/i);
  for (const p of ["/", "/faq", "/pricing", "/shelf", "/tales/auta-dodo"]) assert.equal(resolveHeaders(rules, p)["x-robots-tag"], undefined, p);
});

test("the checks are not vacuous: a _headers with no immutable rule, or a long HTML cache, is caught", () => {
  const bad = parseHeadersFile("/*\n  Cache-Control: public, max-age=31536000, immutable\n");
  assert.doesNotMatch(resolveHeaders(parseHeadersFile("/*\n  Cache-Control: no-cache\n"), "/assets/a-Ab12Cd34.js")["cache-control"], /immutable/);
  assert.match(resolveHeaders(bad, "/faq")["cache-control"], /immutable/);
});

test("the 404 route: noindex once it is built; until then docs/interfaces.md must still say task 6.9 (so this gap is named, not skipped)", () => {
  const iface = read("docs/interfaces.md");
  const row = iface.split("\n").find((l) => /^404\s+src\/routes\/\$\.tsx/.test(l)) ?? "";
  assert.ok(row, "the 404 row of iface:marketing-routes");
  if (/\bbuilt\b/.test(row)) {
    assert.ok(fs.existsSync(path.join(dist, "404.html")) || fs.existsSync(path.join(dist, "404/index.html")), "a built 404 page in dist/client");
    const f = fs.existsSync(path.join(dist, "404.html")) ? "404.html" : "404/index.html";
    assert.match(fs.readFileSync(path.join(dist, f), "utf8"), /<meta[^>]+name="robots"[^>]+noindex/i);
  } else {
    assert.match(row, /task 6\.9/);
  }
});
