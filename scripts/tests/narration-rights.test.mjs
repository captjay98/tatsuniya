// CORP 4.7 (CORP-R6.1, CORP-R6.3): a human recording is refused unless docs/narration/<slug>.md records a written
// agreement. The template lives at docs/narration/AGREEMENT-TEMPLATE.md.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { checkNarrationRights, humanAudioFiles, REQUIRED_FIELDS } from "../lib/narration-rights.mjs";

const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(here, "../..");

const GOOD = `# Narration agreement: auta-dodo

- Narrator name: A. Narrator
- Credit line: Told by A. Narrator
- Dialect: Kano
- Right to publish and sell: yes, in the app and its video
- Payment: agreed and paid
- Signed: written agreement dated 2026-11-20, kept by the owner
- Aligner and version: none yet
`;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "rights-"));
const put = (root, slug, text) => { fs.mkdirSync(path.join(root, "docs/narration"), { recursive: true }); fs.writeFileSync(path.join(root, "docs/narration", `${slug}.md`), text); };

test("refuses when docs/narration/<slug>.md does not exist", () => {
  const r = checkNarrationRights("auta-dodo", { root: tmp() });
  assert.equal(r.ok, false);
  assert.match(r.problems.join("\n"), /docs\/narration\/auta-dodo\.md/);
});

test("accepts a filled agreement", () => {
  const root = tmp(); put(root, "auta-dodo", GOOD);
  assert.deepEqual(checkNarrationRights("auta-dodo", { root }), { ok: true, problems: [] });
});

test("names every missing field", () => {
  for (const f of REQUIRED_FIELDS.filter((x) => x.label !== "Aligner and version")) {
    const root = tmp();
    put(root, "auta-dodo", GOOD.split("\n").filter((l) => !l.startsWith(`- ${f.label}:`)).join("\n"));
    const r = checkNarrationRights("auta-dodo", { root });
    assert.equal(r.ok, false, f.label);
    assert.match(r.problems.join("\n"), new RegExp(f.label));
  }
});

test("a field left as the template placeholder does not count", () => {
  const root = tmp(); put(root, "auta-dodo", GOOD.replace("A. Narrator\n- Credit", "TODO\n- Credit"));
  assert.equal(checkNarrationRights("auta-dodo", { root }).ok, false);
  const root2 = tmp(); put(root2, "auta-dodo", GOOD.replace("Kano", "<dialect>"));
  assert.equal(checkNarrationRights("auta-dodo", { root: root2 }).ok, false);
});

test("the agreement must say yes to publishing and selling", () => {
  const root = tmp(); put(root, "auta-dodo", GOOD.replace("yes, in the app and its video", "no"));
  const r = checkNarrationRights("auta-dodo", { root });
  assert.equal(r.ok, false);
  assert.match(r.problems.join("\n"), /Right to publish and sell/);
});

test("rejects a slug that could leave the folder", () => {
  const r = checkNarrationRights("../secrets", { root: tmp() });
  assert.equal(r.ok, false);
  assert.match(r.problems.join("\n"), /slug/);
});

test("the template exists and carries every required field label, unfilled", () => {
  const t = fs.readFileSync(path.join(repo, "docs/narration/AGREEMENT-TEMPLATE.md"), "utf8");
  for (const f of REQUIRED_FIELDS) assert.ok(t.includes(`- ${f.label}:`), f.label);
  const root = tmp(); put(root, "x-tale", t);
  assert.equal(checkNarrationRights("x-tale", { root }).ok, false, "an unfilled template must be refused");
});

test("CLI exits 1 with no agreement and 0 with one", () => {
  const root = tmp();
  const cli = path.join(repo, "scripts/check-narration-rights.mjs");
  const bad = spawnSync("node", [cli, "auta-dodo", "--root", root], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  put(root, "auta-dodo", GOOD);
  const good = spawnSync("node", [cli, "auta-dodo", "--root", root], { encoding: "utf8" });
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.equal(spawnSync("node", [cli], { encoding: "utf8" }).status, 2);
});

test("narrate-handoff: a human <nn>.opus under public/audio is refused without an agreement", () => {
  const root = tmp();
  fs.mkdirSync(path.join(root, "public/audio/auta-dodo"), { recursive: true });
  fs.writeFileSync(path.join(root, "public/audio/auta-dodo/01.opus"), "x");
  const cli = path.join(repo, "scripts/check-narration-rights.mjs");
  const r = spawnSync("node", [cli, "auta-dodo", "--root", root, "--audio"], { encoding: "utf8" });
  assert.equal(r.status, 1);
  const none = tmp(); // no human files: nothing to refuse
  const ok = spawnSync("node", [cli, "auta-dodo", "--root", none, "--audio"], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
});

// ---- review round 1: B-1, S-4, S-5, N-5 ----
const with_ = (field, value) => GOOD.split("\n").map((l) => (l.startsWith(`- ${field}:`) ? `- ${field}: ${value}` : l)).join("\n");
const refused = (text, re) => {
  const root = tmp(); put(root, "auta-dodo", text);
  const r = checkNarrationRights("auta-dodo", { root });
  assert.equal(r.ok, false, text);
  if (re) assert.match(r.problems.join("\n"), re);
};

test("B-1: a value with no letter or digit, or with <...> inside it, is a placeholder", () => {
  for (const v of ["?", "-", "...", "<name> or so", "Told by <name>"]) refused(with_("Narrator name", v), /Narrator name/);
  refused(with_("Credit line", "-"), /Credit line/);
});

test("B-1: Signed must not say no, not, pending or unsigned", () => {
  for (const v of ["no", "No, not yet", "not signed", "pending", "Pending the owner", "unsigned", "Unsigned draft"]) refused(with_("Signed", v), /Signed/);
});

test("B-1: the publish value is yes then a break, with no question mark", () => {
  for (const v of ["yes? not decided", "yesterday", "yes, maybe?", "yes?"]) refused(with_("Right to publish and sell", v), /publish/);
  const root = tmp(); put(root, "auta-dodo", with_("Right to publish and sell", "yes"));
  assert.equal(checkNarrationRights("auta-dodo", { root }).ok, true);
});

test("B-1: an agreement inside a code fence does not count, and a repeated label is flagged", () => {
  refused("```\n" + GOOD + "```\n", /missing/);
  refused(GOOD + "- Signed: written agreement dated 2026-11-21\n", /Signed.*(twice|more than once|duplicate)/i);
});

test("S-4: once human audio exists, Aligner and version must be a real value", () => {
  const root = tmp(); put(root, "auta-dodo", GOOD);
  fs.mkdirSync(path.join(root, "public/audio/auta-dodo"), { recursive: true });
  fs.writeFileSync(path.join(root, "public/audio/auta-dodo/01.opus"), "x");
  const r = checkNarrationRights("auta-dodo", { root, humanAudio: true });
  assert.equal(r.ok, false);
  assert.match(r.problems.join("\n"), /Aligner and version/);
  put(root, "auta-dodo", GOOD.replace("none yet", "whisper-timestamped 1.15, 40 words checked, worst offset 90 ms"));
  assert.equal(checkNarrationRights("auta-dodo", { root, humanAudio: true }).ok, true);
});

test("S-5: humanAudioFiles counts <nn>.wav, <nnn>.opus and beat.audio.kind human in the tale JSON; not synthetic", () => {
  const root = tmp(); const d = path.join(root, "public/audio/auta-dodo"); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "01.spitch.opus"), "x"); fs.writeFileSync(path.join(d, "02.synthetic.opus"), "x");
  assert.deepEqual(humanAudioFiles("auta-dodo", { root }), []);
  fs.writeFileSync(path.join(d, "01.wav"), "x"); fs.writeFileSync(path.join(d, "001.opus"), "x");
  assert.deepEqual(humanAudioFiles("auta-dodo", { root }).sort(), ["001.opus", "01.wav"]);
  const root2 = tmp(); fs.mkdirSync(path.join(root2, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root2, "public/data/tales/auta-dodo.json"), JSON.stringify({ beats: [{ n: 1, audio: { kind: "human", src: "x" } }] }));
  assert.equal(humanAudioFiles("auta-dodo", { root: root2 }).length, 1);
  const root3 = tmp(); fs.mkdirSync(path.join(root3, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root3, "public/data/tales/auta-dodo.json"), JSON.stringify({ beats: [{ n: 1, audio: { kind: "spitch", src: "x" } }] }));
  assert.equal(humanAudioFiles("auta-dodo", { root: root3 }).length, 0);
});

test("S-5: --audio refuses on a tale JSON that says human, and --all checks every slug with human audio", () => {
  const root = tmp(); fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root, "public/data/tales/auta-dodo.json"), JSON.stringify({ beats: [{ n: 1, audio: { kind: "human", src: "x" } }] }));
  const cli = path.join(repo, "scripts/check-narration-rights.mjs");
  assert.equal(spawnSync("node", [cli, "auta-dodo", "--root", root, "--audio"], { encoding: "utf8" }).status, 1);
  assert.equal(spawnSync("node", [cli, "--all", "--root", root], { encoding: "utf8" }).status, 1);
  put(root, "auta-dodo", with_("Aligner and version", "whisper 1.15, worst offset 90 ms"));
  assert.equal(spawnSync("node", [cli, "--all", "--root", root], { encoding: "utf8" }).status, 0);
  assert.equal(spawnSync("node", [cli, "--all", "--root", tmp()], { encoding: "utf8" }).status, 0);
});

test("S-5: the check is a step of npm run verify", () => {
  const src = fs.readFileSync(path.join(repo, "scripts/verify.mjs"), "utf8");
  assert.match(src, /check-narration-rights\.mjs/);
});

test("N-5: a bad slug is a usage error, exit 2", () => {
  const cli = path.join(repo, "scripts/check-narration-rights.mjs");
  assert.equal(spawnSync("node", [cli, "../x", "--root", tmp()], { encoding: "utf8" }).status, 2);
  assert.equal(spawnSync("node", [cli, "Bad_Slug", "--root", tmp()], { encoding: "utf8" }).status, 2);
});
