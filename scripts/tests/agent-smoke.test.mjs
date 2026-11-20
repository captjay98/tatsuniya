// Tests for scripts/agent-smoke.mjs. No credits are spent: a fake "kiro-cli" shell script stands in.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, chmodSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listAgents, buildPrompt, buildArgs, markerFor, judge, runAgent, runAll, renderTable } from "../agent-smoke.mjs";

const fake = (body) => {
  const d = mkdtempSync(join(tmpdir(), "smoke-"));
  const p = join(d, "kiro-cli");
  writeFileSync(p, `#!/bin/sh\n${body}\n`);
  chmodSync(p, 0o755);
  return p;
};

test("listAgents reads the file names in the agents dir", () => {
  const d = mkdtempSync(join(tmpdir(), "ag-"));
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, "b.json"), "{}");
  writeFileSync(join(d, "a.json"), "{}");
  writeFileSync(join(d, "note.txt"), "x");
  assert.deepEqual(listAgents(d), ["a", "b"]);
});

test("the prompt is a no-op: names the marker, asks for the model, forbids tools", () => {
  const p = buildPrompt("tale-auditor");
  assert.ok(p.includes(markerFor("tale-auditor")));
  assert.match(p, /model/i);
  assert.match(p, /do not (use|call) any tool/i);
  assert.match(p, /do not (read|write|change)/i);
});

test("the args use the real flags and trust no tool", () => {
  const a = buildArgs("x", "hello");
  assert.deepEqual(a.slice(0, 5), ["chat", "--no-interactive", "--agent", "x", "--trust-tools="]);
  assert.equal(a.at(-1), "hello");
});

test("judge: pass needs exit 0 and the marker; the model line is captured", () => {
  const m = markerFor("x");
  assert.equal(judge("x", { code: 0, stdout: `${m}\nMODEL: claude-opus-5.5\n` }).pass, true);
  assert.equal(judge("x", { code: 0, stdout: `${m}\nMODEL: claude-opus-5.5\n` }).model, "claude-opus-5.5");
  assert.equal(judge("x", { code: 1, stdout: m }).pass, false);
  assert.equal(judge("x", { code: 0, stdout: "nothing" }).pass, false);
  // ANSI colour codes must not hide the marker
  assert.equal(judge("x", { code: 0, stdout: `\u001b[32m${m}\u001b[0m` }).pass, true);
});

test("judge: the model id is read even when a second turn is glued onto the same line", () => {
  const m = markerFor("x");
  assert.equal(judge("x", { code: 0, stdout: `${m}\nMODEL: claude-opus-5.5I haven't fixed this` }).model, "claude-opus-5.5");
  assert.equal(judge("x", { code: 0, stdout: `${m}\nMODEL: unknownThe stop gate blocked` }).model, "unknown");
  assert.equal(judge("x", { code: 0, stdout: `${m}\nMODEL: auto` }).model, "auto");
});

test("a prompt that merely echoes the marker is not enough only when the agent never answered", () => {
  const r = judge("x", { code: 0, stdout: "" });
  assert.equal(r.pass, false);
  assert.match(r.reason, /marker/);
});

test("runAgent runs the binary, passes --agent, and records pass", async () => {
  const bin = fake(`echo "SMOKE-OK x"; echo "MODEL: auto"; echo "args: $*" >&2`);
  const r = await runAgent("x", { bin, timeoutMs: 5000 });
  assert.equal(r.agent, "x");
  assert.equal(r.pass, true);
  assert.equal(r.model, "auto");
});

test("runAgent records a failing exit honestly", async () => {
  const bin = fake(`echo boom; exit 3`);
  const r = await runAgent("y", { bin, timeoutMs: 5000 });
  assert.equal(r.pass, false);
  assert.equal(r.code, 3);
});

test("runAgent times out and fails", async () => {
  const bin = fake(`sleep 5`);
  const r = await runAgent("z", { bin, timeoutMs: 300 });
  assert.equal(r.pass, false);
  assert.match(r.reason, /timeout/);
});

test("runAll covers every agent and one failure does not stop the rest", async () => {
  const bin = fake(`case "$*" in *"--agent bad "*) exit 2;; esac; for a in "$@"; do last=$a; done; echo "$last" | grep -o 'SMOKE-OK [a-z-]*' | head -1; echo "MODEL: auto"`);
  const rs = await runAll(["good", "bad", "fine"], { bin, timeoutMs: 5000 });
  assert.deepEqual(rs.map((r) => r.pass), [true, false, true]);
  assert.match(renderTable(rs), /bad\s*\|\s*FAIL/);
  assert.match(renderTable(rs), /2 of 3 passed/);
});
