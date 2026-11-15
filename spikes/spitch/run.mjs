#!/usr/bin/env node
// Spitch Hausa listening spike (plan section 9): generate Clips A-D from Story 86 in modern Boko
// and 1914 spelling with every Hausa voice, then transcribe each clip back with word timestamps
// as a machine pre-screen. The human panel rating (>= 3 native speakers) is done with panel.html.
//
// Usage: SPITCH_API_KEY=... node spikes/spitch/run.mjs
// The key is read from the environment only and never written or logged.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const key = process.env.SPITCH_API_KEY;
if (!key) {
  console.error("SPITCH_API_KEY is not set");
  process.exit(1);
}
const API = "https://api.spitch.app/v1";
const tale = JSON.parse(fs.readFileSync(path.join(root, "mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));
const beat = (n) => tale.beats.find((b) => b.n === n);

// Clip D is beat 5 up to and including the women's cry "U, u, u!".
const upToCry = (s) => {
  const m = s.match(/U,\s*u,\s*u!?[’”"]?|U,\s*U,\s*U\.?[”"]?/i);
  return (m ? s.slice(0, m.index + m[0].length) : s).trim();
};
const clips = [
  { id: "A", label: "Opening call", modern: beat(1).ha, y1914: beat(1).colonial1913 },
  { id: "B", label: "Auta and the old woman", modern: beat(2).ha, y1914: beat(2).colonial1913 },
  { id: "C", label: "Seven stones", modern: beat(4).ha, y1914: beat(4).colonial1913 },
  { id: "D", label: "Morning alarm", modern: upToCry(beat(5).ha), y1914: upToCry(beat(5).colonial1913) },
];
const voices = ["hasan", "aliyu", "amina", "zainab"];
const plan = [];
for (const c of clips) {
  for (const v of voices) plan.push({ clip: c, spelling: "modern", voice: v, text: c.modern });
  for (const v of ["hasan", "amina"]) plan.push({ clip: c, spelling: "1914", voice: v, text: c.y1914 });
}

const outDir = path.join(here, "out");
fs.mkdirSync(outDir, { recursive: true });

async function tts(text, voice) {
  const r = await fetch(`${API}/speech`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice, language: "ha", speed: 1.0, format: "mp3" }),
  });
  if (!r.ok) throw new Error(`TTS ${voice} ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return Buffer.from(await r.arrayBuffer());
}

async function stt(file) {
  for (let attempt = 1; ; attempt++) {
    const form = new FormData();
    form.append("content", new Blob([fs.readFileSync(file)], { type: "audio/mpeg" }), path.basename(file));
    form.append("language", "ha");
    form.append("timestamp", "word");
    const r = await fetch(`${API}/transcriptions`, { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form });
    if (r.status === 429 && attempt < 6) {
      // Tier 1 rate limit: wait out the 60-second window.
      await new Promise((ok) => setTimeout(ok, 20000));
      continue;
    }
    if (!r.ok) throw new Error(`STT ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return r.json();
  }
}

// Word error rate against the source text, ignoring case, punctuation and hooked-letter differences.
const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ɓ/g, "b").replace(/ɗ/g, "d").replace(/ƙ/g, "k").replace(/ƴ/g, "y")
    .replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
function wer(ref, hyp) {
  const a = norm(ref), b = norm(hyp);
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return { wer: d[a.length][b.length] / a.length, refWords: a.length, hypWords: b.length };
}

const clipArg = process.argv.find((a) => a.startsWith("--clip="))?.slice(7);
const prev = fs.existsSync(path.join(here, "results.json")) ? JSON.parse(fs.readFileSync(path.join(here, "results.json"), "utf8")).results : [];
const failedNames = new Set(prev.filter((r) => r.error || !r.segments).map((r) => r.name));
const only = process.argv.includes("--one") ? plan.slice(0, 1)
  : process.argv.includes("--failed") ? plan.filter((p) => failedNames.has(`${p.clip.id}-${p.spelling}-${p.voice}`))
  : clipArg ? plan.filter((p) => p.clip.id === clipArg) : plan;
// Keep earlier results for clips not re-run.
const results = prev.filter((r) => !only.some((p) => `${p.clip.id}-${p.spelling}-${p.voice}` === r.name));
let seconds = 0;
for (const p of only) {
  const name = `${p.clip.id}-${p.spelling}-${p.voice}`;
  const file = path.join(outDir, `${name}.mp3`);
  try {
    if (!fs.existsSync(file)) fs.writeFileSync(file, await tts(p.text, p.voice));
    const tr = await stt(file);
    const text = tr.text ?? "";
    const words = tr.segments ?? tr.timestamps ?? [];
    const dur = words.length ? Number(words[words.length - 1].end ?? 0) : null;
    if (dur) seconds += dur;
    const score = wer(p.clip.modern, text);
    results.push({ name, clip: p.clip.id, label: p.clip.label, spelling: p.spelling, voice: p.voice, ...score, durationSec: dur, wordTimestamps: words.length, transcript: text, segments: words });
    console.log(`${name}: WER ${(score.wer * 100).toFixed(0)}% (${score.refWords} ref words), ${words.length} word timestamps, ~${dur ?? "?"}s`);
  } catch (e) {
    results.push({ name, error: String(e.message) });
    console.log(`${name}: ERROR ${e.message}`);
  }
}
fs.writeFileSync(path.join(here, "results.json"), JSON.stringify({ date: new Date().toISOString(), clips: clips.map(({ id, label, modern, y1914 }) => ({ id, label, modern, y1914 })), results }, null, 2));
console.log(`Approx generated speech: ${seconds.toFixed(0)}s (about $${(seconds * 0.0014).toFixed(2)} TTS + $${(seconds * 0.00042).toFixed(2)} STT)`);
