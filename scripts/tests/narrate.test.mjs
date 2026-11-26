// Tests for scripts/narrate.mjs (Spitch narration pipeline). Run: node --test scripts/tests/narrate.test.mjs
// No test makes a real Spitch call: the HTTP client is tested against an injected fetch, the pipeline against a fake provider.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {
  cacheKey, beatFileName, eligibility, createLimiter,
  createSpitchProvider, createFakeProvider, createGeminiProvider, loadVoices, SpeechError, run, estimateSeconds,
} from "../narrate.mjs";

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const KEY = ["sk", "x".repeat(24)].join("-"); // built at run time: a literal sk- string trips the guard-secrets tree scan

function makeTale(over = {}) {
  const beats = [
    { n: 1, ha: "Wani Dodo ya zo gari.", audio: null },
    { n: 2, ha: "Auta ya ce masa.", audio: null },
    { n: 3, ha: "Dutsi bakwai.", audio: null },
  ];
  const tale = {
    id: "auta-dodo", slug: "auta-dodo", beats,
    review: { status: "retelling-draft", by: null, date: null, haSha256: sha(beats.map((b) => b.ha.trim()).join("\n")), needsNativeReview: true },
  };
  return Object.assign(tale, over);
}
function makeRoot(tale = makeTale()) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "narrate-"));
  fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root, `public/data/tales/${tale.id}.json`), JSON.stringify(tale));
  return root;
}
function sink() {
  const out = [], err = [];
  return { out, err, stdout: (s) => out.push(s), stderr: (s) => err.push(s) };
}
const noSleep = async () => {};

test("cacheKey is a deterministic sha256 of (text, voice, speed, format) and changes with each field", () => {
  const base = { text: "Sannu", voice: "hasan", speed: 1, format: "ogg_opus" };
  const k = cacheKey(base);
  assert.match(k, /^[0-9a-f]{64}$/);
  assert.equal(k, cacheKey({ ...base }));
  for (const f of [{ text: "Sannu!" }, { voice: "amina" }, { speed: 1.1 }, { format: "mp3" }]) {
    assert.notEqual(cacheKey({ ...base, ...f }), k, JSON.stringify(f));
  }
});

test("beatFileName pads to two digits and always carries .synthetic.opus", () => {
  assert.equal(beatFileName(1), "01.synthetic.opus");
  assert.equal(beatFileName(12), "12.synthetic.opus");
});

test("eligibility: an unreviewed tale yields no beats unless includeUnreviewed is set", () => {
  const t = makeTale();
  assert.equal(eligibility(t, {}).beats.length, 0);
  assert.match(eligibility(t, {}).taleReason, /not reviewed/);
  const e = eligibility(t, { includeUnreviewed: true });
  assert.equal(e.beats.length, 3);
  assert.equal(e.unreviewed, true);
});

test("eligibility: reviewed needs a named reviewer and date, and a matching haSha256", () => {
  const t = makeTale();
  t.review.status = "reviewed";
  assert.equal(eligibility(t, {}).beats.length, 0, "no reviewer named");
  t.review.by = "A. Reviewer"; t.review.date = "2026-11-20";
  assert.equal(eligibility(t, {}).beats.length, 3);
  assert.equal(eligibility(t, {}).unreviewed, false);
  t.beats[0].ha = "Wani Dodo ya zo gari!";
  const e = eligibility(t, {});
  assert.equal(e.beats.length, 0);
  assert.match(e.taleReason, /haSha256/);
});

test("eligibility: skips empty, '...' and non-NFC beats and says why", () => {
  const t = makeTale();
  t.beats[1].ha = "Auta ... ya ce";
  t.beats[2].ha = "e\u0301";
  t.review.haSha256 = sha(t.beats.map((b) => b.ha.trim()).join("\n"));
  const e = eligibility(t, { includeUnreviewed: true });
  assert.deepEqual(e.beats.map((b) => b.n), [1]);
  assert.deepEqual(e.skipped.map((s) => s.n), [2, 3]);
});

test("limiter never runs more than 3 at once", async () => {
  const lim = createLimiter({ maxConcurrent: 3, secondsPerMinute: 1e9, now: () => 0, sleep: noSleep });
  let live = 0, peak = 0;
  await Promise.all(Array.from({ length: 10 }, () => lim.run(1, async () => {
    live++; peak = Math.max(peak, live);
    await new Promise((r) => setImmediate(r));
    live--;
  })));
  assert.equal(peak, 3);
});

test("limiter waits when the 180 TTS seconds per minute would be exceeded", async () => {
  let t = 0; const sleeps = [];
  const lim = createLimiter({ maxConcurrent: 3, secondsPerMinute: 180, now: () => t, sleep: async (ms) => { sleeps.push(ms); t += ms; } });
  await lim.run(100, async () => {});
  await lim.run(100, async () => {});
  assert.equal(sleeps.length, 1);
  assert.equal(sleeps[0], 60000);
});

test("Spitch client: request shape, 429 honours Retry-After, error never contains the key", async () => {
  const calls = [], sleeps = [];
  let n = 0;
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    n++;
    if (n === 1) return new Response("slow down", { status: 429, headers: { "Retry-After": "2" } });
    return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
  };
  const p = createSpitchProvider({ apiKey: KEY, fetchImpl, sleep: async (ms) => sleeps.push(ms) });
  const r = await p.speak({ text: "Sannu", voice: "hasan", speed: 1, format: "ogg_opus" });
  assert.deepEqual([...r.bytes], [1, 2, 3]);
  assert.deepEqual(sleeps, [2000]);
  const body = JSON.parse(calls[0].init.body);
  assert.deepEqual(body, { text: "Sannu", voice: "hasan", language: "ha", speed: 1, format: "ogg_opus" });
  assert.equal(calls[0].init.headers["X-Data-Retention"], "false");

  const bad = createSpitchProvider({
    apiKey: KEY, sleep: noSleep,
    fetchImpl: async () => new Response(`denied for ${KEY}`, { status: 401 }),
  });
  await assert.rejects(() => bad.speak({ text: "a", voice: "v", speed: 1, format: "ogg_opus" }), (e) => {
    assert.ok(e instanceof SpeechError);
    assert.equal(e.status, 401);
    assert.ok(!e.message.includes(KEY) && !e.body.includes(KEY));
    return true;
  });
});

test("Spitch client gives up after 3 retries on repeated 429", async () => {
  let n = 0;
  const p = createSpitchProvider({ apiKey: KEY, sleep: noSleep, fetchImpl: async () => { n++; return new Response("", { status: 429 }); } });
  await assert.rejects(() => p.speak({ text: "a", voice: "v", speed: 1, format: "ogg_opus" }), (e) => e.status === 429);
  assert.equal(n, 4);
});

test("dry run: lists the plan, writes no file, calls no provider", async () => {
  const root = makeRoot();
  const io = sink(); let called = 0;
  const code = await run(["--tale", "auta-dodo", "--dry-run", "--include-unreviewed"], {
    root, env: {}, ...io, provider: { name: "fake", speak: async () => { called++; } },
  });
  assert.equal(code, 0);
  assert.equal(called, 0);
  assert.ok(!fs.existsSync(path.join(root, "public/audio")));
  assert.ok(!fs.existsSync(path.join(root, "build")));
  const text = io.out.join("\n");
  assert.match(text, /DRY RUN/);
  assert.match(text, /3 beats/);
  assert.match(text, /synthetic/);
});

test("fake provider: writes labelled synthetic files to build/narration-fake, never to public/audio", async () => {
  const root = makeRoot();
  const io = sink();
  const code = await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"], { root, env: {}, ...io, sleep: noSleep });
  assert.equal(code, 0);
  assert.ok(!fs.existsSync(path.join(root, "public/audio")));
  const dir = path.join(root, "build/narration-fake/auta-dodo");
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith(".opus")).sort(), ["01.synthetic.opus", "02.synthetic.opus", "03.synthetic.opus"]);
  const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  assert.equal(m.label, "synthetic");
  assert.equal(m.provider, "fake");
  assert.equal(m.tale, "auta-dodo");
  assert.equal(m.entries.length, 3);
  assert.match(m.entries[0].key, /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(m).includes("SECRET"));
});

test("a second run is served from the cache and calls the provider zero times", async () => {
  const root = makeRoot();
  const args = ["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"];
  await run(args, { root, env: {}, ...sink(), sleep: noSleep });
  let called = 0;
  const base = createFakeProvider();
  const counting = { ...base, speak: async (x) => { called++; return base.speak(x); } };
  const code = await run(args, { root, env: {}, ...sink(), sleep: noSleep, provider: counting });
  assert.equal(code, 0);
  assert.equal(called, 0);
});

test("the raw provider cache lives in .cache/audio/<slug>, never under public/ (N1)", async () => {
  const root = makeRoot();
  await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"], { root, env: {}, ...sink(), sleep: noSleep });
  const dir = path.join(root, ".cache/audio/auta-dodo");
  assert.equal(fs.readdirSync(dir).filter((f) => f.endsWith(".bin")).length, 3);
  assert.ok(!fs.existsSync(path.join(root, "public/audio/.cache")));
  assert.ok(!fs.existsSync(path.join(root, "build/narration-fake/.cache")));
});

test("the repo has no public/audio/.cache and narrate.mjs never puts a cache under public/ (N1)", () => {
  const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
  assert.ok(!fs.existsSync(path.join(repo, "public/audio/.cache")), "public/audio/.cache would ship in dist/client");
  const src = fs.readFileSync(path.join(repo, "scripts/narrate.mjs"), "utf8");
  assert.doesNotMatch(src, /const cacheDir = [^\n]*(publicDir|outDir)/);
  assert.match(src, /const cacheDir = path\.join\(root, "\.cache\/audio", slug\)/);
});

test("never overwrites a human-recorded file: the beat is skipped and the bytes are untouched", async () => {
  const root = makeRoot();
  const human = path.join(root, "public/audio/auta-dodo/02.opus");
  fs.mkdirSync(path.dirname(human), { recursive: true });
  fs.writeFileSync(human, "HUMAN");
  const io = sink();
  const code = await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"], { root, env: {}, ...io, sleep: noSleep });
  assert.equal(code, 0);
  assert.equal(fs.readFileSync(human, "utf8"), "HUMAN");
  const m = JSON.parse(fs.readFileSync(path.join(root, "build/narration-fake/auta-dodo/manifest.json"), "utf8"));
  assert.equal(m.entries.find((e) => e.n === 2).status, "skipped-human");
  assert.equal(m.entries.length, 3);
});

test("a tale JSON whose id differs from the requested id, or whose audio points at another tale, is refused", async () => {
  const root = makeRoot(makeTale({ id: "gizo-lion" }));
  fs.copyFileSync(path.join(root, "public/data/tales/gizo-lion.json"), path.join(root, "public/data/tales/auta-dodo.json"));
  let io = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"], { root, env: {}, ...io, sleep: noSleep }), 1);
  assert.match(io.err.join("\n"), /id/);

  const t = makeTale();
  t.beats[0].audio = { src: "audio/gizo-lion/01.spitch.opus", kind: "spitch", durationSec: 1 };
  const root2 = makeRoot(t);
  io = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"], { root: root2, env: {}, ...io, sleep: noSleep }), 1);
  assert.match(io.err.join("\n"), /another tale/);
});

test("a tale id that is not a plain slug is a usage error", async () => {
  const io = sink();
  assert.equal(await run(["--tale", "../etc", "--dry-run"], { root: makeRoot(), env: {}, ...io }), 2);
});

test("a run prints no licence warning and still writes every eligible beat", async () => {
  const root = makeRoot(makeTale());
  const io = sink();
  const code = await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed"], { root, env: {}, ...io, sleep: noSleep });
  assert.equal(code, 0);
  assert.equal(io.err.concat(io.out).filter((l) => /^WARNING/.test(l)).length, 0);
  assert.equal(fs.readdirSync(path.join(root, "build/narration-fake/auta-dodo")).filter((f) => f.endsWith(".opus")).length, 3);
});

test("a real-provider run writes to public/audio with no licence key or notice (gate removed, D10)", async () => {
  const root = makeRoot(makeTale());
  const io = sink();
  const provider = { name: "spitch", speak: async ({ text }) => ({ bytes: Buffer.from("x" + text) }) };
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed", "--paid-pack"], { root, env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider });
  assert.equal(code, 0);
  assert.ok(!fs.existsSync(path.join(root, "build/narration-review")));
  const dir = path.join(root, "public/audio/auta-dodo");
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith(".opus")).sort(), ["01.synthetic.opus", "02.synthetic.opus", "03.synthetic.opus"]);
  const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  assert.equal(m.label, "synthetic");
  assert.ok(!("licence" in m) && !("reviewOnly" in m));
  assert.ok(!io.out.concat(io.err).some((l) => /NOT OBTAINED|permission/i.test(l)));
  assert.ok(!(io.out.concat(io.err).join("\n")).includes(KEY));
});

test("the live spitch provider without SPITCH_API_KEY is a usage error that names the variable and prints no value", async () => {
  const io = sink();
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed", "--provider", "spitch"], { root: makeRoot(), env: {}, ...io });
  assert.equal(code, 2);
  assert.match(io.err.join("\n"), /SPITCH_API_KEY/);
});

test("--max-chars stops a run before any call", async () => {
  const root = makeRoot();
  let called = 0;
  const io = sink();
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed", "--max-chars", "10"], { root, env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider: { name: "spitch", speak: async () => { called++; } } });
  assert.equal(code, 1);
  assert.equal(called, 0);
});

test("estimateSeconds is positive and grows with length", () => {
  assert.ok(estimateSeconds("a") > 0);
  assert.ok(estimateSeconds("a".repeat(100)) > estimateSeconds("a".repeat(10)));
});

// ---- D24: cost cap, key probe, 402 handling (narrate-a-tale live flow) ----
test("--max-usd below the estimate stops a live run before any call and names the numbers", async () => {
  const root = makeRoot();
  let called = 0;
  const io = sink();
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed", "--max-usd", "0.0001"], { root, env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider: { name: "spitch", speak: async () => { called++; } } });
  assert.equal(code, 1);
  assert.equal(called, 0);
  assert.match(io.err.join("\n"), /exceeds --max-usd 0\.0001/);
  assert.ok(!io.out.concat(io.err).join("\n").includes(KEY));
});

test("the default cap is $2.50 per tale per run: a small tale passes, an estimate above it is refused", async () => {
  const io = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--include-unreviewed"], { root: makeRoot(), env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider: { name: "spitch", speak: async () => ({ bytes: Buffer.from("x") }) } }), 0);
  const big = makeTale();
  big.beats = [{ n: 1, ha: "a".repeat(40000), audio: null }];
  big.review.haSha256 = sha("a".repeat(40000));
  const io2 = sink();
  let called = 0;
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed", "--max-chars", "99999"], { root: makeRoot(big), env: { SPITCH_API_KEY: KEY }, ...io2, sleep: noSleep, provider: { name: "spitch", speak: async () => { called++; } } });
  assert.equal(code, 1);
  assert.equal(called, 0);
  assert.match(io2.err.join("\n"), /--max-usd 2\.5/);
});

test("--max-usd is not applied to the fake provider (it costs nothing) and a bad value is a usage error", async () => {
  const io = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--provider", "fake", "--include-unreviewed", "--max-usd", "0"], { root: makeRoot(), env: {}, ...io, sleep: noSleep }), 0);
  assert.equal(await run(["--tale", "auta-dodo", "--max-usd", "abc"], { root: makeRoot(), env: {}, ...sink() }), 2);
});

test("a 402 on synthesis stops the run, exits 3 with BLOCKED and the owner top-up line, and never prints the key", async () => {
  const io = sink();
  let called = 0;
  const provider = { name: "spitch", speak: async () => { called++; throw new SpeechError(402, `payment required for ${KEY}`, KEY); } };
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root: makeRoot(), env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider });
  assert.equal(code, 3);
  const all = io.out.concat(io.err).join("\n");
  assert.match(all, /BLOCKED/);
  assert.match(all, /top up/i);
  assert.match(all, /--provider fake/);
  assert.ok(!all.includes(KEY));
  assert.ok(called <= 3, "workers stop after the first 402");
});

test("--probe makes one GET /voices with the key, prints only the status, and needs the key", async () => {
  const seen = [];
  const fetchImpl = async (url, init) => { seen.push([url, init]); return { status: 200, ok: true, text: async () => "[]" }; };
  const io = sink();
  assert.equal(await run(["--probe", "--provider", "spitch"], { env: { SPITCH_API_KEY: KEY }, ...io, fetchImpl }), 0);
  assert.equal(seen.length, 1);
  assert.equal(seen[0][0], "https://api.spitch.app/v1/voices");
  assert.equal(seen[0][1].method ?? "GET", "GET");
  assert.match(io.out.join("\n"), /probe: 200/);
  assert.ok(!io.out.concat(io.err).join("\n").includes(KEY));
  const io2 = sink();
  assert.equal(await run(["--probe", "--provider", "spitch"], { env: {}, ...io2, fetchImpl }), 2);
  assert.match(io2.err.join("\n"), /SPITCH_API_KEY/);
  const io3 = sink();
  assert.equal(await run(["--probe", "--provider", "spitch"], { env: { SPITCH_API_KEY: KEY }, ...io3, fetchImpl: async () => ({ status: 401, ok: false, text: async () => "no" }) }), 1);
  assert.match(io3.out.concat(io3.err).join("\n"), /401/);
});

// ---- TATSU-SI-61 / D26 / D30: Gemini 3.8 Flash TTS is the default provider; Spitch is a fallback; fake is for tests ----
const GKEY = ["AIza", "q".repeat(35)].join(""); // built at run time, like KEY
const here = path.dirname(new URL(import.meta.url).pathname);
const repoRoot = path.resolve(here, "../..");

test("config/voices.json: provider order gemini, spitch, fake, and the three D30 Voice Design ids exactly", () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(repoRoot, "config/voices.json"), "utf8"));
  assert.deepEqual(cfg.providers, ["gemini", "spitch", "fake"]);
  assert.equal(cfg.gemini.model, "gemini-3.8-flash-tts");
  assert.deepEqual(cfg.gemini.voices, { male: "voice_qeanv3czt2hb", female: "voice_zv4j2l3z45uf", dodo: "voice_bm03xb340plq" });
  assert.deepEqual(cfg.encode, { format: "ogg_opus", channels: 1, sampleRateHz: 24000, bitrateKbps: 28 });
  // the ids must also be written in D30 (never invented)
  const d30 = fs.readFileSync(path.join(repoRoot, "docs/decisions.md"), "utf8");
  for (const id of Object.values(cfg.gemini.voices)) assert.ok(d30.includes(id), id);
  assert.ok(!/AIza|sk-/.test(JSON.stringify(cfg)), "no key in config");
  assert.equal(loadVoices(makeRoot()).providers[0], "gemini", "falls back to the repo config when the root has none");
});

test("Gemini client: key goes in x-goog-api-key, never the URL; request shape; 429 retries; errors hide the key", async () => {
  const calls = [], sleeps = [];
  let n = 0;
  const wav = Buffer.from("RIFFfake");
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    n++;
    if (n === 1) return new Response("slow", { status: 429 });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "audio/L16;rate=24000", data: Buffer.from([1, 0, 2, 0]).toString("base64") } }] } }] }), { status: 200 });
  };
  const encoded = [];
  const p = createGeminiProvider({ apiKey: GKEY, fetchImpl, sleep: async (ms) => sleeps.push(ms), encode: async (b) => { encoded.push(b); return wav; } });
  const r = await p.speak({ text: "Sannu", voice: "voice_qeanv3czt2hb", style: "Warm", speed: 1, format: "ogg_opus" });
  assert.deepEqual([...r.bytes], [...wav]);
  assert.equal(sleeps.length, 1);
  const c = calls[1];
  assert.equal(c.url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent");
  assert.ok(!c.url.includes(GKEY) && !c.url.includes("key="));
  assert.equal(c.init.headers["x-goog-api-key"], GKEY);
  const body = JSON.parse(c.init.body);
  assert.equal(body.contents[0].parts[0].text, "Sannu");
  assert.equal(body.contents[0].parts[0].speechMetadata.style, "Warm");
  assert.deepEqual(body.generationConfig.responseModalities, ["AUDIO"]);
  assert.equal(body.generationConfig.speechConfig.voiceConfig.voice, "voice_qeanv3czt2hb");
  assert.equal(Buffer.from(encoded[0]).subarray(0, 4).toString(), "RIFF", "PCM is wrapped as WAV before the encoder");

  const bad = createGeminiProvider({ apiKey: GKEY, sleep: noSleep, encode: async (b) => b, fetchImpl: async () => new Response(`denied for ${GKEY} and ${encodeURIComponent(GKEY)}`, { status: 403 }) });
  await assert.rejects(() => bad.speak({ text: "a", voice: "v", style: "s" }), (e) => {
    assert.ok(e instanceof SpeechError);
    assert.equal(e.status, 403);
    assert.match(e.message, /^Gemini 403/);
    assert.ok(!(e.message + e.body + e.stack).includes(GKEY));
    return true;
  });
  const net = createGeminiProvider({ apiKey: GKEY, sleep: noSleep, encode: async (b) => b, fetchImpl: async () => { throw new Error(`connect failed ?key=${GKEY}`); } });
  await assert.rejects(() => net.speak({ text: "a", voice: "v" }), (e) => !(e.message + e.stack).includes(GKEY));
});

test("the default provider is gemini (config order), with the config's male voice and style, written as .synthetic.opus", async () => {
  const root = makeRoot();
  const io = sink();
  const seen = [];
  const provider = { name: "gemini", speak: async (req) => { seen.push(req); return { bytes: Buffer.from("x" + req.text) }; } };
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root, env: { GEMINI_API_KEY: GKEY }, ...io, sleep: noSleep, provider });
  assert.equal(code, 0);
  assert.equal(seen.length, 3);
  assert.equal(seen[0].voice, "voice_qeanv3czt2hb", "auta-dodo is a male-narrator tale in D17");
  assert.match(seen[0].style, /Hausa/);
  const dir = path.join(root, "public/audio/auta-dodo");
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith(".opus")).sort(), ["01.synthetic.opus", "02.synthetic.opus", "03.synthetic.opus"]);
  const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  assert.equal(m.provider, "gemini");
  assert.equal(m.label, "synthetic");
  assert.equal(m.model, "gemini-3.8-flash-tts");
  assert.match(m.note, /^Synthetic voice \(AI\)\. Not human narration/);
  assert.ok(!JSON.stringify(m).includes(GKEY));
  // dry run names the provider without a key
  const io2 = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--include-unreviewed", "--dry-run"], { root, env: {}, ...io2 }), 0);
  assert.match(io2.out.join("\n"), /provider gemini/);
});

test("a gemini live run without GEMINI_API_KEY exits 2, names only the variable, and makes no call", async () => {
  const io = sink();
  let called = 0;
  const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root: makeRoot(), env: { SPITCH_API_KEY: KEY }, ...io, fetchImpl: async () => { called++; } });
  assert.equal(code, 2);
  assert.match(io.err.join("\n"), /GEMINI_API_KEY/);
  assert.equal(called, 0);
});

test("--probe (default gemini) checks GEMINI_API_KEY: missing exits 2; present sends it in a header, prints only the status", async () => {
  const seen = [];
  const fetchImpl = async (url, init) => { seen.push([url, init]); return { status: 200, ok: true, text: async () => "{}" }; };
  const io = sink();
  assert.equal(await run(["--probe"], { env: {}, ...io, fetchImpl }), 2);
  assert.match(io.err.join("\n"), /GEMINI_API_KEY/);
  assert.equal(seen.length, 0);
  const io2 = sink();
  assert.equal(await run(["--probe"], { env: { GEMINI_API_KEY: GKEY, SPITCH_API_KEY: KEY }, ...io2, fetchImpl }), 0);
  assert.equal(seen.length, 1);
  assert.ok(!seen[0][0].includes(GKEY));
  assert.equal(seen[0][1].headers["x-goog-api-key"], GKEY);
  assert.match(io2.out.join("\n"), /probe: 200/);
  assert.ok(!io2.out.concat(io2.err).join("\n").includes(GKEY));
  const io3 = sink();
  assert.equal(await run(["--probe"], { env: { GEMINI_API_KEY: GKEY }, ...io3, fetchImpl: async () => ({ status: 403, ok: false, text: async () => `no ${GKEY}` }) }), 1);
  assert.ok(!io3.out.concat(io3.err).join("\n").includes(GKEY));
});

test("the gemini key never reaches stdout, stderr, console, the manifest or an error message (spy)", async () => {
  const spied = [];
  const orig = { log: console.log, error: console.error, warn: console.warn, info: console.info };
  for (const k of Object.keys(orig)) console[k] = (...a) => spied.push(a.join(" "));
  const io = sink();
  try {
    const root = makeRoot();
    const provider = { name: "gemini", speak: async () => { throw new SpeechError(500, `boom ${GKEY}`, GKEY, "Gemini"); } };
    const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root, env: { GEMINI_API_KEY: GKEY }, ...io, sleep: noSleep, provider });
    assert.equal(code, 1);
    const manifest = fs.readFileSync(path.join(root, "public/audio/auta-dodo/manifest.json"), "utf8");
    assert.ok(!manifest.includes(GKEY));
  } finally { Object.assign(console, orig); }
  assert.ok(!io.out.concat(io.err, spied).join("\n").includes(GKEY));
});

test("--max-usd still refuses an over-estimate for gemini before any call, and 0 refuses every live run", async () => {
  let called = 0;
  const provider = { name: "gemini", speak: async () => { called++; return { bytes: Buffer.from("x") }; } };
  const io = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--include-unreviewed", "--max-usd", "0"], { root: makeRoot(), env: { GEMINI_API_KEY: GKEY }, ...io, sleep: noSleep, provider }), 1);
  assert.equal(called, 0);
  assert.match(io.err.join("\n"), /exceeds --max-usd 0/);
  const big = makeTale();
  big.beats = [{ n: 1, ha: "a".repeat(400000), audio: null }];
  big.review.haSha256 = sha("a".repeat(400000));
  const io2 = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--include-unreviewed", "--max-chars", "9999999"], { root: makeRoot(big), env: { GEMINI_API_KEY: GKEY }, ...io2, sleep: noSleep, provider }), 1);
  assert.equal(called, 0);
  assert.match(io2.err.join("\n"), /--max-usd 2\.5/);
});

test("--provider spitch and --provider fake still work; an unknown provider is a usage error", async () => {
  const io = sink();
  let used = null;
  const provider = { name: "spitch", speak: async (req) => { used = req; return { bytes: Buffer.from("x") }; } };
  assert.equal(await run(["--tale", "auta-dodo", "--include-unreviewed", "--provider", "spitch"], { root: makeRoot(), env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider }), 0);
  assert.equal(used.voice, "aliyu", "spitch narrator voice comes from config (D17), not the gemini id");
  assert.equal(await run(["--tale", "auta-dodo", "--include-unreviewed", "--provider", "fake"], { root: makeRoot(), env: {}, ...sink(), sleep: noSleep }), 0);
  const io2 = sink();
  assert.equal(await run(["--tale", "auta-dodo", "--provider", "bogus"], { root: makeRoot(), env: {}, ...io2 }), 2);
});
