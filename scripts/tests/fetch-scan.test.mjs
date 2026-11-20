import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { scanUrl, scanPath, validArchiveId } from "../lib/scan.mjs";

test("scanUrl builds the plain-HTTP archive.org page-image URL", () => {
  assert.equal(scanUrl("cu31924026472278", 152, 1400), "https://archive.org/download/cu31924026472278/page/n152_w1400.jpg");
});

test("scanPath stays under the gitignored cache", () => {
  assert.equal(scanPath("cu31924026472278", 7), ".cache/scans/cu31924026472278/leaf-0007.jpg");
});

test("archive ids and leaves are validated", () => {
  assert.equal(validArchiveId("cu31924026472278"), true);
  for (const bad of ["", "../x", "a b", "a/b", "x?y", "-rf"]) assert.equal(validArchiveId(bad), false, bad);
  assert.throws(() => scanUrl("../x", 1, 1000));
  assert.throws(() => scanUrl("ok", -1, 1000));
  assert.throws(() => scanUrl("ok", 1, 50));
});

test("CLI --dry-run prints the URL and path and makes no request", () => {
  const r = spawnSync("node", ["scripts/fetch-scan.mjs", "--archive", "cu31924026472278", "--leaf", "152", "--dry-run"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /archive\.org\/download\/cu31924026472278\/page\/n152_w1400\.jpg/);
  assert.match(r.stdout, /\.cache\/scans\/cu31924026472278\/leaf-0152\.jpg/);
});

test("CLI refuses a bad archive id with exit 2", () => {
  const r = spawnSync("node", ["scripts/fetch-scan.mjs", "--archive", "../etc", "--leaf", "1", "--dry-run"], { encoding: "utf8" });
  assert.equal(r.status, 2);
});
