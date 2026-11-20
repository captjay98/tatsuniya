import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * no-external-requests (PreToolUse, src/ and public/). The reader makes no request that leaves its own origin
 * and loads no third-party font, script, stylesheet or image at runtime (docs/product-and-architecture-plan.md,
 * steering tech-and-budgets). Outbound <a href> links are navigation, not requests, and stay allowed.
 * The server-side TTS adapter under src/server/ may name the configured provider host (generativelanguage.googleapis.com or api.spitch.app).
 */
const HOOK = "no-external-requests";
const REMOTE = String.raw`(?:https?:)?//(?!www\.w3\.org/)`;
const SERVER_OK = /(?:^|\/)src\/server\//;

function violations(text, target) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  const hostOk = (url) => SERVER_OK.test(target) && /^(?:https?:)?\/\/(?:generativelanguage\.googleapis\.com|api\.spitch\.app)\b/.test(url);
  const seen = new Set();
  const add = (kind, url) => {
    if (hostOk(url)) return;
    const id = `${kind}:${url}`;
    if (seen.has(id)) return;
    seen.add(id);
    v(id, `makes a ${kind} to ${url.slice(0, 80)}: the reader loads nothing from another origin (self-host it under /fonts, /vendor or /data)`);
  };
  // HTML-ish: src/srcset/poster/data on loading elements, and <link href> of any rel except a plain navigation.
  for (const m of text.matchAll(new RegExp(String.raw`<(script|img|iframe|source|audio|video|embed|object|track|input)\b[^>]*?\s(?:src|srcset|poster|data)\s*=\s*["']?(${REMOTE}[^"'\s>]+)`, "gi"))) add(`<${m[1].toLowerCase()}>`, m[2]);
  for (const m of text.matchAll(new RegExp(String.raw`<link\b[^>]*?\shref\s*=\s*["']?(${REMOTE}[^"'\s>]+)`, "gi"))) add("<link>", m[1]);
  // CSS
  for (const m of text.matchAll(new RegExp(String.raw`url\(\s*["']?(${REMOTE}[^"')\s]+)`, "gi"))) add("css url()", m[1]);
  for (const m of text.matchAll(new RegExp(String.raw`@import\s+(?:url\(\s*)?["']?(${REMOTE}[^"')\s;]+)`, "gi"))) add("@import", m[1]);
  // JS/TS: network calls and module imports with a literal remote URL
  for (const m of text.matchAll(new RegExp(String.raw`\b(?:fetch|axios(?:\.\w+)?|\$\.(?:get|ajax)|sendBeacon|importScripts|XMLHttpRequest\s*\(\s*\)\s*\.open)\s*\(\s*(?:["'\x60](?:GET|POST)["'\x60]\s*,\s*)?["'\x60](${REMOTE}[^"'\x60\s]+)`, "gi"))) add("network call", m[1]);
  for (const m of text.matchAll(new RegExp(String.raw`new\s+(?:WebSocket|EventSource|Worker|SharedWorker)\s*\(\s*["'\x60]((?:https?:|wss?:)?//(?!www\.w3\.org/)[^"'\x60\s]+)`, "gi"))) add("connection", m[1]);
  for (const m of text.matchAll(new RegExp(String.raw`(?:\bfrom\s+|\bimport\s*\(?\s*)["'](${REMOTE}[^"'\s]+)`, "gi"))) add("module import", m[1]);
  for (const m of text.matchAll(/fonts\.(?:googleapis|gstatic)\.com|use\.typekit\.net|use\.fontawesome\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|esm\.sh|cdn\.skypack\.dev/gi)) add("third-party host", m[0]);
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
