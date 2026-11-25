// CORP 2.1 (CORP-R7.1 to R7.5, R7.7; property CORP-P13): scripts/verify-tales.mjs checks 1 to 5, one mutation per check.
// Each case builds a tiny repo root in a temp dir (--root), so the real tales are never touched.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { haHash, tokenise } from "../../src/lib/tale-core.js";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(repo, "scripts/verify-tales.mjs");

const HA = ["Wani ɗan sarki ya tafi gona.", "Ya ga ƙaton dodo a bakin rafi.", "Dodo ya tashi ya bi shi.", "Ya gudu ya koma gida.", "Ya kulle ƙofa da dare.", "Gari ya waye, ya tsira."];

function makeTale(ha = HA, patch = (t) => t) {
  const beats = ha.map((h, i) => ({
    n: i + 1,
    sceneId: "s1",
    artFocus: [0.5, 0.5],
    artZoom: 1,
    monster: false,
    isChant: false,
    isHikima: false,
    ha: h,
    colonial1913: h,
    en: "English.",
    sourcePage: "HA p. 1 · EN p. 1",
    sourceSpread: {
      ajamiImg: "scans/x/a.webp", textImg: "scans/x/b.webp", leftCaption: "L", rightCaption: "R",
      ajamiBox: { left: 0, top: 0, width: 100, height: 100 }, textBox: { left: 0, top: 0, width: 100, height: 100 },
    },
    audio: null,
    words: tokenise(h).map((w, j) => ({ w, t0: j * 0.4, t1: j * 0.4 + 0.3 })),
    notes: [],
    hotspots: [],
  }));
  const tale = {
    schemaVersion: 2, id: "test-tale", slug: "test-tale", number: 1, shortId: "1", roman: "I", night: 1,
    status: "retelling-draft", title: { ha: "Gwaji", en: "Test" },
    source: {
      collection: "tremearne-1913-1914", work: "w", author: "a", collectorTranslator: "c", year: 1913, hausaYear: 1914, story: 1,
      pages: "EN p. 1 · HA p. 1", hasAjami: false,
      scans: { primary: "https://archive.org/details/x", hausa: "https://archive.org/details/y" }, editorialNotes: [],
    },
    narrator: { name: "n", dialect: "Kano", year: 1914 },
    review: { status: "retelling-draft", by: null, date: null, haSha256: haHash(beats), needsNativeReview: true, linguistToneReviewed: false, note: "" },
    contentNotes: [],
    fright: {
      level: "night", dread: [0.1, 0.2, 0.3, 0.5, 0.3, 0.1], silenceBefore: [], interactive: null,
      events: [{ beat: 3, kind: "sound", score: 2 }],
      budget: { peakThreshold: 4, maxPeaks: 1, maxTotalScore: 8, minRecoverySeconds: 8, maxVibrationPulses: 2 },
    },
    scenes: { s1: { id: "s1", label: "Field", src: "art/test-tale/s1.avif", artSize: { w: 1376, h: 768 }, reason: "location", brief: "art/briefs/test-tale.md", aiAssisted: true, layers: [], alt: "A field." } },
    beats,
    hikima: { ha: "Hikima", en: "Wisdom", provenance: "ours" },
    prompts: [],
  };
  return patch(tale) ?? tale;
}

const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

/** A temp repo root holding config, one tale, and symlinks to the real fonts. */
function makeRoot(tale, { audioFiles = {} } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "verify-tales-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root, "public/data/tales/test-tale.json"), JSON.stringify(tale, null, 2));
  fs.mkdirSync(path.join(root, "art/briefs"), { recursive: true }); // CORP 8.2: a compiled tale's scene brief must exist
  fs.writeFileSync(path.join(root, "art/briefs/test-tale.md"), "# Plate brief: test-tale\n");
  fs.writeFileSync(path.join(root, "public/data/tales/index.json"), "not a tale, must be skipped");
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.symlinkSync(path.join(repo, "src/styles"), path.join(root, "src/styles"));
  fs.symlinkSync(path.join(repo, "public/fonts"), path.join(root, "public/fonts"));
  for (const [rel, bytes] of Object.entries(audioFiles)) {
    fs.mkdirSync(path.dirname(path.join(root, "public", rel)), { recursive: true });
    fs.writeFileSync(path.join(root, "public", rel), Buffer.alloc(bytes, 1));
  }
  return root;
}

const run = (root, ...args) => spawnSync("node", [script, "--root", root, ...args], { encoding: "utf8" });
const failLines = (r, check) => r.stdout.split("\n").filter((l) => l.includes(`[${check}]`));

test("a clean tale passes with exit 0, index.json is skipped, and the viewport check says it is skipped", () => {
  const r = run(makeRoot(makeTale()));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /viewport: skipped/);
  assert.doesNotMatch(r.stdout, /index\.json/);
});

test("schema: a missing key fails with exit 1 and names the file", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { delete t.roman; return t; })));
  assert.equal(r.status, 1);
  const l = failLines(r, "schema");
  assert.ok(l.length >= 1 && l[0].includes("test-tale.json") && l[0].includes("roman"), r.stdout);
});

test("schema: the legacy fright.shock key is rejected in a compiled tale", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.fright.shock = { beat: 3, once: true }; return t; })));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "schema").some((l) => l.includes("shock")), r.stdout);
});

test("parity: a word dropped from beat 2 fails and names beat 2", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.beats[1].words.pop(); return t; })));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "parity").some((l) => /beat 2\b/.test(l)), r.stdout);
});

test("parity: a beat numbered out of order fails", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.beats[2].n = 5; return t; })));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "parity").length >= 1, r.stdout);
});

test("hash: a stored haSha256 that differs fails", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.review.haSha256 = "0".repeat(64); return t; })));
  assert.equal(r.status, 1);
  assert.equal(failLines(r, "hash").length, 1, r.stdout);
});

test("hash: one changed byte in beat.ha (words kept in step) fails the hash only", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.beats[0].ha = t.beats[0].ha.replace("gona", "gonaa"); t.beats[0].words[5].w = "gonaa."; return t; })));
  assert.equal(r.status, 1);
  assert.equal(failLines(r, "hash").length, 1, r.stdout);
  assert.equal(failLines(r, "parity").length, 0, r.stdout);
});

test("fright: a budget above the site ceiling fails", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.fright.budget.maxPeaks = 4; return t; })));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "fright").some((l) => l.includes("maxPeaks")), r.stdout);
});

test("fright: a peak on the first beats breaks the quiet start", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.fright.events = [{ beat: 1, kind: "sound", score: 5 }]; return t; })));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "fright").some((l) => l.includes("quiet start")), r.stdout);
});

test("fright: a dread value above 1 fails", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.fright.dread[2] = 1.2; return t; })));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "fright").some((l) => l.includes("fright.dread.2")), r.stdout);
});

test("fright: a run of five beats above 0.7 needs a silenceBefore inside it", () => {
  const ha = [...HA, "Ya yi addu'a.", "Ya yi shiru."];
  const dread = [0.1, 0.8, 0.8, 0.9, 0.8, 0.8, 0.3, 0.1];
  const bad = run(makeRoot(makeTale(ha, (t) => { t.fright.dread = dread; t.fright.events = []; return t; })));
  assert.equal(bad.status, 1);
  assert.ok(failLines(bad, "fright").some((l) => l.includes("silenceBefore")), bad.stdout);
  const ok = run(makeRoot(makeTale(ha, (t) => { t.fright.dread = dread; t.fright.events = []; t.fright.silenceBefore = [2]; return t; })));
  assert.equal(ok.status, 0, ok.stdout);
  // a run of exactly four needs none
  const four = run(makeRoot(makeTale(ha, (t) => { t.fright.dread = [0.1, 0.8, 0.8, 0.9, 0.8, 0.3, 0.2, 0.1]; t.fright.events = []; return t; })));
  assert.equal(four.status, 0, four.stdout);
});

const withAudio = (patch) => makeTale(HA, (t) => { t.beats[0].audio = { src: "audio/test-tale/01.spitch.opus", kind: "spitch", durationSec: 2.5, voice: "aliyu", ...patch }; return t; });

test("audio: a present file of enough duration passes", () => {
  const r = run(makeRoot(withAudio({}), { audioFiles: { "audio/test-tale/01.spitch.opus": 5000 } }));
  assert.equal(r.status, 0, r.stdout);
});

test("audio: a missing file fails", () => {
  const r = run(makeRoot(withAudio({})));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "audio").some((l) => /beat 1\b/.test(l) && l.includes("missing")), r.stdout);
});

test("audio: a duration shorter than the last word end minus 0.05 s fails", () => {
  // beat 1 has 6 tokens, the last ends at 5 * 0.4 + 0.3 = 2.3; 2.2 < 2.25
  const r = run(makeRoot(withAudio({ durationSec: 2.2 }), { audioFiles: { "audio/test-tale/01.spitch.opus": 5000 } }));
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "audio").some((l) => l.includes("duration")), r.stdout);
});

test("audio: another tale's file, a wrong name and an oversize file fail", () => {
  const other = run(makeRoot(withAudio({ src: "audio/other-tale/01.spitch.opus" }), { audioFiles: { "audio/other-tale/01.spitch.opus": 5000 } }));
  assert.equal(other.status, 1);
  assert.ok(failLines(other, "audio").length >= 1, other.stdout);
  const name = run(makeRoot(withAudio({ src: "audio/test-tale/02.spitch.opus" }), { audioFiles: { "audio/test-tale/02.spitch.opus": 5000 } }));
  assert.equal(name.status, 1);
  assert.ok(failLines(name, "audio").some((l) => l.includes("name")), name.stdout);
  const kind = run(makeRoot(withAudio({ kind: "human" }), { audioFiles: { "audio/test-tale/01.spitch.opus": 5000 } }));
  assert.equal(kind.status, 1);
  assert.ok(failLines(kind, "audio").some((l) => l.includes("name")), kind.stdout);
  const big = run(makeRoot(withAudio({}), { audioFiles: { "audio/test-tale/01.spitch.opus": 100001 } }));
  assert.equal(big.status, 1);
  assert.ok(failLines(big, "audio").some((l) => l.includes("100000")), big.stdout);
});

test("nfc: a combining hook, a decomposed letter and a '...' in ha fail", () => {
  const hook = run(makeRoot(makeTale(["Wani d\u0309an sarki ya tafi gona.", ...HA.slice(1)])));
  assert.equal(hook.status, 1);
  assert.ok(failLines(hook, "nfc").length >= 1, hook.stdout);
  const nfd = run(makeRoot(makeTale(["Wani \u0061\u0301n sarki ya tafi gona.", ...HA.slice(1)])));
  assert.equal(nfd.status, 1);
  assert.ok(failLines(nfd, "nfc").length >= 1, nfd.stdout);
  const dots = run(makeRoot(makeTale(["Wani ɗan sarki ya tafi...", ...HA.slice(1)])));
  assert.equal(dots.status, 1);
  assert.ok(failLines(dots, "nfc").some((l) => l.includes("...")), dots.stdout);
});

test("fonts: a latin-ext Gentium file without the hooked letters fails", () => {
  const root = makeRoot(makeTale());
  // replace the symlinked trees with copies, then swap a latin-ext file for a latin-only one
  fs.rmSync(path.join(root, "public/fonts")); fs.rmSync(path.join(root, "src/styles"));
  fs.cpSync(path.join(repo, "public/fonts"), path.join(root, "public/fonts"), { recursive: true });
  fs.cpSync(path.join(repo, "src/styles"), path.join(root, "src/styles"), { recursive: true });
  fs.copyFileSync(path.join(root, "public/fonts/gentium-plus-400-normal-latin.woff2"), path.join(root, "public/fonts/gentium-plus-400-normal-latin-ext.woff2"));
  const r = run(root);
  assert.equal(r.status, 1);
  assert.ok(failLines(r, "fonts").some((l) => l.includes("gentium-plus-400-normal-latin-ext.woff2")), r.stdout);
});

test("usage and read errors exit 2", () => {
  assert.equal(spawnSync("node", [script, "--nope"], { encoding: "utf8" }).status, 2);
  assert.equal(run(path.join(os.tmpdir(), "no-such-root-verify-tales")).status, 2);
  const root = makeRoot(makeTale());
  fs.writeFileSync(path.join(root, "public/data/tales/broken.json"), "{ not json");
  const r = run(root);
  assert.equal(r.status, 2, r.stdout + r.stderr);
});

// CORP 2.2 (CORP-R7.6): --viewport runs the Playwright hotspot bounds check (tests/e2e/hotspot-bounds.spec.ts, 360x800
// and 1440x900). The command is swapped for a stand-in script through VERIFY_TALES_PLAYWRIGHT so this test needs no browser.
const stub = (code, text = "") => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "vt-pw-")), "pw.mjs");
  fs.writeFileSync(f, `process.stdout.write(${JSON.stringify(text)}); process.exit(${code});\n`);
  return f;
};
const runVp = (root, pw) => spawnSync(process.execPath, [script, "--root", root, "--viewport"], { encoding: "utf8", env: { ...process.env, VERIFY_TALES_PLAYWRIGHT: pw } });

test("--viewport runs the hotspot spec when asked, passes on exit 0 and does not print the skip line", () => {
  const r = runVp(makeRoot(makeTale()), stub(0));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /viewport: ok .*hotspot-bounds\.spec\.ts/);
  assert.doesNotMatch(r.stdout, /viewport: skipped/);
});

test("--viewport fails the gate (exit 1, one line) when the Playwright check fails", () => {
  const r = runVp(makeRoot(makeTale()), stub(1, "1 failed: pin outside [8, W-8]"));
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /hotspot-bounds\.spec\.ts: \[viewport\] Playwright exited 1: .*pin outside/);
});

test("--viewport exits 2 when Playwright cannot start", () => {
  const r = runVp(makeRoot(makeTale()), path.join(os.tmpdir(), "no-such-playwright-runner.mjs"));
  assert.equal(r.status, 2, r.stdout + r.stderr);
});

test("without --viewport the check is skipped and says so", () => {
  const r = run(makeRoot(makeTale()));
  assert.match(r.stdout, /viewport: skipped \(pass --viewport/);
});

test("--json prints one object per fault", () => {
  const r = run(makeRoot(makeTale(HA, (t) => { t.review.haSha256 = "0".repeat(64); return t; })), "--json");
  assert.equal(r.status, 1);
  const faults = JSON.parse(r.stdout);
  assert.ok(Array.isArray(faults) && faults.some((f) => f.check === "hash" && f.file.endsWith("test-tale.json")));
});

test("the mock tale and the repository as it stands verify clean", () => {
  const r = spawnSync("node", [script], { encoding: "utf8", cwd: repo });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

const withSynthetic = (patch) => makeTale(HA, (t) => { t.beats[0].audio = { src: "audio/test-tale/01.synthetic.opus", kind: "synthetic", durationSec: 2.5, voice: "voice_zv4j2l3z45uf", provider: "gemini", ...patch }; return t; });

test("audio: a synthetic beat named <nn>.synthetic.opus passes, and a human name for it fails", () => {
  const ok = run(makeRoot(withSynthetic({}), { audioFiles: { "audio/test-tale/01.synthetic.opus": 5000 } }));
  assert.equal(ok.status, 0, ok.stdout);
  const bad = run(makeRoot(withSynthetic({ src: "audio/test-tale/01.opus" }), { audioFiles: { "audio/test-tale/01.opus": 5000 } }));
  assert.equal(bad.status, 1, bad.stdout);
  assert.ok(failLines(bad, "audio").some((l) => l.includes("name")), bad.stdout);
});
