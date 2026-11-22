// DEPLOY 4.4. Property DEPLOY-P19. Requirement DEPLOY-R10.3.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { HOST_LIMITS, checkHostLimits } from "../lib/host-limits.mjs";

test("a file over 25 MiB fails, naming the file and the limit", () => {
  const out = checkHostLimits([{ path: "data/big.webm", bytes: HOST_LIMITS.perFileBytes + 1 }, { path: "ok.js", bytes: 10 }]);
  assert.equal(out.length, 1);
  assert.match(out[0], /data\/big\.webm/);
  assert.match(out[0], /25 MiB/);
});

test("a file exactly at the limit passes", () => {
  assert.deepEqual(checkHostLimits([{ path: "a", bytes: HOST_LIMITS.perFileBytes }]), []);
});

test("a file count over the cap fails and names the cap", () => {
  const files = Array.from({ length: HOST_LIMITS.maxFiles + 1 }, (_, i) => ({ path: `f${i}`, bytes: 1 }));
  const out = checkHostLimits(files);
  assert.equal(out.length, 1);
  assert.match(out[0], /20000/);
  assert.deepEqual(checkHostLimits(files.slice(1)), []);
});

test("the CLI --limits <dir> exits 1 for an oversize file and 0 for a small tree", () => {
  const dir = mkdtempSync(join(tmpdir(), "hl-"));
  mkdirSync(join(dir, "d"));
  writeFileSync(join(dir, "d", "a.txt"), "x");
  const script = new URL("../check-headers.mjs", import.meta.url).pathname;
  assert.equal(spawnSync(process.execPath, [script, "--limits", dir]).status, 0);
  assert.equal(spawnSync(process.execPath, [script, "--limits", dir, "--per-file-bytes", "0"]).status, 1);
});
