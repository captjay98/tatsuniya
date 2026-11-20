#!/usr/bin/env node
// Generate powers/tatsuniya/skills/<name>/SKILL.md from .kiro/skills/<name>/SKILL.md (the repo copies are the source).
// The power copy has the same body and a plugin front matter (quoted name and description, licence, compatibility, metadata).
//   node scripts/sync-power-skills.mjs --check        exit 0 when every power copy is current, 1 and a list when not
//   node scripts/sync-power-skills.mjs --write        rewrite the power copies, remove power copies whose source is gone
//   node scripts/sync-power-skills.mjs --check --self-test   prove --check catches drift on a temp copy (exit 0 when it does)
// Not generated: `deploy` and `kiro-writeup` (repo-only), `tale-text-rules` (power-only, derived from steering).
// Exit codes: 0 success, 1 drift found, 2 usage or read error.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync, cpSync, mkdtempSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(HERE, "..");
const REPO_ONLY = new Set(["deploy", "kiro-writeup"]);
const POWER_ONLY = new Set(["tale-text-rules"]);
const COMPAT_DEFAULT = "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro.";
const COMPAT_SCRIPTS = "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro.";
const COMPAT = {
  "browser-qa-matrix": COMPAT_SCRIPTS, "device-dogfood": COMPAT_SCRIPTS, "narrate-tale": COMPAT_SCRIPTS, "orca-lanes": COMPAT_SCRIPTS,
  "provenance-checker": COMPAT_SCRIPTS, "sound-design": COMPAT_SCRIPTS, "synthetic-narration": COMPAT_SCRIPTS,
  "fright-and-safety-rules": "A Tatsuniya-shaped repository. Works with Kiro.",
};

const split = (text) => {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!m) throw new Error("no front matter");
  return { fm: m[1], body: m[2] };
};
const field = (fm, key) => {
  const m = new RegExp(`^${key}:\\s*(.*)$`, "m").exec(fm);
  if (!m) throw new Error(`front matter lacks ${key}`);
  return m[1].trim().replace(/^"(.*)"$/, "$1");
};
const q = (s) => JSON.stringify(s);

export const render = (name, sourceText) => {
  const { fm, body } = split(sourceText);
  const n = field(fm, "name");
  if (n !== name) throw new Error(`${name}: front matter name is ${n}`);
  const head = [
    "---", `name: ${q(n)}`, `description: ${q(field(fm, "description"))}`, 'license: "MIT"',
    `compatibility: ${q(COMPAT[name] ?? COMPAT_DEFAULT)}`, "metadata:", '  author: "Jamal Ibrahim Umar"', '  version: "0.1.0"', "---", "",
  ].join("\n");
  return head + body;
};

const sources = (root) =>
  readdirSync(join(root, ".kiro/skills"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !REPO_ONLY.has(d.name) && existsSync(join(root, ".kiro/skills", d.name, "SKILL.md")))
    .map((d) => d.name).sort();

export const compare = (root) => {
  const problems = [];
  const want = sources(root);
  for (const s of want) {
    const dst = join(root, "powers/tatsuniya/skills", s, "SKILL.md");
    const expected = render(s, readFileSync(join(root, ".kiro/skills", s, "SKILL.md"), "utf8"));
    if (!existsSync(dst)) problems.push(`${s}: missing in the power`);
    else if (readFileSync(dst, "utf8") !== expected) problems.push(`${s}: power copy differs from the generated one`);
  }
  const pdir = join(root, "powers/tatsuniya/skills");
  for (const s of readdirSync(pdir)) {
    if (!want.includes(s) && !POWER_ONLY.has(s)) problems.push(`${s}: in the power but has no repo source`);
  }
  return problems;
};

export const write = (root) => {
  const done = [];
  for (const s of sources(root)) {
    const dst = join(root, "powers/tatsuniya/skills", s, "SKILL.md");
    mkdirSync(dirname(dst), { recursive: true });
    const expected = render(s, readFileSync(join(root, ".kiro/skills", s, "SKILL.md"), "utf8"));
    if (!existsSync(dst) || readFileSync(dst, "utf8") !== expected) { writeFileSync(dst, expected); done.push(`wrote ${s}`); }
  }
  const want = sources(root);
  for (const s of readdirSync(join(root, "powers/tatsuniya/skills"))) {
    if (!want.includes(s) && !POWER_ONLY.has(s)) { rmSync(join(root, "powers/tatsuniya/skills", s), { recursive: true }); done.push(`removed ${s}`); }
  }
  return done;
};

const main = () => {
  const args = process.argv.slice(2);
  const root = DEFAULT_ROOT;
  if (args.includes("--self-test")) {
    const tmp = mkdtempSync(join(tmpdir(), "tatsu-sync-"));
    cpSync(join(root, ".kiro/skills"), join(tmp, ".kiro/skills"), { recursive: true });
    cpSync(join(root, "powers/tatsuniya/skills"), join(tmp, "powers/tatsuniya/skills"), { recursive: true });
    const victim = join(tmp, "powers/tatsuniya/skills/compile-tale/SKILL.md");
    writeFileSync(victim, readFileSync(victim, "utf8") + "\ndrift\n");
    const found = compare(tmp);
    rmSync(tmp, { recursive: true, force: true });
    if (found.length === 1 && found[0].startsWith("compile-tale")) { console.log("self-test: drift detected"); return 0; }
    console.error(`self-test: expected one drift line for compile-tale, got ${JSON.stringify(found)}`);
    return 1;
  }
  if (args.includes("--write")) { const d = write(root); console.log(d.length ? d.join("\n") : "power skills already current"); return 0; }
  if (args.includes("--check")) {
    const p = compare(root);
    if (p.length) { console.error(p.join("\n")); console.error("run: node scripts/sync-power-skills.mjs --write"); return 1; }
    console.log(`power skills current (${sources(root).length} generated, ${POWER_ONLY.size} power-only)`);
    return 0;
  }
  console.error("usage: node scripts/sync-power-skills.mjs --check | --write [--self-test]");
  return 2;
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main());
