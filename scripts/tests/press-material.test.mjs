// MKT 6.8 (MKT-R9.3, MKT-R9.4): scripts/make-press.mjs builds the press-kit material from recorded facts only.
// The blog outline is the devlog's own [live] entry titles; the social post opens with #KiroweenHackathon26 and gives the Kiro
// counts of judge-facts; nothing claims a prize, a placing or a number of credits. Asset sizes are read from the files.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { blogOutline, socialPost, pressMaterial } from "../make-press.mjs";

const CLAIM = /\b(prize|prizes|winner|won|placed|placing|finalist|ranked)\b|\d[\d,.]*\s*(?:kiro\s+)?credits?\b|\bcredits?\s*[:=]?\s*\d/i;

test("the outline is the devlog's [live] entry titles, in order, and nothing else", () => {
  const md = "# Devlog\n\nIntro.\n\n**[live] 24 Nov 2026, first thing.** Body one.\n\n**[auto] 25 Nov 20:38 UTC.** commits\n\n**[live] 23 Nov 2026, second thing (with a note).** Body two.\n\n## Kiro usage log\n\n**[live] 1 Jan 2026, after the log.** no\n";
  const out = blogOutline(md);
  assert.equal(out.split("\n")[0], "Tatsuniya: how it was built (outline from docs/devlog.md)");
  const bullets = out.split("\n").filter((l) => l.startsWith("- "));
  assert.deepEqual(bullets, ["- 24 Nov 2026, first thing", "- 23 Nov 2026, second thing (with a note)"]);
});

test("the post opens with the hashtag, gives the judge-facts counts, credits Malam Shaihu and claims nothing", () => {
  const post = socialPost({ counts: { specs: 10, hooks: 22, agents: 16, skills: 21, steering: 21, workflows: 8 } }, 7);
  assert.ok(post.startsWith("#KiroweenHackathon26 "));
  assert.match(post, /10 specs, 22 hooks, 16 agents, 21 skills and 21 steering files/);
  assert.match(post, /Seven tales, with more to come/);
  assert.match(post, /Malam Shaihu/);
  assert.doesNotMatch(post, CLAIM);
  assert.ok(post.length <= 500);
  const missing = socialPost({ counts: {} }, 7);
  assert.match(missing, /not run/);
  assert.doesNotMatch(missing, /undefined/);
});

test("the real material: sizes from the files, the outline built from the real devlog", () => {
  const root = path.resolve(import.meta.dirname, "../..");
  const m = pressMaterial(root);
  const titles = new Set([...fs.readFileSync(path.join(root, "docs/devlog.md"), "utf8").matchAll(/\*\*\[live\] ([^*]+?)\.?\*\*/g)].map((x) => x[1].trim()));
  for (const l of m.outline.split("\n").filter((x) => x.startsWith("- "))) assert.ok(titles.has(l.slice(2)), l);
  for (const f of m.assets.files) assert.equal(fs.statSync(path.join(root, "public", f.href)).size, f.bytes, f.href);
  assert.doesNotMatch(m.outline + m.post, CLAIM);
  // the files the page links exist and are what the script writes from the same inputs
  const written = fs.readFileSync(path.join(root, "public/press/social-post.txt"), "utf8");
  assert.equal(written, m.post);
});

test("CLI: a root with no devlog exits 1 and writes nothing", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "press-"));
  try {
    const r = spawnSync(process.execPath, [path.resolve(import.meta.dirname, "../make-press.mjs"), "--root", tmp], { encoding: "utf8" });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /devlog/);
    assert.equal(fs.existsSync(path.join(tmp, "public/press")), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("CLI: an unknown flag exits 2", () => {
  const r = spawnSync(process.execPath, [path.resolve(import.meta.dirname, "../make-press.mjs"), "--nope"], { encoding: "utf8" });
  assert.equal(r.status, 2);
});
