// MKT 5.3 (MKT-R3.3; MKT-P10). The trailer's voice-over plan and generator. It goes through the narration pipeline's own provider objects
// (scripts/narrate.mjs, the SpeechAdapter path; NA-1), takes the narrator-male voice and the label from config/voices.json, and writes
// nothing under public/ for the fake provider. No live call is made by anything in this file unless a caller hands it a live provider.
import fs from "node:fs";
import path from "node:path";
import { cacheKey } from "../narrate.mjs";
import { providerLabel } from "../../src/lib/tale-status.js";

const REPO = path.resolve(import.meta.dirname, "../..");

/** The closed-list label for a provider; a fake provider gets a label that can never be mistaken for real audio. */
export const labelFor = (provider) => (providerLabel(provider) ? `synthetic voice (${providerLabel(provider)})` : `synthetic voice (${provider}: placeholder, not audio)`);
/** The label of the default provider in config/voices.json (providers[0]). MKT-R3.3 named Spitch; D26 made Gemini the default (docs/spec-issues.md). */
export const voiceLabel = (voices) => labelFor(voices.providers?.[0] ?? "gemini");

/** Every spoken line of the trailer in time order: the English voice-over and the Hausa opener, each with a stable id. */
export function voiceOverLines(cfg) {
  const out = [];
  for (const s of cfg.shots) {
    if (s.vo) out.push({ id: s.id, text: s.vo, lang: "en", at: s.at });
    for (const h of cfg.hausaLines ?? []) if (h.shot === s.id) out.push({ id: h.id, text: h.text, lang: "ha", at: s.at });
  }
  return out.map((l, i) => ({ ...l, file: `vo-${String(i + 1).padStart(2, "0")}.synthetic.opus` }));
}

const FORMAT = "ogg_opus";

/** The plan: provider, voice (narrator-male role of that provider in config/voices.json), label and one request per line. No call is made. */
export function planVoiceOver(cfg, voices, provider) {
  const role = "male"; // config/trailer.json voice.role is "narrator-male" (the schema allows nothing else); its `id` is the Spitch-era name and is not used
  const voice = voices[provider]?.voices?.[role] ?? (provider === "fake" ? "fake" : undefined);
  const model = provider === "gemini" ? voices.gemini?.model : undefined;
  const style = provider === "gemini" ? voices.gemini?.style : undefined;
  const lines = voiceOverLines(cfg).map((l) => ({ ...l, req: { provider, model, text: l.text, voice, style, speed: 1, format: FORMAT } }));
  return { provider, voice, model, label: labelFor(provider), lines };
}

const inside = (child, parent) => { const r = path.relative(parent, child); return r === "" || (!r.startsWith("..") && !path.isAbsolute(r)); };

/** Generate (or reuse from cache) the line files in `outDir` and write manifest.json. Returns the manifest. */
export async function generateVoiceOver({ cfg, voices, provider, outDir }) {
  const fake = provider.name === "fake";
  if (fake && inside(path.resolve(outDir), path.join(REPO, "public"))) throw new Error("fake provider output must never go under public/ (placeholder bytes are not audio)");
  const plan = planVoiceOver(cfg, voices, provider.name);
  fs.mkdirSync(outDir, { recursive: true });
  const mf = path.join(outDir, "manifest.json");
  let prev = {};
  try { for (const e of JSON.parse(fs.readFileSync(mf, "utf8")).lines ?? []) prev[e.id] = e; } catch { prev = {}; }
  const lines = [];
  for (const l of plan.lines) {
    const key = cacheKey(l.req);
    const file = path.join(outDir, l.file);
    const base = { id: l.id, text: l.text, lang: l.lang, file: l.file, key, fake };
    if (prev[l.id]?.key === key && fs.existsSync(file)) { lines.push({ ...base, status: "cached" }); continue; }
    const { bytes } = await provider.speak(l.req);
    fs.writeFileSync(file, bytes);
    lines.push({ ...base, status: "generated" });
  }
  const manifest = {
    label: "synthetic",
    provider: provider.name,
    voice: plan.voice,
    model: plan.model ?? null,
    voiceLabel: plan.label,
    intendedLabel: voiceLabel(voices),
    note: fake ? "Placeholder bytes from the fake provider. Not audio, not a voice." : `${plan.label}. Not human narration. Not a reviewed reading.`,
    ...(fake ? { warning: "fake provider: files are placeholder bytes, not audio" } : {}),
    lines,
  };
  fs.writeFileSync(mf, JSON.stringify(manifest, null, 2) + "\n");
  return manifest;
}
