// DEPLOY 1.2 (DEPLOY-P4: no secret leaks). Run: node --test scripts/tests/no-secrets.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanText, scanTree } from "../lib/secret-scan.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Built from pieces so this file does not itself contain a matching string.
const fakeGoogle = "AI" + "za" + "A".repeat(35);
const fakeGithub = "gh" + "p_" + "a".repeat(36);
const fakeAws = "AK" + "IA" + "B".repeat(16);
const fakePem = "-----BEGIN " + "PRIVATE KEY-----";
const fakeAssign = ["GEMINI", "API", "KEY"].join("_") + "=" + "abcdefghij".repeat(2);

test("scanText flags each secret pattern", () => {
  for (const s of [fakeGoogle, fakeGithub, fakeAws, fakePem, fakeAssign]) {
    assert.ok(scanText(s).length > 0, s.slice(0, 8));
  }
});

test("scanText passes ${ENV} references and key names", () => {
  const name = ["GEMINI", "API", "KEY"].join("_");
  assert.deepEqual(scanText(`${name}=\${${name}}\nread ${name} from the environment`), []);
});

test("scanTree reports the file of a planted secret and never prints its value", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sec-"));
  fs.writeFileSync(path.join(dir, "a.js"), `const k = "${fakeGoogle}";\n`);
  fs.writeFileSync(path.join(dir, "b.js"), "const ok = 1;\n");
  const hits = scanTree(dir);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].file, "a.js");
  assert.ok(!JSON.stringify(hits).includes(fakeGoogle));
});

function plant(rel, text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sec-"));
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
  return scanTree(dir);
}

test("scanTree reads the example env file, .kiro/settings, docs/evidence, hook logs and a build log", () => {
  for (const rel of [".env.example", ".kiro/settings/mcp.json", "docs/evidence/x.md", ".kiro/hooks/logs/blocks.jsonl", "build.log"]) {
    const hits = plant(rel, `${fakeAssign}\n`);
    assert.equal(hits.length, 1, rel);
    assert.equal(hits[0].file, rel);
  }
});

test("only the owner hook fixtures and the real env file are skipped", () => {
  assert.deepEqual(plant(".kiro/hooks/fixtures/a/b.json", `${fakeAssign}\n`), []);
  assert.deepEqual(plant([".", "env"].join(""), `${fakeAssign}\n`), []);
});

test("the repository sources and the build output hold no secret", () => {
  const hits = [...scanTree(root), ...(fs.existsSync(path.join(root, "dist")) ? scanTree(path.join(root, "dist")) : [])];
  assert.deepEqual(hits, []);
});
