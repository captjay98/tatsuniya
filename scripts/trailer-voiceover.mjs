// MKT 5.3 (MKT-R3.3). Plan or generate the trailer's voice-over through the narration pipeline's provider objects.
// Usage: node scripts/trailer-voiceover.mjs [--provider fake] [--dry-run] [--out build/trailer-vo]
// Exit: 0 ok, 1 a line failed, 2 usage, or a live provider asked for (the owner runs that step; this build makes no live call).
// Only the fake provider is wired today. Its files are placeholder bytes under build/, never under public/.
// The live voice-over (5.3's generation half) is a named OWNER step, not built here: the owner decides (spec-issues, MKT-R3.3 vs D26) and runs it with
// the key in their own environment, through the narration pipeline's SpeechAdapter (NA-1), with the cost cap and a stop on HTTP 400 or 429 (PL-8, NA-2).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createFakeProvider, loadVoices } from "./narrate.mjs";
import { planVoiceOver, generateVoiceOver, voiceLabel } from "./lib/trailer-voiceover.mjs";

const root = path.resolve(import.meta.dirname, "..");

export async function main(argv, io = { out: (s) => console.log(s), err: (s) => console.error(s) }) {
  let provider = "fake", dry = false, out = "build/trailer-vo";
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--provider") provider = argv[++i] ?? "";
    else if (a === "--dry-run") dry = true;
    else if (a === "--out") out = argv[++i] ?? out;
    else { io.err(`trailer-voiceover: unknown argument ${a}`); return 2; }
  }
  if (provider !== "fake") {
    io.err(`trailer-voiceover: --provider ${provider} is a live call. The owner runs that step with the key in the environment; this script only wires the fake provider (no live call is made).`);
    return 2;
  }
  let cfg;
  try { cfg = JSON.parse(fs.readFileSync(path.join(root, "config/trailer.json"), "utf8")); } catch (e) { io.err(`trailer-voiceover: cannot read config/trailer.json: ${e.message}`); return 2; }
  const voices = loadVoices(root);
  const plan = planVoiceOver(cfg, voices, provider);
  io.out(`${dry ? "DRY RUN: " : ""}trailer voice-over: ${plan.lines.length} lines, provider ${provider}, voice ${plan.voice}; the label for a real run would be "${voiceLabel(voices)}" (config/voices.json); nothing is sent`);
  if (dry) return 0;
  const m = await generateVoiceOver({ cfg, voices, provider: createFakeProvider(), outDir: path.resolve(root, out) });
  io.out(`wrote ${m.lines.length} placeholder files and manifest.json to ${out} (${m.warning})`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(`trailer-voiceover: ${e.message}`); process.exit(1); });
}
