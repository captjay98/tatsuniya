// IFACE 7.1 (IFACE-R7.1; IFACE-P12). The `iface:speech-adapter` and `iface:audio-names` blocks of docs/interfaces.md (sections 9.1, 9.2)
// against src/lib/speech-adapter.js, config/voices.json, scripts/narrate.mjs and the audio files and tale beats on disk.
// Where a block and the code differ today the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry.
// No network call is made: the adapters get an injected fetch.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { GEMINI_MODEL, SpeechError, createFakeAdapter, createGeminiAdapter, createSpitchAdapter, geminiFromEnv, spitchFromEnv } from "../../src/lib/speech-adapter.js";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const blocks = parse(read("docs/interfaces.md")).blocks;
const speech = blocks.get("speech-adapter") ?? "";
const names = blocks.get("audio-names") ?? "";
const voices = JSON.parse(read("config/voices.json"));
const ISSUES = read("docs/spec-issues.md");
const PACK = JSON.parse(read("config/pack.json")) as { audioBeatMaxBytes: number };
const KEY = "AIzaSyFAKEKEYFORTESTSONLY0123456789ab";

describe("iface:speech-adapter pin", () => {
  it("the block names the interface, both providers, the key rules and the error shape", () => {
    expect(speech).toMatch(/speak\(text: string, voice: string, opts\?:/);
    expect(speech).toMatch(/align\(audio: Uint8Array, text: string\)/);
    expect(speech).toMatch(/default provider: "gemini", fallback: "spitch"/);
    expect(speech).toContain(`models/${GEMINI_MODEL}:generateContent`);
    expect(speech).toMatch(/GEMINI_API_KEY from the environment only, sent in the x-goog-api-key header/);
    expect(speech).toMatch(/SPITCH_API_KEY/);
    expect(speech).toMatch(/SpeechError \{ status: integer, body: string \(first 300 chars\) \}/);
    expect(speech).toMatch(/Fake adapter for tests/);
  });

  it("config/voices.json matches the provider list, model and locked voices the block prints", () => {
    expect(voices.providers).toEqual(["gemini", "spitch", "fake"]);
    expect(voices.gemini.model).toBe(GEMINI_MODEL);
    expect(voices.gemini.voices.male).toBe("voice_qeanv3czt2hb");
    expect(voices.gemini.voices.female).toBe("voice_zv4j2l3z45uf");
    expect(voices.gemini.voices.dodo).toBe("voice_bm03xb340plq");
    for (const id of Object.values<string>(voices.gemini.voices)) expect(speech).toContain(id);
    expect(Object.values(voices.spitch.voices)).toEqual(["aliyu", "amina"]);
    for (const v of ["hasan", "aliyu", "amina", "zainab"]) expect(speech).toContain(v);
  });

  it("every adapter has speak and align, and the fake is deterministic with evenly spaced words", async () => {
    const fake = createFakeAdapter();
    const a = await fake.speak("Ga ta nan", "voice-x");
    const b = await fake.speak("Ga ta nan", "voice-x");
    expect(a.bytes).toEqual(b.bytes);
    expect(["mp3", "wav", "opus"]).toContain(a.format);
    const w = await fake.align(a.bytes, "Ga ta nan");
    expect(w.map((x: { w: string }) => x.w)).toEqual(["Ga", "ta", "nan"]);
    const first = w[0];
    const second = w[1];
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(second?.t0).toBeCloseTo(first?.t1 ?? Number.NaN, 6);
    for (const adapter of [createGeminiAdapter({ apiKey: KEY }), createSpitchAdapter({ apiKey: KEY }), fake]) {
      expect(typeof adapter.speak).toBe("function");
      expect(typeof adapter.align).toBe("function");
    }
  });

  it("Gemini: the key is sent in x-goog-api-key, never in the URL, and speak returns wav", async () => {
    const seen: { url: string; init: { headers: Record<string, string>; body: string } }[] = [];
    const pcm = Buffer.from([1, 2, 3, 4]).toString("base64");
    const fetchImpl = async (url: string, init: { headers: Record<string, string>; body: string }) => {
      seen.push({ url, init });
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { data: pcm, mimeType: "audio/L16;rate=24000" } }] } }] }), { status: 200 });
    };
    const r = await createGeminiAdapter({ apiKey: KEY, fetchImpl }).speak("Ga ta nan", voices.gemini.voices.male, { style: "warm" });
    expect(r.format).toBe("wav");
    expect(seen[0]?.url).toBe(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`);
    expect(seen[0]?.url).not.toContain(KEY);
    expect(seen[0]?.init.headers["x-goog-api-key"]).toBe(KEY);
    expect(seen[0]?.init.body).toContain("Ga ta nan");
  });

  it("Gemini align is a 501 SpeechError without an aligner", async () => {
    const e = await createGeminiAdapter({ apiKey: KEY }).align(new Uint8Array(1), "x").catch((x: unknown) => x);
    expect(e).toBeInstanceOf(SpeechError);
    expect((e as { status: number }).status).toBe(501);
  });

  it("SpeechError carries status and at most 300 body chars, and never the key in any form", async () => {
    const body = `${KEY} ${encodeURIComponent(KEY)} Bearer abc.def ${"x".repeat(500)}`;
    for (const make of [() => createGeminiAdapter({ apiKey: KEY, fetchImpl: async () => new Response(body, { status: 403 }) }), () => createSpitchAdapter({ apiKey: KEY, fetchImpl: async () => new Response(body, { status: 403 }) })]) {
      const e = await make().speak("t", "v").catch((x: unknown) => x) as SpeechError;
      expect(e).toBeInstanceOf(SpeechError);
      expect(e.status).toBe(403);
      expect(e.body.length).toBeLessThanOrEqual(300);
      expect(`${e.message}${e.body}${e.stack}`).not.toContain(KEY);
      expect(e.body).not.toContain("abc.def");
    }
  });

  it("a missing key refuses to build an adapter and never makes a call", () => {
    expect(() => createGeminiAdapter({})).toThrow(/GEMINI_API_KEY is not set/);
    expect(() => createSpitchAdapter({})).toThrow(/SPITCH_API_KEY is not set/);
  });

  it("the Spitch fallback posts to /speech with a bearer header (block: base, voices, auth)", async () => {
    expect(speech).toContain("https://api.spitch.app/v1");
    let seen: { url: string; headers: Record<string, string> } | undefined;
    const fetchImpl = async (url: string, init: { headers: Record<string, string> }) => { seen = { url, headers: init.headers }; return new Response(new Uint8Array([1])); };
    const r = await createSpitchAdapter({ apiKey: KEY, fetchImpl }).speak("t", "aliyu");
    expect(r.format).toBe("mp3");
    expect(seen?.url).toBe("https://api.spitch.app/v1/speech");
    expect(seen?.headers.Authorization).toBe(`Bearer ${KEY}`);
  });

  it("the encode settings in config/voices.json and scripts/narrate.mjs match the block's D17 line", () => {
    expect(names).toMatch(/ogg_opus, mono, 24 kHz, about 28 kbps/);
    expect(names).toMatch(/<= 100 KB per beat/);
    expect(voices.encode).toEqual({ format: "ogg_opus", channels: 1, sampleRateHz: 24000, bitrateKbps: 28 });
    const narrate = read("scripts/narrate.mjs");
    expect(narrate).toMatch(/"-ac", "1", "-ar", "24000", "-c:a", "libopus", "-b:a", "28k"/);
    expect(narrate).toMatch(/MAX_BEAT_BYTES/);
  });

  it("DRIFT IFACE 7.1: the beat limit is 100000 bytes in config/pack.json (what verify-tales enforces) but narrate.mjs allows 100 * 1024", () => {
    const pack = JSON.parse(read("config/pack.json"));
    expect(pack.audioBeatMaxBytes).toBe(100_000);
    expect(read("scripts/lib/verify-tales.mjs")).toMatch(/ctx\.pack\?\.audioBeatMaxBytes/);
    expect(read("scripts/narrate.mjs")).toMatch(/const MAX_BEAT_BYTES = 100 \* 1024;/);
    expect(100 * 1024).toBeGreaterThan(pack.audioBeatMaxBytes);
    expect(ISSUES).toMatch(/IFACE 7\.1 DRIFT: the beat audio limit/);
  });

  it("geminiFromEnv and spitchFromEnv refuse an empty environment and never call out", () => {
    expect(() => geminiFromEnv({})).toThrow(/GEMINI_API_KEY is not set/);
    expect(() => spitchFromEnv({})).toThrow(/SPITCH_API_KEY is not set/);
    expect(typeof geminiFromEnv({ GEMINI_API_KEY: KEY }).speak).toBe("function");
    expect(typeof spitchFromEnv({ SPITCH_API_KEY: KEY }).speak).toBe("function");
  });

  it("the block lists --provider gemini|spitch|fake and narrate.mjs names gemini", () => {
    expect(speech).toMatch(/--provider gemini\|spitch\|fake/);
    expect(read("scripts/narrate.mjs")).toMatch(/gemini/);
  });
});

describe("iface:audio-names pin", () => {
  const audioRoot = path.join(ROOT, "public/audio");
  const taleFiles = fs.readdirSync(path.join(ROOT, "public/data/tales")).filter((f) => f.endsWith(".json") && f !== "index.json");
  const NAME = /^(\d{2})(\.synthetic|\.spitch)?\.opus$/;

  it("the block names the two file patterns, the kinds, the beat rule and the duration rule", () => {
    expect(names).toMatch(/public\/audio\/<slug>\/<nn>\.opus\s+human narration/);
    expect(names).toMatch(/public\/audio\/<slug>\/<nn>\.synthetic\.opus\s+synthetic narration/);
    expect(names).toMatch(/\.spitch\.opus also accepted/);
    expect(names).toMatch(/kind = "human" \| "synthetic" \(legacy "spitch" accepted\)/);
    expect(names).toMatch(/Duration rule: durationSec >= words\[last\]\.t1 - 0\.05/);
    expect(names).toMatch(/Raw recordings, WAV masters and spike output stay out of the bundle/);
  });

  it("every file under public/audio is <slug>/<nn>[.synthetic|.spitch].opus, nothing raw, none over 100 KB", () => {
    const slugs = fs.readdirSync(audioRoot).filter((d) => !d.startsWith(".") && fs.statSync(path.join(audioRoot, d)).isDirectory());
    expect(slugs.length).toBeGreaterThan(0);
    for (const s of slugs) {
      for (const f of fs.readdirSync(path.join(audioRoot, s))) {
        if (f === "manifest.json") continue; // see the DRIFT test below
        expect(f, `${s}/${f}`).toMatch(NAME);
        expect(fs.statSync(path.join(audioRoot, s, f)).size, `${s}/${f} bytes`).toBeLessThanOrEqual(PACK.audioBeatMaxBytes);
      }
    }
  });

  it("every beat with audio names a file that exists under its own tale, with the number and the label its name implies", () => {
    let withAudio = 0;
    for (const f of taleFiles) {
      const tale = JSON.parse(read(`public/data/tales/${f}`));
      for (const [i, b] of (tale.beats ?? []).entries()) {
        const a = b.audio;
        if (!a) continue;
        withAudio++;
        const m = /^audio\/([^/]+)\/(\d{2})(\.synthetic|\.spitch)?\.opus$/.exec(a.src);
        expect(m, `${f} beat ${b.n ?? i + 1} src ${a.src}`).not.toBeNull();
        expect(m?.[1], `${f} folder`).toBe(tale.slug ?? tale.id);
        expect(Number(m?.[2]), `${f} number`).toBe(b.n ?? i + 1);
        expect(["human", "synthetic", "spitch"]).toContain(a.kind);
        if (a.kind === "synthetic") expect(m?.[3]).toBe(".synthetic");
        if (a.kind === "human") expect(m?.[3]).toBeUndefined();
        if (a.kind === "spitch") expect(m?.[3]).toBe(".spitch");
        expect(fs.existsSync(path.join(ROOT, "public", a.src)), `${a.src} on disk`).toBe(true);
        const words = (a.words ?? b.words ?? []) as { t1: number }[];
        if (words.length) expect(typeof a.durationSec, `${f} beat ${b.n} has a durationSec`).toBe("number");
        if (words.length) expect(a.durationSec, `${f} beat ${b.n} duration`).toBeGreaterThanOrEqual((words[words.length - 1]?.t1 ?? 0) - 0.05);
      }
    }
    expect(withAudio).toBeGreaterThan(0);
  });

  it("raw provider output stays out of the bundle: no public/audio/.cache, and dist/client/audio/.cache is absent when dist is built", () => {
    expect(fs.existsSync(path.join(audioRoot, ".cache")), "public/audio/.cache ships in dist").toBe(false);
    expect(read("scripts/narrate.mjs")).toMatch(/const cacheDir = path\.join\(root, "\.cache\/audio", slug\)/);
    const dist = path.join(ROOT, "dist/client");
    if (fs.existsSync(dist)) expect(fs.existsSync(path.join(dist, "audio/.cache")), "dist/client/audio/.cache (rebuild dist)").toBe(false);
  });

  it("DRIFT IFACE 7.1: narrate.mjs also writes <slug>/manifest.json and a gitignored public/audio/.cache the block does not name", () => {
    const extra = fs.readdirSync(audioRoot).flatMap((d) => (d.startsWith(".") || !fs.statSync(path.join(audioRoot, d)).isDirectory() ? [] : fs.readdirSync(path.join(audioRoot, d)).filter((f) => !NAME.test(f)).map((f) => `${d}/${f}`)));
    for (const e of extra) expect(e, "only manifest.json is allowed beside the opus files").toMatch(/\/manifest\.json$/);
    expect(read(".gitignore")).toMatch(/^\.cache\/$/m);
    expect(names).not.toMatch(/manifest\.json/);
    expect(ISSUES).toMatch(/IFACE 7\.1 DRIFT/);
  });
});
