// Every command AUTOPILOT.md assigns to a lane must match an allow rule of that lane, so the
// hands-off run never stops on a tool-approval prompt. Section: "Commands per lane" between markers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const doc = readFileSync(join(ROOT, "docs/AUTOPILOT.md"), "utf8");
const m = doc.match(/<!-- lane-commands -->([\s\S]*?)<!-- \/lane-commands -->/);
const rows = (m?.[1] ?? "").split("\n").map((l) => l.match(/^\|\s*([a-z0-9-]+)\s*\|\s*`([^`]+)`\s*\|/)).filter(Boolean).map((x) => [x[1], x[2]]);
const re = (p) => new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
const allow = (lane) =>
  JSON.parse(readFileSync(join(ROOT, `.kiro/agents/${lane}.json`), "utf8")).permissions.rules
    .filter((r) => r.capability === "shell" && r.effect === "allow").flatMap((r) => r.match);
const deny = (lane) =>
  JSON.parse(readFileSync(join(ROOT, `.kiro/agents/${lane}.json`), "utf8")).permissions.rules
    .filter((r) => r.capability === "shell" && r.effect === "deny").flatMap((r) => r.match);

test("AUTOPILOT.md has a 'Commands per lane' table with rows", () => {
  assert.ok(m, "markers <!-- lane-commands --> missing");
  assert.ok(rows.length >= 15, `only ${rows.length} rows`);
});

for (const [lane, cmd] of rows) {
  test(`${lane} may run \`${cmd}\` without an approval prompt`, () => {
    assert.ok(allow(lane).some((p) => re(p).test(cmd)), `no shell allow rule of ${lane} matches: ${cmd}`);
    assert.ok(!deny(lane).some((p) => re(p).test(cmd)), `a deny rule of ${lane} matches: ${cmd}`);
  });
}
