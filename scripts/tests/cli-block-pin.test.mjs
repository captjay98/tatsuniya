// IFACE 8.2 (IFACE-R8.2; IFACE-P13). The `iface:cli` block of docs/interfaces.md (section 11): each script the block lists is run with a
// bad argument and its exit code and usage line are compared with the block's scheme (0 success, 1 a check failed, 2 usage or read
// error). Every run is a usage failure that exits before the script does any work, so nothing is written. Scripts that cannot be
// pinned that way, or that differ from the block today, are pinned as named DRIFT tests with their docs/spec-issues.md entry (IFACE 8.2).
// Run: node --test scripts/tests/cli-block-pin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("cli") ?? "";
const issues = read("docs/spec-issues.md");
const run = (script, ...args) => spawnSync(process.execPath, [path.join(root, script), ...args], { encoding: "utf8", cwd: root, timeout: 60_000 });

// script -> rows of the block: status ("exists" | "new") taken from the table itself.
const rows = block.split("\n").map((l) => /^(\S+)\s+(exists|new)\s+(?:node |bin\/)/.exec(l)).filter(Boolean).map((m) => ({ script: m[1], status: m[2] }));
// The exit column of each row: the first field after the command that starts with a digit (fields are split on two or more spaces).
const exitOf = new Map(block.split("\n").flatMap((l) => {
  const f = l.trim().split(/\s{2,}/);
  const row = /^(\S+)\s+(?:exists|new)\s/.exec(l.trim());
  const col = f.slice(2).find((x) => /^\d/.test(x));
  return row && col ? [[row[1], col]] : [];
}));
const allowedCodes = (script) => new Set([...(exitOf.get(script) ?? "").matchAll(/(?:^|[ /])([012])(?=[ /(]|$)/g)].map((m) => Number(m[1])));

test("the block's table lists the eighteen scripts, the exit scheme and the output line", () => {
  assert.equal(rows.length, 18, rows.map((r) => r.script).join(", "));
  assert.match(read("docs/interfaces.md"), /Exit codes: `0` success, `1` a check failed, `2` usage or read error/);
  assert.match(block, /Output: one line per failed check "<file>\[#beat\]: <message>"; a final line "N checks, M failed"\./);
  assert.ok(rows.some((r) => r.script === "bin/deploy"));
});

// Scripts that exist and exit 2 with a usage message on a bad argument (the scheme). `usage` must match the script's own stderr line.
const USAGE = [
  ["scripts/check-tale-sync.mjs", ["--bogus"], /usage|unknown argument/i],
  ["scripts/traceability.mjs", ["--bogus"], /usage/i],
  ["scripts/verify-interfaces.mjs", ["--bogus"], /usage|unknown argument/i],
  ["scripts/verify-tales.mjs", ["--bogus"], /unknown argument --bogus\. Usage: node scripts\/verify-tales\.mjs/],
  ["scripts/compile-tales.mjs", ["--bogus"], /usage|unknown argument/i],
  ["scripts/bundle-budget.mjs", ["--bogus"], /usage/i],
  ["scripts/check-pins.mjs", ["--bogus"], /usage/i],
  ["scripts/check-headers.mjs", [], /usage/i],
  ["scripts/judge-facts.mjs", ["--bogus"], /usage/i],
  ["bin/deploy", ["--bogus"], /unknown argument|go-ahead/i],
  ["scripts/make-og.mjs", ["--bogus"], /usage/i],
  ["scripts/make-seo.mjs", ["--bogus"], /usage/i],
  ["scripts/marketing-budget.mjs", ["--bogus"], /usage/i],
];
// Rows whose exit column does not list 2 although the script exits 2 on usage (pinned below as DRIFT IFACE 8.2).
const EXIT_WORDING_DRIFT = ["scripts/bundle-budget.mjs", "scripts/check-headers.mjs", "scripts/check-pins.mjs", "scripts/check-tale-sync.mjs", "scripts/traceability.mjs", "scripts/verify-interfaces.mjs"];
for (const [script, args, usage] of USAGE) {
  test(`${script} ${args.join(" ")}`.trim() + ": a bad argument exits 2 with a usage line and writes nothing", () => {
    assert.ok(rows.some((r) => r.script === script), `${script} is in the block`);
    const r = run(script, ...args);
    assert.equal(r.status, 2, `${script}: ${r.stderr.slice(0, 200)}`);
    assert.match(r.stderr, usage);
    assert.equal(r.stdout.includes("checks,"), false, "no check ran");
    // The block's exit column for this row: 2 is allowed unless the row is a named wording DRIFT.
    assert.equal(allowedCodes(script).has(2), !EXIT_WORDING_DRIFT.includes(script), `${script}: block exit column "${exitOf.get(script)}"`);
  });
}

test("DRIFT IFACE 8.2: these rows list 0 / 1 in the exit column but the script exits 2 on usage", () => {
  const found = USAGE.map(([s]) => s).filter((s) => !allowedCodes(s).has(2)).sort();
  assert.deepEqual(found, EXIT_WORDING_DRIFT);
  for (const s of EXIT_WORDING_DRIFT) assert.ok(allowedCodes(s).has(0) && allowedCodes(s).has(1), s);
  assert.match(issues, /IFACE 8\.2 DRIFT/);
});

test("every one of the block's rows is covered by a usage run or a named DRIFT test", () => {
  const covered = new Set([...USAGE.map(([s]) => s), "scripts/check-tale-done.mjs", "scripts/gate.mjs", "scripts/smoke-url.mjs", "scripts/make-contract.mjs", "scripts/kiro-ready.mjs"]);
  assert.deepEqual(rows.map((r) => r.script).filter((s) => !covered.has(s)), []);
  assert.equal(covered.size, rows.length);
});

test("the scripts the block marks `exists` or `new` are all present except the one named in the DRIFT test (gate.mjs is built, TATSU 2.1)", () => {
  const missing = rows.filter((r) => !fs.existsSync(path.join(root, r.script))).map((r) => r.script).sort();
  assert.deepEqual(missing, ["scripts/check-tale-done.mjs"]);
});

test("DRIFT IFACE 8.2: check-tale-done.mjs is in the block but not written; gate.mjs exists, is marked `exists` and the row pins exit 0 / 1 / 2", () => {
  assert.equal(fs.existsSync(path.join(root, "scripts/check-tale-done.mjs")), false);
  assert.equal(fs.existsSync(path.join(root, "scripts/gate.mjs")), true);
  assert.ok(rows.filter((r) => /check-tale-done/.test(r.script)).every((r) => r.status === "new"), "check-tale-done is marked new in the block");
  assert.equal(rows.find((r) => r.script === "scripts/gate.mjs")?.status, "exists");
  assert.match(block, /scripts\/gate\.mjs\s+exists\s+node scripts\/gate\.mjs \[--steps <json file>\] \[--out <file>\]\s+0 \/ 1 \/ 2/);
  const r = run("scripts/gate.mjs", "--bogus");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage/);
  assert.match(issues, /IFACE 8\.2 DRIFT/);
});

test("DRIFT IFACE 8.2: smoke-url.mjs exits 1, not 2, on a missing or bad url", () => {
  const r = run("scripts/smoke-url.mjs");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /usage: node scripts\/smoke-url\.mjs/);
  assert.match(block, /scripts\/smoke-url\.mjs\s+new\s+node scripts\/smoke-url\.mjs <url>\s+\(needs Playwright\)\s+0 \/ 1/);
  assert.match(issues, /IFACE 8\.2 DRIFT[^\n]*\n[\s\S]*?\(2\) `scripts\/smoke-url\.mjs` exits 1/);
});

test("DRIFT IFACE 8.2: make-contract.mjs has no usage check; a bad directory throws and exits 1 (the block says 0 / 1 (throws))", () => {
  // make-contract writes contract/stage-contract.json when it succeeds; it must throw first, so the file must be unchanged.
  const contractPath = path.join(root, "contract/stage-contract.json");
  const before = fs.readFileSync(contractPath);
  const r = run("scripts/make-contract.mjs", "no-such-reader-dir");
  assert.deepEqual(fs.readFileSync(contractPath), before, "contract/stage-contract.json is unchanged");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ENOENT/);
  assert.match(block, /scripts\/make-contract\.mjs\s+exists\s+node scripts\/make-contract\.mjs \[readerDir\]\s+0 \/ 1 \(throws\)/);
  assert.equal(fs.existsSync(path.join(root, "no-such-reader-dir")), false);
  assert.match(issues, /IFACE 8\.2 DRIFT[^\n]*\n[\s\S]*?\(3\) `scripts\/make-contract\.mjs` has no usage check/);
});

test("DRIFT IFACE 8.2: kiro-ready.mjs ignores an unknown argument (it has no usage exit), so it is pinned from its source, not run", () => {
  const src = read("scripts/kiro-ready.mjs");
  assert.match(src, /process\.argv\.includes\("--live"\)/);
  assert.match(src, /process\.argv\.includes\("--strict"\)/);
  assert.equal(/process\.exit\(2\)/.test(src), false);
  assert.match(src, /process\.exit\(fails \+ \(strict \? manual \+ planned : 0\) \? 1 : 0\)/);
  assert.match(block, /1 if any FAIL \(or any MANUAL\/PLANNED with --strict\); --live spends credits/);
});

test("DRIFT IFACE 8.2: check-narration-rights.mjs and the other scripts beyond the block's table follow the same scheme but are not listed", () => {
  const r = run("scripts/check-narration-rights.mjs");
  assert.equal(r.status, 2);
  assert.equal(rows.some((x) => x.script === "scripts/check-narration-rights.mjs"), false);
  assert.match(issues, /IFACE 8\.2 DRIFT/);
});
