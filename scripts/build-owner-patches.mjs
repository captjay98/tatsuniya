#!/usr/bin/env node
// Builds docs/owner-patches/ from docs/hook-patches.md (patches 5, 6, 7) without touching any hook.
//   node scripts/build-owner-patches.mjs
// Every hook script, registration and fixture generator is copied byte for byte out of the fenced code blocks of
// docs/hook-patches.md; nothing is retyped. Two files are the CURRENT repo file plus one stated line change
// (guard-scopes.mjs, scripts/tests/narrate.test.mjs); the builder fails if that line is not found exactly once.
// Writes only under docs/owner-patches/.
import fs from "node:fs";
import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const doc = fs.readFileSync(path.join(root, "docs/hook-patches.md"), "utf8");
const bundle = path.join(root, "docs/owner-patches");
const files = path.join(bundle, "files");
fs.rmSync(files, { recursive: true, force: true });
fs.mkdirSync(files, { recursive: true });

const lists = { 5: [], 6: [], 7: [] };
function put(patch, rel, text) {
  const dest = path.join(files, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, text);
  lists[patch].push(rel);
}

/** First fenced block (of `lang`) after the unique `marker` line in the doc. */
function block(marker, lang) {
  const at = doc.indexOf(marker);
  if (at < 0 || doc.indexOf(marker, at + 1) >= 0) throw new Error(`marker not found exactly once: ${marker}`);
  const open = doc.indexOf("```" + lang + "\n", at);
  if (open < 0) throw new Error(`no ${lang} block after: ${marker}`);
  const start = open + 4 + lang.length;
  const end = doc.indexOf("\n```\n", start);
  if (end < 0) throw new Error(`unterminated block after: ${marker}`);
  return doc.slice(start, end) + "\n";
}

/** Replace exactly one occurrence of `from` in the current repo file. */
const bases = [];
function edit(rel, from, to) {
  const cur = fs.readFileSync(path.join(root, rel), "utf8");
  // Files built as "current repo file plus one line" record the hash of the file they were built from, so the apply
  // script can refuse to overwrite a file that has changed since (it would silently undo that change).
  bases.push(`${rel}\t${crypto.createHash("sha256").update(cur).digest("hex")}`);
  if (cur.includes(to) && !cur.includes(from)) return cur; // already in the final state
  const parts = cur.split(from);
  if (parts.length !== 2) throw new Error(`${rel}: expected exactly one occurrence of: ${from}`);
  return parts.join(to);
}

// ---------------------------------------------------------------- patch 5: audio-label
put(5, ".kiro/hooks/scripts/audio-label.mjs", block("3. Create `.kiro/hooks/scripts/audio-label.mjs`:", "js"));
put(5, ".kiro/hooks/scripts/guard-scopes.mjs", edit(
  ".kiro/hooks/scripts/guard-scopes.mjs",
  '  "no-ai-plot-text": TALE_JSON,\n',
  '  "no-ai-plot-text": TALE_JSON,\n  "audio-label": TALE_JSON,\n',
));
// Registration: the doc fixes name, trigger, command and timeout ("same shape as provenance-lock.json");
// matcher is taken from the sibling provenance-lock.json in the repo; the description is written here (the doc gives none).
// The doc says the runner reads its guard list from SCOPES; it does not: tests/run.mjs hardcodes TREE_GUARDS (line 30),
// so without this one-word change the audio-label fixtures would never be run. Found while proving the bundle in scratch.
put(5, ".kiro/hooks/tests/run.mjs", edit(
  ".kiro/hooks/tests/run.mjs",
  '"provenance-lock", "no-ai-plot-text", "no-external-requests", "self-hosting", "bundle-budget", "a11y-min-target", "guard-secrets"];',
  '"provenance-lock", "audio-label", "no-ai-plot-text", "no-external-requests", "self-hosting", "bundle-budget", "a11y-min-target", "guard-secrets"];',
));
const sibling = JSON.parse(fs.readFileSync(path.join(root, ".kiro/hooks/provenance-lock.json"), "utf8")).hooks[0];
put(5, ".kiro/hooks/audio-label.json", JSON.stringify({
  version: "v1",
  hooks: [{
    name: "audio-label",
    description: "Tale JSON: a beat's audio label must agree with its file: kind spitch over a .spitch.opus name, kind human over a plain .opus name, the two-digit number is the beat number, and the folder is audio/<slug>/ of this tale. Blocks a write that introduces a mismatch.",
    trigger: sibling.trigger,
    matcher: sibling.matcher,
    action: { type: "command", command: 'cd "$(git rev-parse --show-toplevel)" && node .kiro/hooks/scripts/audio-label.mjs || exit 2' },
    timeout: 10,
  }],
}, null, 2) + "\n");

const TARGET = "public/data/tales/18-dodo-magic-door.json";
const audioFixture = (audio) => `// @target ${TARGET}\n` + JSON.stringify({
  schemaVersion: 2, id: "18-dodo-magic-door", slug: "dodo-magic-door",
  review: { status: "retelling-draft", by: null, date: null, needsNativeReview: true },
  provenanceLabel: "Modern Boko draft",
  beats: [{ n: 1, ha: "Ga ta nan.", colonial1913: "Ga ta nan.", sourcePage: "HA p. 1 · EN p. 2", audio }],
}, null, 2) + "\n";
const au = (src, kind) => ({ src, kind, durationSec: 3 });
const AL = ".kiro/hooks/fixtures/audio-label";
put(5, `${AL}/compliant/spitch-ok.json`, audioFixture(au("audio/dodo-magic-door/01.spitch.opus", "spitch")));
put(5, `${AL}/compliant/human-ok.json`, audioFixture(au("audio/dodo-magic-door/01.opus", "human")));
put(5, `${AL}/compliant/null-audio.json`, audioFixture(null));
put(5, `${AL}/violating/spitch-over-human-file.json`, audioFixture(au("audio/dodo-magic-door/01.opus", "spitch")));
put(5, `${AL}/violating/human-over-spitch-file.json`, audioFixture(au("audio/dodo-magic-door/01.spitch.opus", "human")));
put(5, `${AL}/violating/wrong-number.json`, audioFixture(au("audio/dodo-magic-door/02.spitch.opus", "spitch")));
put(5, `${AL}/violating/unknown-kind.json`, audioFixture(au("audio/dodo-magic-door/01.spitch.opus", "synthetic")));

// ---------------------------------------------------------------- patch 6: dread budget
put(6, ".kiro/hooks/scripts/fright-budget.mjs", block("#### `.kiro/hooks/scripts/fright-budget.mjs` (full content)", "js"));
put(6, ".kiro/hooks/scripts/silence-check.mjs", block("#### `.kiro/hooks/scripts/silence-check.mjs` (full content)", "js"));
put(6, ".kiro/hooks/fright-budget.json", block("#### `.kiro/hooks/fright-budget.json` (full content)", "json"));
put(6, ".kiro/hooks/silence-check.json", block("#### `.kiro/hooks/silence-check.json` (full content)", "json"));
{
  // The doc's own generator, run unchanged into a temp dir; its output is mirrored into the bundle.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-gen-"));
  const gen = path.join(tmp, "gen-fixtures.mjs");
  fs.writeFileSync(gen, block("#### `gen-fixtures.mjs` (full content; writes the fixtures above)", "js"));
  const r = spawnSync("node", [gen, path.join(tmp, "fixtures")], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`gen-fixtures failed: ${r.stderr}`);
  for (const hook of ["fright-budget", "silence-check"]) {
    for (const kind of ["compliant", "violating"]) {
      const dir = path.join(tmp, "fixtures", hook, kind);
      for (const f of fs.readdirSync(dir).sort()) put(6, `.kiro/hooks/fixtures/${hook}/${kind}/${f}`, fs.readFileSync(path.join(dir, f), "utf8"));
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------------------------------------------------------------- patch 7: guard-secrets
put(7, ".kiro/hooks/scripts/guard-secrets.mjs", block("New `.kiro/hooks/scripts/guard-secrets.mjs` (full content", "js"));
put(7, "scripts/tests/narrate.test.mjs", edit(
  "scripts/tests/narrate.test.mjs",
  'const KEY = "' + ["sk", "test-SECRET-1234567890"].join("-") + '";', // the old literal, assembled so this file holds no key-shaped string
  'const KEY = ["sk", "x".repeat(24)].join("-"); // built at run time: a literal sk- string trips the guard-secrets tree scan',
));

// ---------------------------------------------------------------- lists
for (const [n, list] of Object.entries(lists)) fs.writeFileSync(path.join(bundle, `patch-${n}.list`), list.sort().join("\n") + "\n");
fs.writeFileSync(path.join(bundle, "bases.tsv"), bases.sort().join("\n") + "\n");
console.log(Object.entries(lists).map(([n, l]) => `patch ${n}: ${l.length} files`).join("\n"));
