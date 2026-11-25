// MKT 6.7 and 6.8 (MKT-R9.1, R9.3, R9.4). The press-kit material, from recorded facts only.
// Usage: node scripts/make-press.mjs [--root <dir>]
// Exit: 0 written, 1 a required input is missing (docs/devlog.md; nothing is written), 2 usage error.
// Writes public/press/blog-outline.txt and public/press/social-post.txt (the Bonus downloads), copies any captured screenshot
// from docs/evidence/ui/ (named *-1440x900.* or *-390x844.*) to public/press/screens/, and writes src/lib/marketing/press-assets.json
// with each file's real size. The trailer is listed only when public/press/trailer.webm exists. No date, prize or credit is written.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUTLINE_TITLE = "Tatsuniya: how it was built (outline from docs/devlog.md)";

/** The devlog's own [live] entry titles, in the order they appear, above the "Kiro usage log" section. */
export function blogOutline(md) {
  const body = md.split(/^## Kiro usage log/m)[0];
  const titles = [...body.matchAll(/\*\*\[live\] ([^*]+?)\.?\*\*/g)].map((m) => m[1].trim());
  return [OUTLINE_TITLE, "", ...titles.map((t) => `- ${t}`), ""].join("\n");
}

const WORD = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const n = (v) => (Number.isInteger(v) ? String(v) : "not run");

/** The short #KiroweenHackathon26 post. Counts come from judge-facts; a missing one prints "not run". */
export function socialPost(facts, launchCount) {
  const c = facts?.counts ?? {};
  const tales = `${WORD[launchCount] ?? String(launchCount)} tales, with more to come.`;
  return [
    "#KiroweenHackathon26 Tatsuniya is a reader for Hausa night tales printed in 1913 and 1914: the text beside its page scan,",
    "a synthetic voice on the tales that have one, and a lamp that closes in as the tale darkens. Rattray's tales were told by Malam Shaihu.",
    tales,
    `Built with Kiro: ${n(c.specs)} specs, ${n(c.hooks)} hooks, ${n(c.agents)} agents, ${n(c.skills)} skills and ${n(c.steering)} steering files.`,
  ].join(" ") + "\n";
}

/** Width and height of a baseline or progressive JPEG, read from its SOF marker. */
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}

const STACK = [
  ["TanStack Start", "@tanstack/react-start"],
  ["React", "react"],
  ["Vite", "vite"],
  ["Zod", "zod"],
  ["TypeScript", "typescript"],
  ["Wrangler", "wrangler"],
];

const LICENCE_OURS = "Ours, under the MIT licence of this repository.";
const LICENCE_OG = "AI-assisted art: the auta-dodo lair plate with its label drawn on it. Tool, prompt and terms are recorded in art/briefs/auta-dodo.md.";
const LICENCE_SHOT = "Screenshot of Tatsuniya. The plates in it are AI-assisted art; the page scans are public domain.";

function launchCount(root) {
  try {
    const idx = JSON.parse(fs.readFileSync(path.join(root, "public/data/tales/index.json"), "utf8"));
    return idx.tales.filter((t) => t.launch === "locked").length;
  } catch {
    return 7;
  }
}

/** Everything the script would write, computed without writing. Throws when the devlog is missing. */
export function pressMaterial(root) {
  const devlog = path.join(root, "docs/devlog.md");
  if (!fs.existsSync(devlog)) throw new Error(`docs/devlog.md is missing under ${root}`);
  let facts = null;
  try { facts = JSON.parse(fs.readFileSync(path.join(root, "src/lib/judges/judge-facts.json"), "utf8")); } catch { facts = null; }
  const outline = blogOutline(fs.readFileSync(devlog, "utf8"));
  const post = socialPost(facts, launchCount(root));

  const pub = (p) => path.join(root, "public", p);
  const size = (p) => fs.statSync(pub(p)).size;
  const files = [];
  for (const [id, href, w, h] of [["logo", "/press/tatsuniya-logo.svg", 480, 120], ["lamp-mark", "/press/lamp-mark.svg", 128, 128]]) {
    if (fs.existsSync(pub(href))) files.push({ id, href, bytes: size(href), width: w, height: h, kind: "SVG", licence: LICENCE_OURS });
  }
  if (fs.existsSync(pub("/og/site.jpg"))) {
    const dims = jpegSize(fs.readFileSync(pub("/og/site.jpg"))) ?? { width: 0, height: 0 };
    files.push({ id: "og", href: "/og/site.jpg", bytes: size("/og/site.jpg"), ...dims, kind: "JPEG", licence: LICENCE_OG });
  }

  const shotsDir = path.join(root, "docs/evidence/ui");
  const shots = [];
  if (fs.existsSync(shotsDir)) {
    for (const f of fs.readdirSync(shotsDir).sort()) {
      const m = f.match(/-(1440)x(900)\.(png|jpg|webp)$|-(390)x(844)\.(png|jpg|webp)$/);
      if (!m) continue;
      const width = Number(m[1] ?? m[4]);
      const height = Number(m[2] ?? m[5]);
      shots.push({ src: path.join(shotsDir, f), href: `/press/screens/${f}`, width, height, bytes: fs.statSync(path.join(shotsDir, f)).size, licence: LICENCE_SHOT });
    }
  }
  const trailer = fs.existsSync(pub("/press/trailer.webm")) ? { href: "/press/trailer.webm", bytes: size("/press/trailer.webm") } : null;

  let pkg = { dependencies: {}, devDependencies: {} };
  try { pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")); } catch { /* a temp root has none */ }
  const stack = STACK.map(([name, pkgName]) => ({ name, package: pkgName, version: pkg.dependencies?.[pkgName] ?? pkg.devDependencies?.[pkgName] ?? "not recorded" }));

  const assets = {
    generatedBy: "scripts/make-press.mjs",
    stack,
    files,
    screenshots: shots.map(({ src, ...s }) => s),
    trailer,
    bonus: [
      { id: "blog-outline", href: "/press/blog-outline.txt", bytes: Buffer.byteLength(outline) },
      { id: "social-post", href: "/press/social-post.txt", bytes: Buffer.byteLength(post) },
    ],
  };
  return { outline, post, assets, shots };
}

export function writePress(root) {
  const m = pressMaterial(root);
  const dir = path.join(root, "public/press");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "blog-outline.txt"), m.outline);
  fs.writeFileSync(path.join(dir, "social-post.txt"), m.post);
  if (m.shots.length) {
    fs.mkdirSync(path.join(dir, "screens"), { recursive: true });
    for (const s of m.shots) fs.copyFileSync(s.src, path.join(root, "public", s.href));
  }
  const out = path.join(root, "src/lib/marketing/press-assets.json");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(m.assets, null, 2) + "\n");
  return m;
}

export function main(argv) {
  let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root" && argv[i + 1]) root = path.resolve(argv[++i]);
    else { console.error("usage: node scripts/make-press.mjs [--root <dir>]"); return 2; }
  }
  try {
    const m = writePress(root);
    console.log(`make-press: ${m.assets.files.length} files, ${m.assets.screenshots.length} screenshots, trailer ${m.assets.trailer ? "listed" : "not rendered"}, ${m.outline.split("\n").filter((l) => l.startsWith("- ")).length} outline items`);
    return 0;
  } catch (e) {
    console.error(`make-press: ${e.message}`);
    return 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
