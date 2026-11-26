#!/usr/bin/env node
// Synthetic narration pipeline: one tale id in, hash-keyed synthetic narration files and a manifest out.
// Default provider is Gemini 3.8 Flash TTS (D26, D30; config/voices.json, key GEMINI_API_KEY); Spitch is a fallback; fake is for tests.
// Spec: CORP-R5 (.kiro/specs/corpus-and-tale-pipeline), docs/interfaces.md section 9.
//
// Usage: node scripts/narrate.mjs --tale <slug> [--voice id] [--speed 1] [--format ogg_opus]
//          [--provider gemini|spitch|fake] [--dry-run] [--include-unreviewed] [--paid-pack]
//          [--tale-file path] [--max-chars 20000] [--max-usd 2.50] [--root dir]
//        node scripts/narrate.mjs --probe     (one GET with the active provider's key; prints the HTTP status only)
// Exit: 0 ok, 1 a check failed or a beat failed (or the estimate is over --max-usd), 2 usage or read error (including no key for the provider),
//       3 BLOCKED: the provider answered 402 (no credits); nothing more is sent.
//
// Rules kept here (each has a test in scripts/tests/narrate.test.mjs):
//  - text comes from beats[].ha only, and only for beats that are review-eligible (see eligibility());
//  - cache key = SHA-256 of (provider, model, text, voice, style, speed, format); a repeat run calls the provider zero times;
//  - files are only ever written as <nn>.synthetic.opus under this tale's own folder; a human <nn>.opus is never touched;
//  - every manifest says "synthetic"; the key is read from the provider's environment variable and never printed, logged or stored;
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchStatus, LAUNCH_ORDER } from "./lib/catalogue.mjs";
import { providerLabel } from "../src/lib/tale-status.js";
import { SpeechError, createGeminiAdapter, redactKey, GEMINI_MODEL } from "../src/lib/speech-adapter.js";

export { SpeechError };
const API_BASE = "https://api.spitch.app/v1"; // as observed in spikes/spitch/run.mjs; docs page is JS-rendered, not re-verified
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const SLUG = /^[a-z0-9-]+$/;
const MAX_BEAT_BYTES = 100 * 1024; // CORP-R5.2
// USD per second of speech. Spitch: published rate (spitch.app/pricing). Gemini: $9.00 per 1M audio tokens at 25 tokens/s = $0.000225/s,
// from secondary sources (docs/narration/tts-alternatives.md): UNVERIFIED, so config/voices.json `usdPerSecond` overrides it.
const USD_PER_SECOND = { spitch: 0.0014, gemini: 0.000225 };
export const DEFAULT_MAX_USD = 2.5; // D24: per tale per run, live provider only
const CHARS_PER_SECOND = 16.7; // MEASURED on the chosen voices at speed 1.0 (docs/narration/cost-estimate.md); estimates only
const KEY_ENV = { gemini: "GEMINI_API_KEY", spitch: "SPITCH_API_KEY" };
const DEFAULT_STYLE = "Warm, unhurried Northern Nigerian Hausa fireside storytelling, clear glottalized consonants (ɓ, ɗ, ƙ).";

const redact = (s, key) => redactKey(s, key);

export const sha256 = (x) => crypto.createHash("sha256").update(x).digest("hex");
export const cacheKey = ({ provider, model, text, voice, style, speed, format }) => sha256(JSON.stringify([provider, model, text, voice, style, speed, format]));
export const beatFileName = (n) => `${String(n).padStart(2, "0")}.synthetic.opus`;
export const estimateSeconds = (text) => Math.max(1, Math.ceil([...text].length / CHARS_PER_SECOND));

// ---- config/voices.json (TATSU-SI-61) -------------------------------------------------------------
// Read from the run's root, else from this repository. Missing or unreadable falls back to the built-in default (gemini first).
export function loadVoices(root) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  for (const dir of [root, path.resolve(here, "..")]) {
    if (!dir) continue;
    const f = path.join(dir, "config/voices.json");
    if (fs.existsSync(f)) { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { /* try the next */ } }
  }
  return { providers: ["gemini", "spitch", "fake"], default: "male", tales: {}, gemini: { model: GEMINI_MODEL, voices: {} }, spitch: { voices: {} } };
}
// --voice wins and is used literally. Otherwise the tale's role (male or female) picks the provider's id from config.
function resolveVoice(cfg, provider, slug, flag) {
  if (flag) return flag;
  const role = cfg.tales?.[slug]?.voice ?? cfg.default ?? "male";
  return cfg[provider]?.voices?.[role] ?? (provider === "spitch" ? "hasan" : provider === "fake" ? "fake" : undefined);
}

// ---- eligibility --------------------------------------------------------------------------------
// A beat is review-eligible when: the tale's review status is reviewed or complete with a named reviewer and date,
// review.haSha256 still matches beats[].ha, and the beat text is non-empty, has no "..." omission and is NFC.
// A tale still in retelling-draft or proofread is eligible only with includeUnreviewed (listening material for the
// native reviewer, SI-36); the manifest then says so.
export function eligibility(tale, { includeUnreviewed = false } = {}) {
  const out = { beats: [], skipped: [], taleReason: null, unreviewed: false };
  const r = tale.review ?? {};
  const beats = Array.isArray(tale.beats) ? tale.beats : [];
  const reviewed = r.status === "reviewed" || r.status === "complete";
  if (reviewed && (!r.by || !r.date)) { out.taleReason = "review.status needs review.by and review.date: tale not reviewed"; return out; }
  if (!reviewed && !includeUnreviewed) { out.taleReason = `ha is not reviewed (status ${r.status}); pass --include-unreviewed for listening material`; return out; }
  const expected = sha256(beats.map((b) => String(b.ha ?? "").trim()).join("\n"));
  if (r.haSha256 !== expected) { out.taleReason = "review.haSha256 does not match beats[].ha (text changed since the review record)"; return out; }
  out.unreviewed = !reviewed;
  for (const b of beats) {
    const ha = typeof b.ha === "string" ? b.ha : "";
    if (!ha.trim()) out.skipped.push({ n: b.n, reason: "empty ha" });
    else if (ha.includes("...")) out.skipped.push({ n: b.n, reason: "ha contains '...'" });
    else if (ha.normalize("NFC") !== ha) out.skipped.push({ n: b.n, reason: "ha is not NFC" });
    else out.beats.push(b);
  }
  return out;
}

// ---- rate limiter: 3 concurrent, 180 TTS seconds per rolling minute (Tier 1) -------------------------
export function createLimiter({ maxConcurrent = 3, secondsPerMinute = 180, now = Date.now, sleep = realSleep } = {}) {
  let inflight = 0;
  const window = [];
  const waiters = [];
  const prune = () => { while (window.length && now() - window[0].t >= 60000) window.shift(); };
  async function acquire(est) {
    for (;;) {
      prune();
      const used = window.reduce((a, w) => a + w.est, 0);
      if (inflight < maxConcurrent && (window.length === 0 || used + est <= secondsPerMinute)) {
        inflight++; window.push({ t: now(), est }); return;
      }
      if (inflight >= maxConcurrent) await new Promise((r) => waiters.push(r));
      else await sleep(Math.max(1, window[0].t + 60000 - now()));
    }
  }
  const release = () => { inflight--; waiters.shift()?.(); };
  return { async run(est, fn) { await acquire(est); try { return await fn(); } finally { release(); } } };
}
const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- providers ----------------------------------------------------------------------------------
export function createSpitchProvider({ apiKey, fetchImpl = fetch, sleep = realSleep, maxRetries = 3 }) {
  return {
    name: "spitch",
    async speak({ text, voice, speed, format }) {
      for (let attempt = 0; ; attempt++) {
        const r = await fetchImpl(`${API_BASE}/speech`, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "X-Data-Retention": "false" },
          body: JSON.stringify({ text, voice, language: "ha", speed, format }),
        });
        if (r.status === 429 && attempt < maxRetries) { await sleep(retryAfterMs(r.headers.get("Retry-After"), attempt)); continue; }
        if (!r.ok) throw new SpeechError(r.status, await r.text(), apiKey);
        return { bytes: Buffer.from(await r.arrayBuffer()) };
      }
    },
  };
}
function retryAfterMs(h, attempt) {
  if (h) {
    if (/^\d+(\.\d+)?$/.test(h.trim())) return Math.ceil(Number(h) * 1000);
    const d = Date.parse(h);
    if (!Number.isNaN(d)) return Math.max(0, d - Date.now());
  }
  return 2000 * 2 ** attempt;
}
// Gemini 3.8 Flash TTS through the shared adapter (src/lib/speech-adapter.js): WAV in, mono 24 kHz 28 kbps Ogg Opus out (D17).
// `encode` is injectable for tests; the default pipes through ffmpeg and never puts the key anywhere near it.
export function encodeOpus(wav) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-v", "error", "-y", "-i", "pipe:0", "-ac", "1", "-ar", "24000", "-c:a", "libopus", "-b:a", "28k", "-f", "ogg", "pipe:1"], { stdio: ["pipe", "pipe", "pipe"] });
    const out = [];
    p.stdout.on("data", (d) => out.push(d));
    p.on("error", (e) => reject(new Error(e.code === "ENOENT" ? "ffmpeg not found: install it to encode Gemini audio to opus" : `ffmpeg failed: ${e.message}`)));
    p.on("close", (code) => (code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`ffmpeg exited ${code}`))));
    p.stdin.on("error", () => {});
    p.stdin.end(Buffer.from(wav));
  });
}
export function createGeminiProvider({ apiKey, fetchImpl = (...a) => fetch(...a), sleep = realSleep, maxRetries = 3, encode = encodeOpus, model = GEMINI_MODEL, base = GEMINI_BASE }) {
  const adapter = createGeminiAdapter({ apiKey, fetchImpl, model, base });
  return {
    name: "gemini",
    model,
    async speak({ text, voice, style }) {
      for (let attempt = 0; ; attempt++) {
        try {
          const { bytes } = await adapter.speak(text, voice, { style: style || DEFAULT_STYLE });
          return { bytes: Buffer.from(await encode(bytes)) };
        } catch (e) {
          if (e instanceof SpeechError && (e.status === 429 || e.status === 503) && attempt < maxRetries) { await sleep(2000 * 2 ** attempt); continue; }
          throw e instanceof SpeechError ? e : new Error(redact(String(e?.message ?? e), apiKey));
        }
      }
    },
  };
}
// Deterministic stand-in bytes. They are NOT audio: the fake provider only proves naming, caching and manifest logic.
export function createFakeProvider() {
  return { name: "fake", async speak(req) { return { bytes: Buffer.from(`FAKE-NOT-AUDIO ${cacheKey(req)}\n`) }; } };
}

// ---- cli ----------------------------------------------------------------------------------------
function parseArgs(argv) {
  const o = { voice: null, speed: 1, format: "ogg_opus", provider: null, maxChars: 20000, maxUsd: DEFAULT_MAX_USD, probe: false, dryRun: false, includeUnreviewed: false, paidPack: false };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(`${argv[i]} needs a value`); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--tale") o.tale = val(i++);
    else if (a === "--tale-file") o.taleFile = val(i++);
    else if (a === "--voice") o.voice = val(i++);
    else if (a === "--speed") o.speed = Number(val(i++));
    else if (a === "--format") o.format = val(i++);
    else if (a === "--provider") o.provider = val(i++);
    else if (a === "--max-chars") o.maxChars = Number(val(i++));
    else if (a === "--max-usd") { o.maxUsd = Number(val(i++)); if (!Number.isFinite(o.maxUsd) || o.maxUsd < 0) throw new Error("--max-usd needs a number of dollars, 0 or more"); }
    else if (a === "--probe") o.probe = true;
    else if (a === "--root") o.root = val(i++);
    else if (a === "--dry-run") o.dryRun = true;
    else if (a === "--include-unreviewed") o.includeUnreviewed = true;
    else if (a === "--paid-pack") o.paidPack = true;
    else if (a === "--help" || a === "-h") o.help = true;
    else throw new Error(`unknown argument ${a}`);
  }
  return o;
}

function loadTale(root, id, file) {
  const candidates = [];
  if (file) candidates.push(path.resolve(root, file));
  else {
    candidates.push(path.join(root, "public/data/tales", `${id}.json`));
    const mocks = path.join(root, "mocks/theater/data/tales");
    // mock tale files are numbered ("86-auta-da-dodo.json"): match on the JSON id, not the file name
    if (fs.existsSync(mocks)) for (const f of fs.readdirSync(mocks).sort()) {
      if (!f.endsWith(".json")) continue;
      try { if (JSON.parse(fs.readFileSync(path.join(mocks, f), "utf8")).id === id) candidates.push(path.join(mocks, f)); } catch { /* not a tale */ }
    }
  }
  for (const c of candidates) if (fs.existsSync(c)) return { tale: JSON.parse(fs.readFileSync(c, "utf8")), file: c };
  throw new Error(`no tale JSON found for ${id} (looked in ${candidates.map((c) => path.relative(root, c)).join(", ")})`);
}

export async function run(argv, ctx = {}) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const env = ctx.env ?? process.env;
  const stdout = ctx.stdout ?? ((s) => console.log(s));
  const stderr = ctx.stderr ?? ((s) => console.error(s));
  const sleep = ctx.sleep ?? realSleep;
  let o;
  try { o = parseArgs(argv); } catch (e) { stderr(`narrate: ${e.message}`); return 2; }
  const cfg = loadVoices(o.root ? path.resolve(o.root) : ctx.root);
  const chosen = ctx.provider?.name ?? o.provider ?? cfg.providers?.[0] ?? "gemini";
  if (!(cfg.providers ?? ["gemini", "spitch", "fake"]).includes(chosen)) { stderr(`narrate: --provider is one of ${(cfg.providers ?? []).join(", ")}`); return 2; }
  if (o.probe) {
    if (chosen === "fake") { stdout("probe: fake provider needs no key (nothing sent)"); return 0; }
    const keyVar = KEY_ENV[chosen];
    const apiKey = env[keyVar];
    if (!apiKey) { stderr(`narrate: ${keyVar} is not set (probe not made)`); return 2; }
    try {
      const f = ctx.fetchImpl ?? fetch;
      const r = chosen === "gemini"
        ? await f(`${GEMINI_BASE}/models/${cfg.gemini?.model ?? GEMINI_MODEL}`, { method: "GET", headers: { "x-goog-api-key": apiKey } })
        : await f(`${API_BASE}/voices`, { method: "GET", headers: { Authorization: `Bearer ${apiKey}` } });
      stdout(`probe: ${r.status} (${chosen === "gemini" ? "GET model" : "GET /voices"}; the key was sent and is never printed)`);
      return r.status >= 200 && r.status < 300 ? 0 : 1;
    } catch (e) { stderr(`narrate: probe failed: ${redact(String(e.message), apiKey)}`); return 1; }
  }
  const root = o.root ? path.resolve(o.root) : ctx.root ?? path.resolve(here, "..");
  if (o.help || !o.tale) { stdout("usage: node scripts/narrate.mjs --tale <slug> [--dry-run] [--max-usd n] [--probe] [--provider gemini|spitch|fake] [--include-unreviewed] [--paid-pack] [--voice v] [--speed n] [--format f]"); return o.help ? 0 : 2; }
  if (!SLUG.test(o.tale)) { stderr(`narrate: tale id must match ${SLUG}`); return 2; }
  const slug = o.tale;

  let loaded;
  try { loaded = loadTale(root, slug, o.taleFile); } catch (e) { stderr(`narrate: ${e.message}`); return 2; }
  const tale = loaded.tale;
  if (tale.id !== slug) { stderr(`narrate: tale file id "${tale.id}" differs from requested id "${slug}"; refusing`); return 1; }
  for (const b of tale.beats ?? []) {
    const src = b.audio?.src;
    if (src && !src.startsWith(`audio/${slug}/`)) { stderr(`narrate: beat ${b.n} audio points at another tale (${src}); refusing`); return 1; }
  }

  const providerName = chosen;
  const voice = resolveVoice(cfg, providerName, slug, o.voice);
  const model = providerName === "gemini" ? (cfg.gemini?.model ?? GEMINI_MODEL) : undefined;
  const style = providerName === "gemini" ? (cfg.gemini?.style ?? DEFAULT_STYLE) : undefined;
  const el = eligibility(tale, { includeUnreviewed: o.includeUnreviewed });
  const publicDir = path.join(root, "public/audio", slug);
  // The licence gate was removed by owner decision D10 (17 Nov 2026): real-provider audio goes to the shipped folder.
  const outDir = providerName === "fake" ? path.join(root, "build/narration-fake", slug) : publicDir;
  // Raw provider output must never sit under public/ (Vite copies it into dist). .cache/ is gitignored.
  const cacheDir = path.join(root, ".cache/audio", slug);

  if (el.taleReason) { stderr(`narrate: ${slug}: ${el.taleReason}`); return 1; }

  const plan = el.beats.map((b) => {
    const req = { provider: providerName, model, text: b.ha, voice, style, speed: o.speed, format: o.format };
    const human = fs.existsSync(path.join(publicDir, `${String(b.n).padStart(2, "0")}.opus`)) || b.audio?.kind === "human";
    return { n: b.n, req, key: cacheKey(req), file: beatFileName(b.n), chars: [...b.ha].length, est: estimateSeconds(b.ha), human };
  });
  const todo = plan.filter((p) => !p.human);
  const chars = todo.reduce((a, p) => a + p.chars, 0);
  const secs = todo.reduce((a, p) => a + p.est, 0);
  const rate = cfg[providerName]?.usdPerSecond ?? USD_PER_SECOND[providerName] ?? 0;
  const usdRaw = secs * rate;
  const usd = usdRaw.toFixed(2);
  const ls = launchStatus(root, slug);
  const tag = ls === "stretch" ? "STRETCH tale (D22: built only if time remains, not a launch tale); " : ls === "locked" ? `launch tale ${LAUNCH_ORDER.indexOf(slug) + 1} of ${LAUNCH_ORDER.length}; ` : "";
  stdout(`${o.dryRun ? "DRY RUN: " : ""}${tag}${slug}: ${plan.length} beats eligible, ${plan.length - todo.length} human-recorded (skipped), ${el.skipped.length} ineligible; ${chars} chars, ~${secs} s of speech (estimate), ~$${usd} (${providerName} rate${providerName === "gemini" ? ", unverified" : ""}); label: synthetic; provider ${providerName}${el.unreviewed ? "; ha UNREVIEWED (listening material)" : ""}`);
  if (o.dryRun) {
    for (const p of plan) stdout(`  ${p.human ? "skip-human" : "plan      "} ${p.file} key ${p.key.slice(0, 12)} ${p.chars} chars`);
    return 0;
  }
  if (providerName !== "fake" && usdRaw > o.maxUsd) { stderr(`narrate: estimate ~$${usd} exceeds --max-usd ${o.maxUsd}; nothing was sent`); return 1; }
  if (chars > o.maxChars) { stderr(`narrate: ${chars} chars exceeds --max-chars ${o.maxChars}; nothing was sent`); return 1; }

  let provider = ctx.provider;
  if (!provider) {
    if (providerName === "fake") provider = createFakeProvider();
    else {
      const keyVar = KEY_ENV[providerName];
      const apiKey = env[keyVar];
      if (!apiKey) { stderr(`narrate: ${keyVar} is not set (live run blocked; no call made)`); return 2; }
      provider = providerName === "gemini"
        ? createGeminiProvider({ apiKey, sleep, model, fetchImpl: ctx.fetchImpl, encode: ctx.encode })
        : createSpitchProvider({ apiKey, sleep });
    }
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });
  const limiter = createLimiter({ sleep });
  const entries = new Array(plan.length);
  let failed = 0;
  let next = 0;
  let noCredits = false;
  const worker = async () => {
    while (next < plan.length) {
      const i = next++;
      const p = plan[i];
      const base = { n: p.n, file: p.file, key: p.key, chars: p.chars };
      if (p.human) { entries[i] = { ...base, status: "skipped-human" }; continue; }
      const cached = path.join(cacheDir, `${p.key}.bin`);
      try {
        let bytes, status;
        if (fs.existsSync(cached)) { bytes = fs.readFileSync(cached); status = "cached"; }
        else {
          ({ bytes } = await limiter.run(p.est, () => provider.speak(p.req)));
          fs.writeFileSync(cached, bytes);
          status = "generated";
        }
        const target = path.join(outDir, p.file);
        if (!target.endsWith(".synthetic.opus") || path.dirname(target) !== outDir) throw new Error("refusing to write outside this tale's .synthetic.opus files");
        fs.writeFileSync(`${target}.tmp`, bytes);
        fs.renameSync(`${target}.tmp`, target);
        entries[i] = { ...base, status, bytes: bytes.length, sha256: sha256(bytes), ...(bytes.length > MAX_BEAT_BYTES ? { warning: "over 100 KB: re-encode (ffmpeg -ac 1 -ar 24000 -c:a libopus -b:a 28k)" } : {}) };
      } catch (e) {
        failed++;
        if (e.status === 402) { noCredits = true; next = plan.length; }
        entries[i] = { ...base, status: "failed", error: redact(String(e.message), env[KEY_ENV[providerName]]) };
      }
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));

  const manifest = {
    label: "synthetic",
    note: `Synthetic voice (${providerLabel(providerName) ?? providerName}). Not human narration. Not a reviewed reading.`,
    tale: slug,
    provider: providerName,
    ...(model ? { model } : {}),
    voice, speed: o.speed, format: o.format,
    ...(style ? { style } : {}),
    paidPack: o.paidPack,
    haReview: el.unreviewed ? "unreviewed (listening material)" : "reviewed",
    ...(providerName === "fake" ? { warning: "fake provider: files are placeholder bytes, not audio" } : {}),
    entries,
    skipped: el.skipped,
  };
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  const by = (s) => entries.filter((e) => e.status === s).length;
  stdout(`${slug}: generated ${by("generated")}, cached ${by("cached")}, skipped-human ${by("skipped-human")}, failed ${failed}; manifest ${path.relative(root, path.join(outDir, "manifest.json"))}`);
  if (noCredits) {
    stderr(`narrate: BLOCKED: ${providerName} answered 402 (no credits); nothing more was sent. Owner: top up the ${providerName} account, then re-run: node scripts/narrate.mjs --tale ${slug} --include-unreviewed (key from ${KEY_ENV[providerName] ?? "the environment"}). Meanwhile the pipeline is proven with --provider fake.`);
    return 3;
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(`narrate: ${e.message}`); process.exit(1); });
}
