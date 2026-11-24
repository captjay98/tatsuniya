// TATSU-R1.4, TATSU-R6.6, TATSU-P4 (task 1.5): one scanner for "no request leaves the origin", shared by
// verify-tales, the no-external-requests hook rule and the e2e check. Navigation links stay allowed.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { findExternalRequests, scanTree } from "../lib/external-requests.mjs";

const kinds = (text, target = "src/x.tsx") => findExternalRequests(text, { target }).map((v) => v.kind);

test("same-origin and relative references are clean", () => {
  const ok = [
    `<img src="/art/a.avif">`, `<script src="./a.js"></script>`, `<link rel="stylesheet" href="/app.css">`,
    `fetch("/api/waitlist")`, `a{background:url(/fonts/a.woff2)}`, `@import "./b.css";`, `import x from "./x.js";`,
    `<svg xmlns="http://www.w3.org/2000/svg"></svg>`, `<a href="https://archive.org/details/x">source</a>`,
  ];
  for (const t of ok) assert.deepEqual(kinds(t), [], t);
});

test("loading elements with a remote src are found", () => {
  assert.deepEqual(kinds(`<script src="https://cdn.example.com/a.js"></script>`), ["<script>"]);
  assert.deepEqual(kinds(`<img src='//img.example.com/a.png'>`), ["<img>"]);
  assert.deepEqual(kinds(`<iframe src="https://x.example/"></iframe>`), ["<iframe>"]);
  assert.deepEqual(kinds(`<audio src="http://x.example/a.opus">`), ["<audio>"]);
});

test("a remote link href is found, a remote anchor href is not", () => {
  assert.deepEqual(kinds(`<link rel="preconnect" href="https://fonts.gstatic.com">`).includes("<link>"), true);
  assert.deepEqual(kinds(`<a href="https://example.com">x</a>`), []);
});

test("CSS url() and @import with a remote host are found", () => {
  assert.deepEqual(kinds(`a{background:url("https://x.example/a.png")}`), ["css url()"]);
  // `@import url(...)` is one outbound request; the url() and @import patterns both see it, as in the hook.
  assert.ok(kinds(`@import "https://x.example/a.css";`).includes("@import"));
  assert.ok(kinds(`@import url(https://x.example/a.css);`).includes("@import"));
});

test("network calls and connections with a literal remote URL are found", () => {
  assert.deepEqual(kinds(`fetch("https://api.example.com/x")`), ["network call"]);
  assert.deepEqual(kinds("axios.get(`https://api.example.com/x`)"), ["network call"]);
  assert.deepEqual(kinds(`navigator.sendBeacon("https://t.example/c")`), ["network call"]);
  assert.deepEqual(kinds(`new WebSocket("wss://x.example/s")`), ["connection"]);
  assert.deepEqual(kinds(`new EventSource("https://x.example/s")`), ["connection"]);
});

test("remote module imports and third-party hosts are found", () => {
  assert.ok(kinds(`import x from "https://esm.sh/x"`).includes("module import"));
  assert.ok(kinds(`const u = "fonts.googleapis.com/css"`).includes("third-party host"));
});

test("only src/server may name the configured speech provider hosts", () => {
  const t = `fetch("https://generativelanguage.googleapis.com/v1beta/x")`;
  assert.deepEqual(kinds(t, "src/server/speech.ts"), []);
  assert.deepEqual(kinds(t, "src/lib/speech.ts"), ["network call"]);
  assert.deepEqual(kinds(`fetch("https://evil.example/x")`, "src/server/speech.ts"), ["network call"]);
});

test("each fault carries the url and a message that names the fix", () => {
  const [v] = findExternalRequests(`fetch("https://api.example.com/x")`, { target: "src/a.ts" });
  assert.equal(v.url, "https://api.example.com/x");
  assert.match(v.message, /another origin/);
});

test("the same fault is reported once", () => {
  assert.equal(findExternalRequests(`fetch("https://a.example/x"); fetch("https://a.example/x")`, { target: "src/a.ts" }).length, 1);
});

test("scanTree reports file and kind, skips other extensions, and is clean on a clean tree", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ext-"));
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.mkdirSync(path.join(root, "public"), { recursive: true });
  fs.writeFileSync(path.join(root, "src", "ok.ts"), `fetch("/api/x")`);
  fs.writeFileSync(path.join(root, "src", "bad.ts"), `fetch("https://api.example.com/x")`);
  fs.writeFileSync(path.join(root, "public", "notes.txt"), `fetch("https://api.example.com/x")`);
  const r = scanTree(root, ["src", "public"]);
  assert.equal(r.ok, false);
  assert.deepEqual(r.faults.map((f) => f.file), ["src/bad.ts"]);
  fs.rmSync(path.join(root, "src", "bad.ts"));
  assert.deepEqual(scanTree(root, ["src", "public"]), { ok: true, faults: [] });
});

test("scanTree on a missing directory is not a silent pass", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ext-"));
  const r = scanTree(root, ["src"]);
  assert.equal(r.ok, true);
  assert.deepEqual(r.missing, ["src"]);
});

test("the repository's own src and public carry no outbound request", () => {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
  const r = scanTree(root, ["src", "public"]);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
});

test("the hook rule and this scanner name the same third-party hosts", () => {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
  const hook = fs.readFileSync(path.join(root, ".kiro/hooks/scripts/no-external-requests.mjs"), "utf8");
  const lib = fs.readFileSync(path.join(root, "scripts/lib/external-requests.mjs"), "utf8");
  for (const host of ["fonts.(?:googleapis|gstatic).com", "use.typekit.net", "cdn.jsdelivr.net", "unpkg.com", "esm.sh", "cdn.skypack.dev", "cdnjs.cloudflare.com"]) {
    const needle = host.replace(/\./g, "\\.");
    assert.ok(hook.includes(needle) === lib.includes(needle), `${host}: hook and scanner differ`);
  }
});
