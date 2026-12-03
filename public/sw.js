// Tatsuniya service worker (LIB 3.2, docs/interfaces.md 7.1). Hand-written: a PWA plugin would fight prerendering (LIB-R5.3).
// Scope "/", served with Service-Worker-Allowed: / and Cache-Control: no-cache (public/_headers).
// Caches: tatsuniya-shell-v<N> (this file owns it; older ones are deleted on activate) and tatsuniya-tale-<slug>-v2
// (one per downloaded tale; the pack code owns them and this file never deletes one).
// This file is a template. `scripts/stamp-sw.mjs` (run by `npm run build`) writes dist/client/sw.js with SHELL_VERSION set
// to a content hash of every built shell file and BUILD_ASSETS set to the hashed /assets js and css, so every deploy that
// changes a shipped file changes the cache name and the old shell cache is deleted on activate (review B-1, SF-2).
"use strict";

const SHELL_VERSION = "dev";
// Replaced at build time; empty in dev (there is no worker in dev, and /assets names do not exist).
const BUILD_ASSETS = [];
const SHELL_CACHE = "tatsuniya-shell-v" + SHELL_VERSION;
const SHELL_PREFIX = "tatsuniya-shell-v";
const OFFLINE_URL = "/offline.html";
// A module script or a CORS fetch carries an Origin header; a host that answers Vary: Origin would then miss the copy the
// install stored. Every lookup ignores Vary (found by the production run, review SF-2/SF-5).
const MATCH = { ignoreVary: true };
// A client-only route renders the same empty shell for every slug, so one cached copy serves any /tales/<slug>/read offline.
const READER_SHELL = "/tales/auta-dodo/read";

// Every tale the shelf lists (launch and stretch). tests/unit/ServiceWorkerTest.ts fails if this drifts from the shelf.
const SLUGS = [
  "auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi",
  "cheated-death", "baby-witch-town", "goat-hyena", "gizo-hyena-cubs", "gizo-lion",
];
const ROUTES = ["/", "/shelf", "/tales", "/how-its-made", "/pricing", "/faq", "/press", "/sources", "/judges"]
  .concat(SLUGS.map(function (s) { return "/tales/" + s; }));
const FONTS = [
  "cormorant-garamond-500-italic-latin-ext.woff2", "cormorant-garamond-500-italic-latin.woff2",
  "cormorant-garamond-500-normal-latin-ext.woff2", "cormorant-garamond-500-normal-latin.woff2",
  "gentium-plus-400-italic-latin-ext.woff2", "gentium-plus-400-italic-latin.woff2",
  "gentium-plus-400-normal-latin-ext.woff2", "gentium-plus-400-normal-latin.woff2",
  "gentium-plus-700-normal-latin-ext.woff2", "gentium-plus-700-normal-latin.woff2",
].map(function (f) { return "/fonts/" + f; });
const FILES = [
  OFFLINE_URL, "/404.html", "/manifest.webmanifest", "/data/tales/index.json", "/data/packs.json",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-192.png", "/icons/icon-maskable-512.png",
  // The home hero's plate and creature (marketing 4.3): the home page is in the shell, so its art is too.
  "/art/auta-dodo/lair.avif", "/art/auta-dodo/lair.webp", "/art/auta-dodo/lair-creature.avif", "/art/auta-dodo/lair-creature.webp",
  // The trailer's other shots (review B-1; the 20 s cut of 3 Dec): one plate from each of five tales, so offline without the tale's pack they still draw.
  "/art/auta-dodo/compound.avif", "/art/auta-dodo/compound.webp",
  "/art/dodo-magic-door/door-horror.avif", "/art/dodo-magic-door/door-horror.webp",
  "/art/baby-witch-town/s5.avif", "/art/baby-witch-town/s5.webp",
  "/art/cheated-death/s4.avif", "/art/cheated-death/s4.webp",
  "/art/water-of-ladi/s4.avif", "/art/water-of-ladi/s4.webp",
];
const SHELL_URLS = ROUTES.concat([READER_SHELL], FONTS, FILES, BUILD_ASSETS);
const SHELL_SET = new Set(SHELL_URLS);

// Same-origin paths served cache first: the shell list, hashed build files, fonts, icons and everything a tale pack holds.
const CACHE_FIRST_PREFIXES = ["/assets/", "/fonts/", "/icons/", "/data/tales/", "/audio/", "/packs/", "/scans/", "/art/", "/demo/"];
// Server functions are POSTs and are never intercepted; their path is also never stored if something GETs it.
const NEVER_STORE_PREFIXES = ["/_serverFn/"];

function startsWithAny(path, prefixes) {
  for (let i = 0; i < prefixes.length; i++) if (path.indexOf(prefixes[i]) === 0) return true;
  return false;
}

// A response with its `redirected` flag cleared, so a navigation may use it (/tales redirects to /shelf).
async function clean(res) {
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

self.addEventListener("install", function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL_URLS.map(async function (url) {
      // A 404 means the host does not have this file (a page not built yet): skip it. Any other failure (a network error or a
      // 5xx) rejects the install, so the browser keeps the old worker and tries again later instead of installing half a shell (review S-1).
      const res = await fetch(url, { cache: "reload" });
      if (res && res.ok) await cache.put(url, await clean(res));
      else if (url === OFFLINE_URL) throw new Error("offline page not available");
      else if (!res || res.status !== 404) throw new Error("shell file failed: " + url + " " + (res ? res.status : "no response"));
    }));
  })());
});

self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    const names = await caches.keys();
    await Promise.all(names.map(function (name) {
      // Only an older shell cache goes. A pack cache (tatsuniya-tale-...) and anyone else's cache stay.
      if (name.indexOf(SHELL_PREFIX) === 0 && name !== SHELL_CACHE) return caches.delete(name);
      return undefined;
    }));
    await self.clients.claim();
  })());
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "skip-waiting") self.skipWaiting();
});

// Keeping a copy is best effort: a full disk or a closed cache must never turn a good response into an error (review SF-1).
// A URL with a query string is not kept (review N-4), so the cache cannot grow without bound.
async function remember(request, res) {
  try {
    if (!res || res.status !== 200 || res.type === "opaque" || new URL(request.url).search) return;
    const cache = await caches.open(SHELL_CACHE);
    await cache.put(request, res.clone());
  } catch (e) {
    // ignored on purpose
  }
}

async function offlineAnswer(request, url) {
  if (request.mode === "navigate") {
    if (/^\/tales\/[^/]+\/read\/?$/.test(url.pathname)) {
      const shell = await caches.match(READER_SHELL, MATCH);
      if (shell) return shell;
    }
    const fallback = await caches.match(OFFLINE_URL, MATCH);
    if (fallback) return fallback;
  }
  return Response.error();
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  // Never intercept a POST (the two server functions) or any other non-GET.
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Never intercept a cross-origin request (there should be none).
  if (url.origin !== self.location.origin) return;
  if (startsWithAny(url.pathname, NEVER_STORE_PREFIXES)) return;

  const cacheFirst = SHELL_SET.has(url.pathname) || startsWithAny(url.pathname, CACHE_FIRST_PREFIXES);
  // The pack code asks for `cache: "reload"` to refresh a file it already holds (review S-4): that goes to the network,
  // never to a cached copy, and a failure is a real network error.
  if (request.cache === "reload" || request.cache === "no-store") {
    event.respondWith(fetch(request).catch(function () { return Response.error(); }));
    return;
  }
  event.respondWith((async function () {
    if (cacheFirst) {
      const hit = await caches.match(request, MATCH);
      if (hit) return hit;
      try {
        const res = await fetch(request);
        if (startsWithAny(url.pathname, ["/assets/"])) await remember(request, res);
        return res;
      } catch (e) {
        return offlineAnswer(request, url);
      }
    }
    try {
      const res = await fetch(request);
      await remember(request, res);
      return res;
    } catch (e) {
      const hit = await caches.match(request, MATCH);
      return hit || offlineAnswer(request, url);
    }
  })());
});
