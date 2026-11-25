// MKT 7.1 (MKT-R12.2). Draws the 1200x630 social image from the hero tale's lair plate, with the honest label on the image itself.
// Usage: node scripts/make-og.mjs [--out <file>]     Exit: 0 written, 1 the plate or ImageMagick is missing, 2 usage.
// Needs ImageMagick (`magick`), a dev tool like the plate renderer; the JPEG it writes (public/og/site.jpg) is committed and shipped.
// The plate is AI-assisted art (art/briefs/auta-dodo.md); the label says so. Commercial-use terms are recorded there, not here.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const OG_LABEL = "AI-assisted art";
const FONTS = ["/System/Library/Fonts/Supplemental/Georgia.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"];

/** @returns {{ input: string, output: string, args: string[] }} */
export function ogPlan(root, cfg, out) {
  const input = path.join(root, "public/art", cfg.heroTale, "lair.webp");
  if (!fs.existsSync(input)) throw new Error(`no plate for the hero tale "${cfg.heroTale}": ${input} is missing`);
  const output = out ?? path.join(root, "public/og/site.jpg");
  const font = FONTS.find((f) => fs.existsSync(f));
  const text = (size, x, y, s) => [...(font ? ["-font", font] : []), "-pointsize", String(size), "-fill", "#f6d58a", "-annotate", `+${x}+${y}`, s];
  const args = [
    input,
    "-resize", `${OG_WIDTH}x${OG_HEIGHT}^`, "-gravity", "center", "-extent", `${OG_WIDTH}x${OG_HEIGHT}`,
    // A soot band under the words so they hold contrast over the brightest part of the plate.
    "-fill", "rgba(9,7,10,0.72)", "-draw", `rectangle 0,${OG_HEIGHT - 150} ${OG_WIDTH},${OG_HEIGHT}`,
    "-gravity", "southwest",
    ...text(64, 48, 62, "Tatsuniya"),
    ...text(30, 48, 22, OG_LABEL),
    "-strip", "-sampling-factor", "4:2:0", "-quality", "78", "-interlace", "Plane",
    output,
  ];
  return { input, output, args };
}

function main(argv) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let out;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out" && argv[i + 1]) out = path.resolve(argv[++i]);
    else { console.error("usage: node scripts/make-og.mjs [--out <file>]"); return 2; }
  }
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));
  let plan;
  try { plan = ogPlan(root, cfg, out); } catch (e) { console.error(`make-og: ${e.message}`); return 1; }
  fs.mkdirSync(path.dirname(plan.output), { recursive: true });
  const r = spawnSync("magick", plan.args, { encoding: "utf8" });
  if (r.error || r.status !== 0) { console.error(`make-og: ImageMagick failed: ${r.error?.message ?? r.stderr}`); return 1; }
  console.log(`make-og: wrote ${plan.output} (${fs.statSync(plan.output).size} bytes)`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
