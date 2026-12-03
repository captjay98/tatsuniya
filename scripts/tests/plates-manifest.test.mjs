import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// CORP 8.3: review/plates/auta-dodo/manifest.json must describe the plates that are on disk
// (the 27 Nov 2026 MAI-Image-2.7 compound plate replaced the 25 Nov one). Bytes and sha256 are
// read from the files, never typed.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "review/plates/auta-dodo");
const manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const files = manifest.scenes.flatMap((s) => s.images.flatMap((i) => i.files.map((f) => ({ ...f, image: i }))));

test("every manifest file exists with the recorded bytes and sha256", () => {
  for (const f of files) {
    const p = path.join(root, f.file);
    assert.ok(fs.existsSync(p), `${f.file} missing`);
    assert.equal(fs.statSync(p).size, f.bytes, `${f.file} bytes`);
    assert.equal(sha(p), f.sha256, `${f.file} sha256`);
  }
});

test("every gallery copy is byte-identical to its shipped file", () => {
  for (const f of files.filter((x) => x.gallery)) {
    assert.equal(sha(path.join(dir, f.gallery)), f.sha256, `${f.gallery} differs from ${f.file}`);
  }
});

test("every file under public/art/auta-dodo is listed, and every image stays under maxBytes", () => {
  const onDisk = fs.readdirSync(path.join(root, "public/art/auta-dodo")).map((n) => `public/art/auta-dodo/${n}`).sort();
  assert.deepEqual([...files.map((f) => f.file)].sort(), onDisk);
  for (const f of files) assert.ok(f.bytes <= manifest.sizeLimits.maxBytes, f.file);
});

test("every auta-dodo plate names its tool and date and records its verbatim prompt (none 'NOT recorded')", () => {
  for (const s of manifest.scenes) {
    for (const img of s.images.filter((i) => i.kind === "plate")) {
      if (!/MAI-Image-2\.7/.test(img.tool)) continue; // older Gemini cutouts keep their own record
      assert.doesNotMatch(img.prompt, /NOT recorded/, `${s.id} prompt`);
      assert.match(img.date, /^2026-12-0[23]/, `${s.id} date`);
      assert.ok(img.prompt.length > 200, `${s.id} prompt is verbatim`);
    }
  }
  const compound = manifest.scenes.find((s) => s.id === "compound").images[0];
  assert.match(compound.tool, /MAI-Image-2\.7/);
});

test("the town plate records its r2 prompt (lamp at far left) and the local bottom-left dim, in the manifest and the brief", () => {
  const town = manifest.scenes.find((s) => s.id === "town").images[0];
  assert.match(town.prompt, /far LEFT/, "town manifest prompt is the r2 prompt");
  assert.match(town.date, /^2026-12-03/);
  assert.match(town.postProcess ?? "", /bottom-left/i, "town manifest names the local dim");
  const brief = fs.readFileSync(path.join(root, "art/briefs/auta-dodo.md"), "utf8");
  assert.match(brief, /far LEFT of the frame/, "brief holds the r2 prompt");
  assert.match(brief, /bottom-left vignette/i, "brief notes the local dim");
});
