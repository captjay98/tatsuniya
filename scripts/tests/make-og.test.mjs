// MKT 7.1 (MKT-R12.2). Run: node --test scripts/tests/make-og.test.mjs
// make-og.mjs lays the honest label on the image itself. The plan is tested without any tool; the real render runs only when
// ImageMagick is installed and is then checked for a 1200x630 JPEG under the image budget.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ogPlan, OG_WIDTH, OG_HEIGHT, OG_LABEL } from "../make-og.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));
const hasMagick = spawnSync("magick", ["-version"]).status === 0;

test("the plan is 1200x630, from the hero tale's plate, with the label AI-assisted art on the image", () => {
  const p = ogPlan(root, cfg);
  assert.equal(OG_WIDTH, 1200);
  assert.equal(OG_HEIGHT, 630);
  assert.equal(OG_LABEL, "AI-assisted art");
  assert.match(p.input, /public\/art\/auta-dodo\/lair\.webp$/);
  assert.equal(p.output.endsWith("public/og/site.jpg"), true);
  assert.ok(p.args.includes("1200x630^"));
  assert.ok(p.args.includes("AI-assisted art"), "the label is an argument of the drawing command");
  assert.ok(p.args.includes("Tatsuniya"));
});

test("the plan names a missing plate instead of drawing a blank card", () => {
  assert.throws(() => ogPlan(root, { ...cfg, heroTale: "no-such-tale" }), /no plate/i);
});

test("the shipped og image exists, is 1200x630 and is under the image budget", { skip: !fs.existsSync(path.join(root, "public/og/site.jpg")) && "public/og/site.jpg not generated yet" }, () => {
  const f = path.join(root, "public/og/site.jpg");
  assert.ok(fs.statSync(f).size <= cfg.budgets.imageBytes, `${fs.statSync(f).size} bytes`);
  const buf = fs.readFileSync(f);
  assert.equal(buf[0], 0xff);
  assert.equal(buf[1], 0xd8);
  let i = 2, w = 0, h = 0;
  while (i < buf.length) { // walk the JPEG markers to the first SOF
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xc3) { h = buf.readUInt16BE(i + 5); w = buf.readUInt16BE(i + 7); break; }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  assert.deepEqual([w, h], [1200, 630]);
});

test("a real render into a temp folder is 1200x630 (needs ImageMagick)", { skip: !hasMagick && "ImageMagick (magick) is not installed" }, () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
  const r = spawnSync(process.execPath, [path.join(root, "scripts/make-og.mjs"), "--out", path.join(out, "site.jpg")], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const id = spawnSync("magick", ["identify", "-format", "%wx%h", path.join(out, "site.jpg")], { encoding: "utf8" });
  assert.equal(id.stdout, "1200x630");
  fs.rmSync(out, { recursive: true, force: true });
});
