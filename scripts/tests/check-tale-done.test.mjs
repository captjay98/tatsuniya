// CORP 9.0 (CORP-R12.1, R12.2, R12.3, R12.5; CORP-P21). Run: node --test scripts/tests/check-tale-done.test.mjs
// check-tale-done exits 0 only when the nine items are recorded, verify-tales passes, the sign-off names a reviewer and a
// date, the compiled review matches it and every earlier tale in the D22 order is done. Otherwise it exits 1 naming the first gap.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkTaleDone, parseChecklist, CHECKLIST_ITEMS } from "../lib/tale-done.mjs";
import { LAUNCH_ORDER, STRETCH_ORDER } from "../lib/catalogue.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(root, "scripts/check-tale-done.mjs");
const cli = (args, cwdRoot) => spawnSync(process.execPath, [script, ...args, ...(cwdRoot ? ["--root", cwdRoot] : [])], { encoding: "utf8" });

// --- the real repository: no Hausa reviewer has signed, so no tale is done ---
test("today every tale in the build order exits non-zero with an honest reason", () => {
  for (const slug of [...LAUNCH_ORDER, ...STRETCH_ORDER]) {
    const r = cli([slug]);
    assert.equal(r.status, 1, `${slug}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, new RegExp(`${slug} is NOT done: `));
  }
});

test("the first tale names its own missing checklist; a later tale names the first unfinished tale before it", () => {
  assert.match(cli(["auta-dodo"]).stderr, /docs\/tales\/auta-dodo\.md/);
  const later = cli(["baby-witch-town"]).stderr;
  assert.match(later, /previous tale in the build order, auta-dodo, is not done/);
});

test("an unknown slug and a missing slug are usage errors (exit 2)", () => {
  assert.equal(cli(["no-such-tale"]).status, 2);
  assert.equal(cli([]).status, 2);
  assert.equal(cli(["a", "b"]).status, 2);
  assert.equal(cli(["--bogus"]).status, 2);
});

// --- a fixture tree where a tale can really be done ---
const ITEM_TEXT = "evidence recorded in docs/evidence";
const checklist = ({ drop = null, untick = null, noEvidence = null, who = "Native Reader", when = "2026-11-25" } = {}) =>
  CHECKLIST_ITEMS.map((name, i) => {
    const n = i + 1;
    if (n === drop) return "";
    const box = n === untick ? " " : "x";
    const ev = n === noEvidence ? "" : ` — ${ITEM_TEXT} ${n}`;
    const extra = n === 9 ? `\n  Reviewer: ${who}; Date: ${when}` : "";
    return `- [${box}] ${n}. ${name}${ev}${extra}`;
  }).filter(Boolean).join("\n") + "\n";

const goodTale = (slug, over = {}) => ({
  slug,
  review: { status: "complete", by: "Native Reader", date: "2026-11-25", needsNativeReview: false },
  beats: [{ n: 1, sourcePage: "HA p. 1" }, { n: 2, sourcePage: "HA p. 2" }],
  ...over,
});

function fixture(slugs, { tales = {}, lists = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "done-"));
  fs.mkdirSync(path.join(dir, "corpus"), { recursive: true });
  fs.mkdirSync(path.join(dir, "config"), { recursive: true });
  fs.mkdirSync(path.join(dir, "docs/tales"), { recursive: true });
  fs.mkdirSync(path.join(dir, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(dir, "corpus/launch.json"), JSON.stringify({ reviewOrder: slugs, stretchOrder: [] }));
  fs.copyFileSync(path.join(root, "config/pack.json"), path.join(dir, "config/pack.json"));
  fs.copyFileSync(path.join(root, "config/fright.json"), path.join(dir, "config/fright.json"));
  for (const s of slugs) {
    fs.writeFileSync(path.join(dir, `docs/tales/${s}.md`), lists[s] ?? checklist());
    fs.writeFileSync(path.join(dir, `public/data/tales/${s}.json`), JSON.stringify(tales[s] ?? goodTale(s)));
  }
  return dir;
}
const passes = () => [];
const opts = { verify: passes };

test("all nine items, a signed matching review and a passing verify: done", () => {
  const dir = fixture(["a", "b"]);
  assert.deepEqual(checkTaleDone(dir, "a", opts), { ok: true, gap: null });
  assert.deepEqual(checkTaleDone(dir, "b", opts), { ok: true, gap: null });
});

test("with any one item removed, unticked or without evidence, the gap names that item (CORP-P21)", () => {
  for (let n = 1; n <= 9; n++) {
    for (const [key, want] of [["drop", /has no item/], ["untick", /is not ticked/], ["noEvidence", /records no evidence/]]) {
      const dir = fixture(["a"], { lists: { a: checklist({ [key]: n }) } });
      const r = checkTaleDone(dir, "a", opts);
      assert.equal(r.ok, false, `${key} ${n}`);
      assert.match(r.gap, want, `${key} ${n}: ${r.gap}`);
      assert.match(r.gap, new RegExp(`item ${n} \\(${CHECKLIST_ITEMS[n - 1]}\\)`), `${key} ${n}: ${r.gap}`);
    }
  }
});

test("the first gap is the lowest item number", () => {
  const dir = fixture(["a"], { lists: { a: checklist({ drop: 6, untick: 3 }) } });
  assert.match(checkTaleDone(dir, "a", opts).gap, /item 3 /);
});

test("a sign-off with no reviewer, no date, an agent or a bad date fails", () => {
  const cases = [
    [{ who: "" }, /names no reviewer/],
    [{ who: "agent tale-auditor" }, /agent/],
    [{ when: "" }, /no date/],
    [{ when: "25 Nov" }, /no date/],
  ];
  for (const [o, want] of cases) {
    const dir = fixture(["a"], { lists: { a: checklist(o) } });
    const r = checkTaleDone(dir, "a", opts);
    assert.equal(r.ok, false, JSON.stringify(o));
    assert.match(r.gap, want, `${JSON.stringify(o)}: ${r.gap}`);
  }
});

test("a failing verify-tales names its first fault", () => {
  const dir = fixture(["a"]);
  const r = checkTaleDone(dir, "a", { verify: () => [{ check: "hash", file: "x", path: "review.haSha256", message: "stored x but the beats hash to y" }, { check: "pack", file: "x", path: "k", message: "m" }] });
  assert.equal(r.ok, false);
  assert.match(r.gap, /verify-tales fails for a: \[hash\] review\.haSha256: stored x/);
  assert.match(r.gap, /and 1 more/);
});

test("the compiled review must be signed, match the sign-off, and be labelled Complete", () => {
  const draft = fixture(["a"], { tales: { a: goodTale("a", { review: { status: "retelling-draft", by: null, date: null, needsNativeReview: true } }) } });
  assert.match(checkTaleDone(draft, "a", opts).gap, /review is not signed.*Modern Boko draft/);

  const other = fixture(["a"], { tales: { a: goodTale("a", { review: { status: "complete", by: "Someone Else", date: "2026-11-25", needsNativeReview: false } }) } });
  assert.match(checkTaleDone(other, "a", opts).gap, /does not match/);

  const agent = fixture(["a"], { tales: { a: goodTale("a", { review: { status: "complete", by: "agent x", date: "2026-11-25", needsNativeReview: false } }) } });
  assert.equal(checkTaleDone(agent, "a", opts).ok, false);

  const nopage = fixture(["a"], { tales: { a: goodTale("a", { beats: [{ n: 1, sourcePage: "HA p. 1" }, { n: 2 }] }) } });
  assert.match(checkTaleDone(nopage, "a", opts).gap, /not "Complete"/);
});

test("a tale is not done before its predecessor: the gap names the earlier tale", () => {
  const dir = fixture(["a", "b", "c"], { lists: { a: checklist({ untick: 5 }) } });
  for (const s of ["b", "c"]) {
    const r = checkTaleDone(dir, s, opts);
    assert.equal(r.ok, false);
    assert.match(r.gap, /previous tale in the build order, a, is not done: .*item 5/);
  }
  assert.match(checkTaleDone(dir, "a", opts).gap, /item 5/);
});

test("a missing checklist file and a missing compiled tale are named", () => {
  const dir = fixture(["a"]);
  fs.rmSync(path.join(dir, "docs/tales/a.md"));
  assert.match(checkTaleDone(dir, "a", opts).gap, /docs\/tales\/a\.md does not exist/);
  const dir2 = fixture(["a"]);
  fs.rmSync(path.join(dir2, "public/data/tales/a.json"));
  assert.match(checkTaleDone(dir2, "a", opts).gap, /not compiled/);
});

test("the CLI exits 0 only for a done tale (stub verify cannot be injected, so the real verify rejects the fixture)", () => {
  const dir = fixture(["a"]);
  const r = cli(["a"], dir);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /verify-tales fails for a/);
});

test("parseChecklist reads ticked, unticked and continuation lines", () => {
  const it = parseChecklist("- [x] 1. Transcript proofread — report in docs/evidence\n- [ ] 2. Compile\n  more\n");
  assert.equal(it[1].checked, true);
  assert.match(it[1].evidence, /report in docs/);
  assert.equal(it[2].checked, false);
});
