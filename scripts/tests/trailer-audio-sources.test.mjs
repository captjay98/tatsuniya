// MKT 5.3 (MKT-R3.3; MKT-P10). The trailer's sound is synthesised; the only audio file is a synthetic voice-over made through the narration
// pipeline, labelled from config/voices.json. No live call is made here: the plan and the files come from the fake provider.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const text = (p) => fs.readFileSync(path.join(root, p), "utf8");
const cfg = read("config/trailer.json");
const voices = read("config/voices.json");
const { voiceLabel, voiceOverLines, planVoiceOver, generateVoiceOver } = await import("../lib/trailer-voiceover.mjs");
const { createFakeProvider } = await import("../narrate.mjs");
const { SOUND_CUES } = await import("../../src/lib/marketing/trailer-sound.ts");
const { VOICE_OVER } = await import("../../src/content/marketing/trailer.ts");

const SOURCES = ["src/lib/marketing/trailer-sound.ts", "src/lib/marketing/TrailerPlayer.tsx", "src/lib/marketing/TrailerStage.tsx"];

test("the trailer's code names no audio file, builds no <audio> or Audio element and fetches nothing", () => {
  for (const f of SOURCES) {
    assert.ok(fs.existsSync(path.join(root, f)), `${f} must exist (not skipped silently)`);
    const src = text(f);
    assert.ok(!/\.(mp3|m4a|wav|ogg|opus|flac|webm|mp4)\b/i.test(src), `${f} names an audio or video file`);
    assert.ok(!/new\s+Audio\s*\(|<audio|<video|\bfetch\s*\(|XMLHttpRequest|\.decodeAudioData/.test(src), `${f} loads media or requests something`);
  }
});

test("every sound cue in the shot list is a synthesised cue from the allow-list", () => {
  const known = new Set(SOUND_CUES);
  for (const s of cfg.shots) for (const c of s.sound) assert.ok(known.has(c), `${s.id}: unknown cue ${c}`);
  assert.equal(cfg.shots.flatMap((s) => s.sound).filter((c) => c === "peak-sting").length, 1);
});

test("the voice label comes from config/voices.json (providers[0]), not a hard-coded provider", () => {
  assert.equal(voiceLabel(voices), "synthetic voice (Gemini)");
  assert.equal(voiceLabel({ ...voices, providers: ["spitch", "gemini", "fake"] }), "synthetic voice (Spitch)");
  assert.equal(voiceLabel({ ...voices, providers: ["fake"] }), "synthetic voice (fake: placeholder, not audio)");
  assert.ok(cfg.endCard.labels.includes(voiceLabel(voices)));
});

test("the voice-over lines are the spoken lines of config/trailer.json, Hausa line included with lang ha", () => {
  const lines = voiceOverLines(cfg);
  assert.deepEqual(lines.map((l) => l.text), ["Hausa folk-tales, as they were first written down.", "Ga ta nan.", "You choose how dark.", "Every word traced to the page it came from.", "Tatsuniya."]);
  assert.equal(lines.find((l) => l.text === "Ga ta nan.").lang, "ha");
  assert.deepEqual(lines.map((l) => l.id), ["s2", "ga-ta-nan", "s4", "s6", "s9"]);
});

test("the plan uses the narrator-male voice of the chosen provider's config and says it is a plan", () => {
  const g = planVoiceOver(cfg, voices, "gemini");
  assert.equal(g.provider, "gemini");
  assert.equal(g.voice, voices.gemini.voices.male);
  assert.equal(g.label, "synthetic voice (Gemini)");
  assert.equal(g.lines.length, 5);
  const s = planVoiceOver(cfg, voices, "spitch");
  assert.equal(s.voice, voices.spitch.voices.male);
  assert.equal(s.label, "synthetic voice (Spitch)");
  assert.ok(g.lines.every((l) => /^vo-\d\d\.synthetic\.opus$/.test(l.file)));
});

test("generating with the fake provider writes labelled placeholder bytes, never to public/, and caches on a second run", async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "trailer-vo-"));
  let calls = 0;
  const base = createFakeProvider();
  const provider = { name: "fake", speak: (r) => { calls += 1; return base.speak(r); } };
  const m1 = await generateVoiceOver({ cfg, voices, provider, outDir: out });
  assert.equal(calls, 5);
  assert.equal(m1.provider, "fake");
  assert.equal(m1.label, "synthetic");
  assert.match(m1.warning, /not audio/);
  assert.ok(m1.lines.every((l) => l.status === "generated" && l.fake === true));
  for (const l of m1.lines) assert.match(fs.readFileSync(path.join(out, l.file), "utf8"), /^FAKE-NOT-AUDIO/);
  const m2 = await generateVoiceOver({ cfg, voices, provider, outDir: out });
  assert.equal(calls, 5, "a repeat run calls the provider zero times");
  assert.ok(m2.lines.every((l) => l.status === "cached"));
  assert.ok(!path.resolve(out).startsWith(path.join(root, "public")));
  fs.rmSync(out, { recursive: true, force: true });
});

test("generateVoiceOver refuses an output folder under public/ for the fake provider", async () => {
  await assert.rejects(generateVoiceOver({ cfg, voices, provider: createFakeProvider(), outDir: path.join(root, "public/audio/trailer") }), /fake/);
});

test("the script makes no live call: a live provider is refused with exit 2, and the fake dry run exits 0", () => {
  const run = (...a) => spawnSync(process.execPath, ["scripts/trailer-voiceover.mjs", ...a], { cwd: root, encoding: "utf8", env: { ...process.env, GEMINI_API_KEY: "", SPITCH_API_KEY: "" } });
  const live = run("--provider", "gemini");
  assert.equal(live.status, 2);
  assert.match(live.stderr, /owner/i);
  const dry = run("--dry-run");
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /DRY RUN/);
  assert.match(dry.stdout, /synthetic voice \(Gemini\)/);
  assert.match(dry.stdout, /5 lines/);
});

test("no voice-over audio is claimed or shipped while none exists", () => {
  const dir = path.join(root, "public/audio/trailer");
  if (VOICE_OVER.audio === null) assert.ok(!fs.existsSync(dir), "public/audio/trailer exists but VOICE_OVER.audio is null");
  else {
    const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
    assert.equal(m.label, "synthetic");
    assert.notEqual(m.provider, "fake");
    assert.equal(VOICE_OVER.audio.label, voiceLabel(voices));
  }
});
