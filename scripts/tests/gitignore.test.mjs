// .gitignore must cover what the build, the tests and local secrets create, and must not hide files the product needs.
// Uses `git check-ignore` on paths that do not exist yet. No network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ignored = (p) => spawnSync("git", ["check-ignore", "-q", "--no-index", p], { cwd: ROOT }).status === 0;

test("secrets and local state are ignored by git, not only by .kiroignore", () => {
  for (const p of [".env", ".env.local", ".dev.vars", "apps/web/.dev.vars", "certs/server.pem", "keys/id.key", "secrets.json", ".wrangler/state/v3/d1/x.sqlite", ".autopilot-stop"]) {
    assert.ok(ignored(p), `${p} should be ignored`);
  }
});

test("build output, test output and caches are ignored", () => {
  for (const p of ["dist/index.html", ".output/server/index.mjs", ".tanstack/tmp/x", ".vinxi/build/x", "coverage/lcov.info", "playwright-report/index.html", "test-results/a/trace.zip", "npm-debug.log", "debug.log", "build/narration-fake/auta-dodo/01.spitch.opus"]) {
    assert.ok(ignored(p), `${p} should be ignored`);
  }
});

test("raw audio masters are ignored and never committed", () => {
  for (const p of ["audio-masters/auta-dodo.wav", "raw-recordings/take1.flac", "take.wav", "take.aiff"]) assert.ok(ignored(p), `${p} should be ignored`);
});

test("files the product needs stay trackable", () => {
  for (const p of [".env.example", "migrations/0001_init.sql", "public/audio/auta-dodo/01.synthetic.opus", "public/audio/auta-dodo/01.opus", "public/data/tales/auta-dodo.json",
    "public/art/auta-dodo/scene-1.avif", "wrangler.jsonc", "package.json", "package-lock.json", "src/routes/index.tsx", "docs/traceability.md", ".kiro/hooks/logs/blocks.jsonl", ".kiro/hooks/logs/sessions.jsonl"]) {
    assert.ok(!ignored(p), `${p} must not be ignored`);
  }
});
