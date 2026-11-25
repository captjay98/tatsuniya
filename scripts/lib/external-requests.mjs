// No-outbound-request scanner (TATSU-R1.4, TATSU-R6.6, TATSU-P4). The reader makes no request that leaves its
// own origin and loads no third-party font, script, stylesheet or image. Outbound <a href> links are navigation
// and stay allowed. The same rules as .kiro/hooks/scripts/no-external-requests.mjs; the hook is owner-only, so
// a test pins that the two name the same third-party hosts. Plain JS, no network.
import fs from "node:fs";
import path from "node:path";

const REMOTE = String.raw`(?:https?:)?//(?!www\.w3\.org/)`;
const SERVER_OK = /(?:^|\/)src\/server\//;
const SERVER_HOSTS = /^(?:https?:)?\/\/(?:generativelanguage\.googleapis\.com|api\.spitch\.app)\b/;
const SCANNED = /\.(?:css|scss|html|js|mjs|ts|tsx|jsx|svelte|vue|webmanifest|json)$/;

export function findExternalRequests(text, { target = "" } = {}) {
  const out = [];
  const seen = new Set();
  const add = (kind, url) => {
    if (SERVER_OK.test(target) && SERVER_HOSTS.test(url)) return;
    const id = `${kind}:${url}`;
    if (seen.has(id)) return;
    seen.add(id);
    out.push({ kind, url, message: `makes a ${kind} to ${url.slice(0, 80)}: the reader loads nothing from another origin (self-host it under /fonts, /vendor or /data)` });
  };
  const all = (re, f) => { for (const m of text.matchAll(new RegExp(re, "gi"))) f(m); };
  all(String.raw`<(script|img|iframe|source|audio|video|embed|object|track|input)\b[^>]*?\s(?:src|srcset|poster|data)\s*=\s*["']?(${REMOTE}[^"'\s>]+)`, (m) => add(`<${m[1].toLowerCase()}>`, m[2]));
  // A srcset lists several candidates; any remote one is a request.
  all(String.raw`<(img|source)\b[^>]*?\ssrcset\s*=\s*["']([^"']*)["']`, (m) => {
    for (const cand of (m[2] ?? "").split(",")) {
      const u = cand.trim().split(/\s+/)[0] ?? "";
      if (new RegExp(`^${REMOTE}`, "i").test(u)) add(`<${(m[1] ?? "").toLowerCase()}>`, u);
    }
  });
  all(String.raw`<form\b[^>]*?\saction\s*=\s*["']?(${REMOTE}[^"'\s>]+)`, (m) => add("<form>", m[1] ?? ""));
  // JSON: only asset-typed keys; archive citations (sourceUrl and the like) are links, not requests.
  if (/\.json$/i.test(target)) {
    all(String.raw`"(?:src|srcset|poster|image|img|audio|font|script|stylesheet)"\s*:\s*"(${REMOTE}[^"\s]+)"`, (m) => add("json asset", m[1] ?? ""));
  }
  all(String.raw`<link\b[^>]*?\shref\s*=\s*["']?(${REMOTE}[^"'\s>]+)`, (m) => add("<link>", m[1]));
  all(String.raw`url\(\s*["']?(${REMOTE}[^"')\s]+)`, (m) => add("css url()", m[1]));
  all(String.raw`@import\s+(?:url\(\s*)?["']?(${REMOTE}[^"')\s;]+)`, (m) => add("@import", m[1]));
  all(String.raw`\b(?:fetch|axios(?:\.\w+)?|\$\.(?:get|ajax)|sendBeacon|importScripts|XMLHttpRequest\s*\(\s*\)\s*\.open)\s*\(\s*(?:["'\x60](?:GET|POST)["'\x60]\s*,\s*)?["'\x60](${REMOTE}[^"'\x60\s]+)`, (m) => add("network call", m[1]));
  all(String.raw`new\s+(?:WebSocket|EventSource|Worker|SharedWorker)\s*\(\s*["'\x60]((?:https?:|wss?:)?//(?!www\.w3\.org/)[^"'\x60\s]+)`, (m) => add("connection", m[1]));
  all(String.raw`(?:\bfrom\s+|\bimport\s*\(?\s*)["'](${REMOTE}[^"'\s]+)`, (m) => add("module import", m[1]));
  all(String.raw`fonts\.(?:googleapis|gstatic)\.com|use\.typekit\.net|use\.fontawesome\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|esm\.sh|cdn\.skypack\.dev`, (m) => add("third-party host", m[0]));
  return out;
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (SCANNED.test(e.name)) yield p;
  }
}

// Scan the listed directories under root. A directory that does not exist is reported in `missing`, never
// silently counted as clean evidence.
export function scanTree(root, dirs = ["src", "public", "mocks"], { strict = false } = {}) {
  const faults = [];
  const missing = [];
  for (const d of dirs) {
    const abs = path.join(root, d);
    if (!fs.existsSync(abs)) { missing.push(d); continue; }
    for (const file of walk(abs)) {
      const rel = path.relative(root, file).split(path.sep).join("/");
      for (const v of findExternalRequests(fs.readFileSync(file, "utf8"), { target: rel })) faults.push({ file: rel, ...v });
    }
  }
  const res = { ok: faults.length === 0 && !(strict && missing.length), faults };
  if (missing.length) res.missing = missing;
  return res;
}
