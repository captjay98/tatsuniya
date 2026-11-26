// Tests for scripts/review-board.mjs, scripts/morning-report.mjs and scripts/apply-review.mjs.
// Every test builds fixture data in a temp dir. The real tale files, ledger and logs are never touched.
// No credits, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import * as Board from "../review-board.mjs";
import * as Morning from "../morning-report.mjs";
import * as Apply from "../apply-review.mjs";
import * as L from "../ledger.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const S = (n) => join(HERE, "..", n);
const sha = (beats) => createHash("sha256").update(beats.map((b) => b.ha.trim()).join("\n")).digest("hex");
const w = (root, rel, text) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), typeof text === "string" ? text : JSON.stringify(text, null, 2));
};

const mkTale = (slug, level = "full-dark") => {
  const beats = [
    { n: 1, page: 151, colonial1913: "Wata rana", ha: "Wata rana", scanCrop: ".cache/scans/" + slug + "/p151-1.png" },
    { n: 2, page: 151, colonial1913: "ya tafi daji", ha: "ya tafi daji" },
    { n: 3, page: 152, colonial1913: "sai ga dodo", ha: "sai ga dodo" },
  ];
  return {
    schemaVersion: 2, id: slug, slug, number: 86, status: "retelling-draft",
    title: { ha: "Auta da Dodo", en: "The Youngest and the Dodo" },
    review: { status: "retelling-draft", by: null, date: null, haSha256: sha(beats), needsNativeReview: true, linguistToneReviewed: false, note: "Modern Boko draft" },
    fright: {
      level, dread: [0.1, 0.5, 0.9], silenceBefore: [3], interactive: null,
      events: [{ beat: 3, kind: "creature", score: 4 }],
      budget: { peakThreshold: 4, maxPeaks: 1, maxTotalScore: 8, minRecoverySeconds: 8, maxVibrationPulses: 2 },
    },
    scenes: { s1: { id: "s1", label: "Forest", src: "art/auta-dodo/s1.avif", aiAssisted: true, brief: "art/briefs/" + slug + ".md" } },
    beats,
  };
};

const mkRoot = ({ tales = ["auta-dodo"] } = {}) => {
  const root = mkdtempSync(join(tmpdir(), "revkit-"));
  for (const t of tales) {
    w(root, `public/data/tales/${t}.json`, mkTale(t));
    w(root, `build/narration-fake/${t}/manifest.json`, { label: "synthetic", provider: "fake", warning: "fake provider: files are placeholder bytes, not audio", entries: [{ n: 1 }] });
  }
  w(root, "docs/evidence/qa/defects.md", "# Defects\n\n- QA-9 header overflows at 360px\n");
  w(root, "docs/evidence/qa/theater-360x800-gentle-rmoff.jpg", "x");
  w(root, "docs/evidence/qa/theater-390x844-gentle-rmoff.jpg", "x");
  w(root, "docs/evidence/qa/theater-1440x900-gentle-rmoff.jpg", "x");
  const ledger = L.createLedger({ now: "2026-11-18T10:00:00.000Z" });
  w(root, "docs/RUN-LEDGER.json", L.addBlocker(ledger, { id: "spitch-topup", reason: "balance 0", ownerCommand: "top up Spitch, then node scripts/narrate.mjs --tale auta-dodo", stage: "S4" }));
  return root;
};

// ---------------- review-board ----------------

test("review board writes index.html, data.json, record.mjs and an empty decisions seed", () => {
  const root = mkRoot();
  const r = Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  assert.equal(r.outDir, join(root, "review"));
  for (const f of ["index.html", "data.json", "record.mjs"]) assert.ok(existsSync(join(root, "review", f)), f);
  assert.ok(!existsSync(join(root, "review", "decisions.json")), "board must not invent decisions");
});

test("data.json has the Hausa queue per paragraph with OCR text, scan crop path and proposed Boko", () => {
  const root = mkRoot();
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const d = JSON.parse(readFileSync(join(root, "review/data.json"), "utf8"));
  const t = d.tales.find((x) => x.slug === "auta-dodo");
  assert.equal(t.queue.length, 3);
  assert.equal(t.queue[0].paragraph, 1);
  assert.equal(t.queue[0].ocr, "Wata rana");
  assert.equal(t.queue[0].proposed, "Wata rana");
  assert.equal(t.queue[0].scanCrop, ".cache/scans/auta-dodo/p151-1.png");
  assert.match(t.queue[1].scanCrop, /not fetched|p151/i, "a missing crop is stated, not invented");
  assert.equal(t.haSha256, sha(t.queue.map((q) => ({ ha: q.proposed }))));
  assert.equal(t.label, "Modern Boko draft");
  assert.equal(t.checkedBy, "agent-checked");
});

test("data.json lists plates, fake narration status, QA shots at three viewports and the fright table", () => {
  const root = mkRoot();
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const d = JSON.parse(readFileSync(join(root, "review/data.json"), "utf8"));
  const t = d.tales[0];
  assert.deepEqual(t.plates.map((p) => p.id), ["s1"]);
  assert.equal(t.narration.status, "fake");
  assert.match(t.narration.note, /not audio/i);
  assert.deepEqual(Object.keys(d.qa.viewports).sort(), ["1440x900", "360x800", "390x844"]);
  assert.ok(d.qa.viewports["360x800"].length >= 1);
  assert.deepEqual(t.fright.dread, [0.1, 0.5, 0.9]);
  assert.equal(t.fright.table.maxPeaks, 1);
  assert.equal(t.fright.table.peaks, 1);
  assert.equal(t.fright.table.totalScore, 4);
  assert.ok(d.defects.some((x) => /QA-9/.test(x)));
});

test("ga-ta-nan decision names the opening gate call from src/stage/gate.js, not a closing phrase", async () => {
  const { GATE_CALL } = await import("../../src/stage/gate.js");
  const d = Board.OWNER_DECISIONS.find((x) => x.id === "ga-ta-nan");
  assert.ok(d.text.includes(`'${GATE_CALL}'`), d.text);
  assert.match(d.text, /opening/);
  assert.doesNotMatch(d.text, /closing|where a tale ends/);
});

test("data.json carries the four owner decisions and the BLOCKED list with commands", () => {
  const root = mkRoot();
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const d = JSON.parse(readFileSync(join(root, "review/data.json"), "utf8"));
  const ids = d.decisions.map((x) => x.id);
  for (const id of ["nightmare-tsoro", "ga-ta-nan", "spitch-topup", "deploy-login"]) assert.ok(ids.includes(id), id);
  const b = d.blocked.find((x) => x.id === "spitch-topup");
  assert.match(b.ownerCommand, /narrate\.mjs/);
});

test("an empty section is explained, never silent", () => {
  const root = mkdtempSync(join(tmpdir(), "revkit-empty-"));
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const html = readFileSync(join(root, "review/index.html"), "utf8");
  assert.match(html, /No compiled tales found/i);
  assert.match(html, /No BLOCKED items|BLOCKED/);
});

test("index.html shows confirm/reject controls, keep/reject plates and honest labels; no external requests", () => {
  const root = mkRoot();
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const html = readFileSync(join(root, "review/index.html"), "utf8");
  assert.match(html, /Modern Boko draft/);
  assert.match(html, /agent-checked/);
  assert.match(html, /fake/i);
  assert.match(html, /data-decision="confirm"/);
  assert.match(html, /data-decision="reject"/);
  assert.match(html, /data-plate-decision="keep"/);
  assert.match(html, /python3 -m http\.server/);
  assert.match(html, /node review\/record\.mjs/);
  assert.doesNotMatch(html, /(src|href)="https?:\/\//, "no external requests");
  assert.doesNotMatch(html, /reviewed by|Reviewed by/);
});

test("review board escapes HTML from tale text", () => {
  const root = mkRoot();
  const t = mkTale("auta-dodo");
  t.beats[0].colonial1913 = "<script>alert(1)</script>";
  w(root, "public/data/tales/auta-dodo.json", t);
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const html = readFileSync(join(root, "review/index.html"), "utf8");
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
});

test("record.mjs records confirm/reject to review/decisions.json with the tale hash", () => {
  const root = mkRoot();
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const rec = join(root, "review/record.mjs");
  let r = spawnSync("node", [rec, "auta-dodo", "1", "confirm"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  r = spawnSync("node", [rec, "auta-dodo", "2", "reject", "wrong tone mark"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  r = spawnSync("node", [rec, "plate", "auta-dodo", "s1", "keep"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  r = spawnSync("node", [rec, "decision", "nightmare-tsoro", "confirm"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const dec = JSON.parse(readFileSync(join(root, "review/decisions.json"), "utf8"));
  assert.equal(dec.tales["auta-dodo"].beats["1"].decision, "confirm");
  assert.equal(dec.tales["auta-dodo"].beats["2"].decision, "reject");
  assert.equal(dec.tales["auta-dodo"].beats["2"].note, "wrong tone mark");
  assert.equal(dec.tales["auta-dodo"].plates.s1, "keep");
  assert.equal(dec.tales["auta-dodo"].haSha256, mkTale("auta-dodo").review.haSha256);
  assert.equal(dec.global["nightmare-tsoro"].decision, "confirm");
});

test("record.mjs rejects bad input and path-ish slugs", () => {
  const root = mkRoot();
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const rec = join(root, "review/record.mjs");
  for (const args of [["auta-dodo", "1", "maybe"], ["../x", "1", "confirm"], ["auta-dodo", "99", "confirm"], ["nope", "1", "confirm"]]) {
    const r = spawnSync("node", [rec, ...args], { cwd: root, encoding: "utf8" });
    assert.notEqual(r.status, 0, args.join(" "));
  }
  assert.ok(!existsSync(join(root, "review/decisions.json")));
});

test("review/ is git-ignored in the real repo", () => {
  const gi = readFileSync(join(HERE, "..", "..", ".gitignore"), "utf8");
  assert.match(gi, /^review\/\s*$/m);
});

// ---------------- morning-report ----------------

const mkLogs = (root) => {
  w(root, ".kiro/hooks/logs/blocks.jsonl", [
    { at: "2026-11-18T11:00:00Z", hook: "guard-secrets", reason: "x" },
    { at: "2026-11-18T11:05:00Z", hook: "guard-secrets", reason: "y" },
    { at: "2026-11-18T11:06:00Z", hook: "fright-budget", reason: "z" },
  ].map((x) => JSON.stringify(x)).join("\n") + "\n");
  w(root, ".kiro/hooks/logs/sessions.jsonl", [
    { at: "2026-11-18T10:00:00Z", session: "sess_a", head: "abc", ticked: 0, open: 270, blocks: 0 },
    { at: "2026-11-18T12:00:00Z", session: "sess_b", head: "abc", ticked: 12, open: 258, blocks: 3 },
  ].map((x) => JSON.stringify(x)).join("\n") + "\n");
  w(root, ".kiro/specs/reader/tasks.md", "- [x] 1.1 a\n- [x] 1.2 b\n- [ ] 1.3 c\n");
};

test("morning report summarises ledger, blocks, sessions, tasks, credits and time", () => {
  const root = mkRoot();
  mkLogs(root);
  const md = Morning.buildReport({ root, now: "2026-11-18T13:00:00.000Z" });
  assert.match(md, /^# Morning report/m);
  assert.match(md, /spitch-topup/);
  assert.match(md, /top up Spitch/);
  assert.match(md, /credits/i);
  assert.match(md, /guard-secrets: 2/);
  assert.match(md, /fright-budget: 1/);
  assert.match(md, /2 sessions|sessions: 2/);
  assert.match(md, /ticked.*2|2.*ticked/i);
  assert.match(md, /Stage|S0/);
  assert.match(md, /2026-11-18T13:00:00\.000Z/);
});

test("morning report writes docs/MORNING-REPORT.md and survives missing logs", () => {
  const root = mkdtempSync(join(tmpdir(), "morning-"));
  const r = Morning.writeReport({ root, now: "2026-11-18T13:00:00.000Z" });
  assert.equal(r.path, join(root, "docs/MORNING-REPORT.md"));
  const md = readFileSync(r.path, "utf8");
  assert.match(md, /no ledger|not found/i);
  assert.match(md, /not run|no log/i);
});

test("morning report never prints secret-looking text from the ledger", () => {
  const root = mkRoot();
  const raw = JSON.parse(readFileSync(join(root, "docs/RUN-LEDGER.json"), "utf8"));
  raw.notes = [{ at: "x", text: "key " + "sk" + "-abcdefghijklmnopqrstuvwxyz123456" }];
  w(root, "docs/RUN-LEDGER.json", raw);
  const md = Morning.buildReport({ root, now: "2026-11-18T13:00:00.000Z" });
  assert.doesNotMatch(md, /sk-abcdefghijklmnop/);
});

// ---------------- apply-review ----------------

const decisionsFor = (root, slug, { confirm = [1, 2, 3], reject = [], complete = false } = {}) => {
  const tale = JSON.parse(readFileSync(join(root, `public/data/tales/${slug}.json`), "utf8"));
  const beats = {};
  for (const n of confirm) beats[n] = { decision: "confirm" };
  for (const n of reject) beats[n] = { decision: "reject", note: "fix" };
  const dec = { version: 1, tales: { [slug]: { haSha256: tale.review.haSha256, beats, plates: {}, ...(complete ? { complete: true } : {}) } }, global: {} };
  w(root, "review/decisions.json", dec);
  return dec;
};
const runApply = (root, env = {}, args = []) =>
  spawnSync("node", [S("apply-review.mjs"), "--root", root, "--date", "2026-11-19", ...args], {
    encoding: "utf8",
    env: { PATH: process.env.PATH, ...env },
  });

test("apply-review REFUSES without REVIEW_AS_OWNER=1 and changes nothing", () => {
  const root = mkRoot();
  decisionsFor(root, "auta-dodo");
  const before = readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8");
  for (const env of [{}, { REVIEW_AS_OWNER: "0" }, { REVIEW_AS_OWNER: "yes" }, { REVIEW_AS_OWNER: "" }]) {
    const r = runApply(root, env);
    assert.notEqual(r.status, 0, JSON.stringify(env));
    assert.match(r.stderr, /REVIEW_AS_OWNER=1/);
  }
  assert.equal(readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8"), before);
});

test("apply-review with every paragraph confirmed sets reviewed, by Jamal Ibrahim Umar and the date, never complete", () => {
  const root = mkRoot();
  decisionsFor(root, "auta-dodo");
  const r = runApply(root, { REVIEW_AS_OWNER: "1" });
  assert.equal(r.status, 0, r.stderr);
  const t = JSON.parse(readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8"));
  assert.equal(t.review.by, "Jamal Ibrahim Umar");
  assert.equal(t.review.date, "2026-11-19");
  assert.equal(t.review.status, "reviewed");
  assert.equal(t.status, "reviewed");
  assert.equal(t.review.needsNativeReview, false);
  assert.notEqual(t.review.status, "complete");
});

test("apply-review with a rejected or missing paragraph keeps the draft and records the counts", () => {
  const root = mkRoot();
  decisionsFor(root, "auta-dodo", { confirm: [1], reject: [2] });
  const r = runApply(root, { REVIEW_AS_OWNER: "1" });
  assert.equal(r.status, 0, r.stderr);
  const t = JSON.parse(readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8"));
  assert.equal(t.review.status, "retelling-draft");
  assert.equal(t.review.needsNativeReview, true);
  assert.equal(t.review.by, null);
  assert.equal(t.review.date, null);
  assert.deepEqual(t.review.partial, { by: "Jamal Ibrahim Umar", date: "2026-11-19", confirmed: 1, rejected: 1, pending: 1 });
  assert.match(r.stdout, /auta-dodo.*(not signed|draft)/i);
});

test("apply-review sets complete only with an explicit complete decision on a fully confirmed tale", () => {
  const root = mkRoot();
  decisionsFor(root, "auta-dodo", { complete: true });
  let r = runApply(root, { REVIEW_AS_OWNER: "1" });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8")).review.status, "complete");

  const root2 = mkRoot();
  decisionsFor(root2, "auta-dodo", { confirm: [1, 2], complete: true });
  r = runApply(root2, { REVIEW_AS_OWNER: "1" });
  assert.equal(JSON.parse(readFileSync(join(root2, "public/data/tales/auta-dodo.json"), "utf8")).review.status, "retelling-draft");
});

test("apply-review skips a tale whose text changed since the board was built", () => {
  const root = mkRoot();
  decisionsFor(root, "auta-dodo");
  const dec = JSON.parse(readFileSync(join(root, "review/decisions.json"), "utf8"));
  dec.tales["auta-dodo"].haSha256 = "0".repeat(64);
  w(root, "review/decisions.json", dec);
  const r = runApply(root, { REVIEW_AS_OWNER: "1" });
  assert.equal(r.status, 0, r.stderr);
  const t = JSON.parse(readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8"));
  assert.equal(t.review.status, "retelling-draft");
  assert.match(r.stdout, /changed since|stale/i);
});

test("apply-review --dry-run writes nothing; it never touches the ha text", () => {
  const root = mkRoot();
  decisionsFor(root, "auta-dodo");
  const before = readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8");
  const r = runApply(root, { REVIEW_AS_OWNER: "1" }, ["--dry-run"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(join(root, "public/data/tales/auta-dodo.json"), "utf8"), before);
  const root2 = mkRoot();
  decisionsFor(root2, "auta-dodo");
  runApply(root2, { REVIEW_AS_OWNER: "1" });
  const a = JSON.parse(readFileSync(join(root2, "public/data/tales/auta-dodo.json"), "utf8"));
  assert.deepEqual(a.beats, mkTale("auta-dodo").beats);
});

test("apply-review fails clearly when there is no decisions file", () => {
  const root = mkRoot();
  const r = runApply(root, { REVIEW_AS_OWNER: "1" });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /decisions/i);
});

test("the conductor prompt and docs/AUTOPILOT.md reference the review scripts (review-pack-builder dropped 19 Nov 2026)", () => {
  const c = readFileSync(join(HERE, "..", "..", ".kiro/agents/tatsuniya-conductor.json"), "utf8");
  for (const s of ["review-board.mjs", "morning-report.mjs"]) assert.ok(c.includes(s), s);
  const d = readFileSync(join(HERE, "..", "..", "docs/AUTOPILOT.md"), "utf8");
  for (const s of ["review-board.mjs", "morning-report.mjs", "apply-review.mjs"]) assert.ok(d.includes(s), s);
});

// ---------------- proofreader proposals reach the queue (review pass 1, F3) ----------------

test("the queue merges corpus/proofread/<slug>.proposals.json: scan page, lines, proposed print text, confidence, copied scan", () => {
  const root = mkRoot();
  w(root, ".cache/scans/auta-dodo/leaf-0151.jpg", "jpegbytes");
  w(root, "corpus/proofread/auta-dodo.proposals.json", [
    { para: 1, leaf: 151, printedPage: "151", lines: "3-5", scan: ".cache/scans/auta-dodo/leaf-0151.jpg", ocr: "Wata rana", proposed: "Wata rana,", confidence: "likely", status: "agent-checked" },
    { para: 2, leaf: 151, printedPage: "151", lines: "6-7", scan: ".cache/scans/auta-dodo/leaf-0999.jpg", ocr: "ya tafi daji", proposed: "ya tafi daji", confidence: "unreadable", status: "agent-checked" },
  ]);
  Board.buildBoard({ root, now: "2026-11-18T12:00:00.000Z" });
  const d = JSON.parse(readFileSync(join(root, "review/data.json"), "utf8"));
  const q = d.tales[0].queue;
  assert.equal(q[0].printProposed, "Wata rana,");
  assert.equal(q[0].confidence, "likely");
  assert.equal(q[0].lines, "3-5");
  assert.equal(q[0].scanCrop, ".cache/scans/auta-dodo/leaf-0151.jpg");
  assert.ok(q[0].scanAsset && existsSync(join(root, "review", q[0].scanAsset)), "cached scan copied into review/assets");
  assert.equal(q[1].confidence, "unreadable");
  assert.match(q[1].scanCrop, /not fetched/i, "a scan that is not cached is stated, not invented");
  assert.equal(q[2].printProposed, null);
  assert.equal(q[2].confidence, "no proposal");
  const html = readFileSync(join(root, "review/index.html"), "utf8");
  assert.match(html, /Wata rana,/);
  assert.match(html, /unreadable/);
});

// ---------------- morning report: ledger notes and the hooks self-check (review pass 1, F4) ----------------

const withNotes = (notes) => {
  const root = mkRoot();
  mkLogs(root);
  const raw = JSON.parse(readFileSync(join(root, "docs/RUN-LEDGER.json"), "utf8"));
  raw.notes = notes.map((text, i) => ({ at: `2026-11-18T10:0${i}:00Z`, text }));
  w(root, "docs/RUN-LEDGER.json", raw);
  return Morning.buildReport({ root, now: "2026-11-18T13:00:00.000Z" });
};

test("morning report prints the ledger notes and says hook-checked: yes when the self-check saw a session row", () => {
  const md = withNotes(["hooks: 2 session lines, 3 block lines, current session row: yes", "branch: autopilot/run-1"]);
  assert.match(md, /## Notes/);
  assert.match(md, /branch: autopilot\/run-1/);
  assert.match(md, /current session row: yes/);
  assert.match(md, /hook-checked: yes/i);
});

test("morning report says hook-checked: no when the self-check saw no session row, or never ran", () => {
  assert.match(withNotes(["hooks: 0 session lines, 0 block lines, current session row: no"]), /hook-checked: no/i);
  const none = withNotes([]);
  assert.match(none, /hook-checked: no/i);
  assert.match(none, /self-check.*(not recorded|never ran)|not recorded/i);
});
