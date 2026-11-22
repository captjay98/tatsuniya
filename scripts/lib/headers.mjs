// DEPLOY 4.2 and 4.4: what the served headers must be (DEPLOY-R3.4 to R3.6, R10.1, R10.2, R10.4).
// Pure functions. scripts/check-headers.mjs adds the network and file I/O.

export const SAMPLE_PATHS = [
  "/", "/shelf", "/tales/auta-dodo", "/judges", "/offline.html",
  "/sw.js", "/manifest.webmanifest",
  "/data/tales/index.json", "/data/packs.json", "/data/tales/auta-dodo.json",
  "/assets/index-Ab12Cd34.js", "/assets/styles-Ab12Cd34.css",
  "/packs/auta-dodo/clip.3fa9c1d2.webm", "/audio/auta-dodo/b01.opus",
  "/art/plate.avif", "/art/plate.webp", "/fonts/gentium.woff2",
];

const HASHED = /[.-](?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/;

export function classify(path) {
  if (path === "/sw.js") return "sw";
  if (path.startsWith("/assets/") || path.startsWith("/packs/") || HASHED.test(path)) return "hashed";
  if (/\.(json|webmanifest)$/.test(path)) return "revalidate";
  if (/\.(opus|webm|mp3|m4a)$/.test(path)) return "media";
  if (path === "/" || !/\.[a-z0-9]+$/i.test(path) || path.endsWith(".html")) return "html";
  return "static";
}

const TYPES = {
  js: [/^(text|application)\/javascript/], mjs: [/^(text|application)\/javascript/], css: [/^text\/css/],
  html: [/^text\/html/], json: [/^application\/json/], webmanifest: [/^application\/(manifest\+)?json/],
  webm: [/^video\/webm/], opus: [/^audio\/(ogg|opus)/], avif: [/^image\/avif/], webp: [/^image\/webp/],
  woff2: [/^font\/woff2/, /^application\/font-woff2/],
};

const get = (h, name) => h[name.toLowerCase()];
const normalise = (headers) => Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v)]));

function cspProblems(csp) {
  const out = [];
  const dirs = Object.fromEntries(csp.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
    const [name, ...vals] = d.split(/\s+/);
    return [name.toLowerCase(), vals];
  }));
  const has = (d, ...v) => v.every((x) => (dirs[d] ?? []).includes(x));
  if (!has("default-src", "'self'")) out.push("Content-Security-Policy lacks default-src 'self'");
  if (!has("font-src", "'self'")) out.push("Content-Security-Policy lacks font-src 'self'");
  if (!has("media-src", "'self'")) out.push("Content-Security-Policy lacks media-src 'self'");
  if (!has("img-src", "'self'", "data:", "blob:")) out.push("Content-Security-Policy lacks img-src 'self' data: blob:");
  if (!has("worker-src", "'self'")) out.push("Content-Security-Policy lacks worker-src 'self'");
  if (/'unsafe-eval'|'wasm-unsafe-eval'/.test(csp)) out.push("Content-Security-Policy allows unsafe-eval");
  if (/(https?:)?\/\/|(^|\s)\*(\s|;|$)|(^|\s)(https?|wss?|ftp):(?=\s|;|$)/.test(csp)) out.push("Content-Security-Policy names an external origin or a wildcard");
  return out;
}

/** @param {{path:string,status:number,headers:Record<string,string>}} s */
export function checkSample(s, { skipContentType = false } = {}) {
  const out = [];
  const tag = (m) => `${s.path}: ${m}`;
  if (s.status !== 200) out.push(tag(`status ${s.status}, expected 200`));
  const h = normalise(s.headers);
  const hsts = /max-age=(\d+)/.exec(get(h, "strict-transport-security") ?? "");
  if (!hsts || Number(hsts[1]) < 31536000) out.push(tag("Strict-Transport-Security max-age of at least 31536000 is missing"));
  const csp = get(h, "content-security-policy");
  if (!csp) out.push(tag("Content-Security-Policy is missing"));
  else out.push(...cspProblems(csp).map(tag));
  if ((get(h, "x-content-type-options") ?? "").toLowerCase() !== "nosniff") out.push(tag("X-Content-Type-Options: nosniff is missing"));
  if (!get(h, "referrer-policy")) out.push(tag("Referrer-Policy is missing"));

  const cc = get(h, "cache-control") ?? "";
  const cls = classify(s.path);
  const revalidates = /(^|[\s,])(no-cache|must-revalidate)\b|max-age=0\b/.test(cc) && !/immutable/.test(cc);
  if (cls === "hashed") {
    const age = /max-age=(\d+)/.exec(cc);
    if (!/immutable/.test(cc) || !age || Number(age[1]) < 31536000) out.push(tag("hashed file needs Cache-Control: public, max-age=31536000, immutable"));
  } else if (cls === "sw") {
    if (!/no-cache/.test(cc)) out.push(tag("sw.js needs Cache-Control: no-cache"));
    if ((get(h, "service-worker-allowed") ?? "").trim() !== "/") out.push(tag("sw.js needs Service-Worker-Allowed: /"));
  } else if (cls === "revalidate" || cls === "html") {
    if (!revalidates) out.push(tag("must revalidate (Cache-Control: no-cache), not be cached long"));
  }

  const ext = (/\.([a-z0-9]+)$/i.exec(s.path)?.[1] ?? (cls === "html" ? "html" : "")).toLowerCase();
  // A host always sends a type; a sample with none (offline file check) is not judged on it.
  const ct = get(h, "content-type");
  if (!skipContentType && ct !== undefined && TYPES[ext] && !TYPES[ext].some((re) => re.test(ct))) {
    out.push(tag(`Content-Type "${ct}" is wrong for .${ext}`));
  }
  if (ext === "webm" || ext === "opus" || ext === "mp3" || ext === "m4a") {
    if ((get(h, "accept-ranges") ?? "").toLowerCase() !== "bytes") out.push(tag("video and audio need Accept-Ranges: bytes"));
  }
  return out;
}

/** Cloudflare `_headers`: path rules, then indented `Name: value` lines; `! Name` detaches an inherited header. */
export function parseHeadersFile(text) {
  const rules = [];
  let cur = null;
  for (const raw of text.split("\n")) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) { cur = { pattern: raw.trim(), set: [] }; rules.push(cur); continue; }
    if (!cur) continue;
    const line = raw.trim();
    if (line.startsWith("!")) cur.set.push({ detach: line.slice(1).trim().toLowerCase() });
    else {
      const i = line.indexOf(":");
      if (i > 0) cur.set.push({ name: line.slice(0, i).trim().toLowerCase(), value: line.slice(i + 1).trim() });
    }
  }
  return rules;
}

function patternToRegExp(p) {
  const src = p.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:[A-Za-z]\w*/g, "[^/]+")).join(".*");
  return new RegExp(`^${src}$`);
}

export function resolveHeaders(rules, path) {
  const out = {};
  for (const r of rules) {
    if (!patternToRegExp(r.pattern).test(path)) continue;
    for (const e of r.set) {
      if (e.detach) delete out[e.detach];
      else out[e.name] = out[e.name] === undefined ? e.value : `${out[e.name]}, ${e.value}`;
    }
  }
  return out;
}
