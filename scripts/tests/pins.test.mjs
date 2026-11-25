// TATSU 2.3 (TATSU-R5.3). The pins record check against the REAL tree: every dependency version in package.json is exact,
// the Node version is exact, a lock file exists, and docs/framework-pins.md carries a check date and lists every dependency.
// The checker itself is scripts/check-pins.mjs (DEPLOY 1.1); its mutation cases are in check-pins.test.mjs. This file pins the
// repository's own state, with `now` fixed to the record date window so the test does not rot with the calendar.
// Run: node --test scripts/tests/pins.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkPins, readPinRecord, recordSection, EXACT } from "../check-pins.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const pkg = JSON.parse(read("package.json"));
const md = read("docs/framework-pins.md");
const record = readPinRecord(md);

test("every dependency, devDependency and the engines.node version is an exact x.y.z", () => {
  for (const sec of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
    for (const [name, ver] of Object.entries(pkg[sec] ?? {})) assert.match(ver, EXACT, `${sec}.${name} is "${ver}"`);
  }
  assert.match(pkg.engines.node, EXACT);
});

test("package.json has no overrides or resolutions with a range", () => {
  for (const key of ["overrides", "resolutions"]) {
    for (const [name, ver] of Object.entries(pkg[key] ?? {})) {
      if (typeof ver === "string") assert.match(ver, EXACT, `${key}.${name} is "${ver}"`);
    }
  }
});

test("docs/framework-pins.md carries a real calendar check date and a Cloudflare pair choice", () => {
  assert.ok(record, "line 'Scaffold pin record: YYYY-MM-DD' is present");
  assert.ok(!Number.isNaN(Date.parse(record.date)), record.date);
  assert.ok(record.pair, "line 'Cloudflare pair chosen: ...' is present");
  assert.ok(Date.parse(record.date) <= Date.now(), "the check date is not in the future");
});

test("the real tree passes the pins check on the record date (no problems), and a lock file exists", () => {
  const problems = checkPins({ pkg, hasLock: fs.existsSync(path.join(root, "package-lock.json")), record, now: record.date, section: recordSection(md) });
  assert.deepEqual(problems, []);
});

test("every package.json dependency is listed in the pin record section", () => {
  const section = recordSection(md);
  assert.ok(section, "the '## Scaffold-day record' section exists");
  const names = ["dependencies", "devDependencies"].flatMap((s) => Object.keys(pkg[s] ?? {}));
  const unlisted = names.filter((n) => !section.includes(n));
  assert.deepEqual(unlisted, []);
});

test("a record older than 30 days is a failure (the date is checked, not just present)", () => {
  const stale = new Date(Date.parse(record.date) + 31 * 86400000).toISOString().slice(0, 10);
  const problems = checkPins({ pkg, hasLock: true, record, now: stale, section: recordSection(md) });
  assert.ok(problems.some((p) => /older than 30 days/.test(p)), problems.join("\n"));
});

test("package.json has a check-pins script and the verify gate runs it", () => {
  assert.equal(pkg.scripts["check-pins"], "node scripts/check-pins.mjs");
  assert.match(read("scripts/verify.mjs"), /check-pins\.mjs/);
});
