// IFACE 6.2 (IFACE-R6.2; IFACE-P11). The `iface:pack` and `iface:scans` blocks of docs/interfaces.md (sections 7.2 and 7.3) against
// public/data/packs.json, the files it lists, config/pack.json and scripts/bundle-budget.mjs. Where a block and the code differ today
// the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry (IFACE 6.2).
// Run: node --test scripts/tests/pack-block-pin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";
import { measurePacks } from "../bundle-budget.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const blocks = parse(read("docs/interfaces.md")).blocks;
const packBlock = blocks.get("pack") ?? "";
const scansBlock = blocks.get("scans") ?? "";
const issues = read("docs/spec-issues.md");
const manifest = JSON.parse(read("public/data/packs.json"));
const cfg = JSON.parse(read("config/pack.json"));
const KINDS = ["json", "plate", "layer", "sprite", "shader", "clip", "poster", "scan", "audio"];
const LAZY_KINDS = ["sprite", "shader", "clip"];

test("iface:pack names the manifest shape, the nine kinds and the limits' source", () => {
  assert.match(packBlock, /public\/data\/packs\.json \{/);
  assert.match(packBlock, /schemaVersion: 1/);
  for (const k of KINDS) assert.ok(packBlock.includes(`"${k}"`), `kind ${k} is in the block`);
  assert.match(packBlock, /all from config\/pack\.json/);
  assert.match(packBlock, /maxBytes \(default 8 MB\)/);
  assert.match(packBlock, /plateTargetBytes \(250 KB\)/);
  assert.match(packBlock, /scanMaxBytes \(140 KB\)/);
  assert.match(packBlock, /audioBeatMaxBytes \(100 KB\)/);
  assert.match(packBlock, /lazyAheadBeats/);
  assert.match(packBlock, /Page API \(src\/lib\/packs\.ts\): download\(slug, onProgress, signal\) -> Promise<"ready"\|"partial"\|"no-space">; remove\(slug\); state\(slug\)/);
});

test("config/pack.json holds the defaults the block prints", () => {
  assert.equal(cfg.maxBytes, 8_000_000);
  assert.equal(cfg.plateTargetBytes, 250_000);
  assert.equal(cfg.scanMaxBytes, 140_000);
  assert.equal(cfg.audioBeatMaxBytes, 100_000);
  assert.equal(typeof cfg.lazyAheadBeats, "number");
});

test("packs.json has schemaVersion 1 and every entry has the block's fields, kinds and slug-scoped urls", () => {
  assert.equal(manifest.schemaVersion, 1);
  const slugs = Object.keys(manifest.packs);
  assert.ok(slugs.length >= 1);
  for (const slug of slugs) {
    const p = manifest.packs[slug];
    assert.deepEqual(Object.keys(p).sort(), ["bytes", "files"], slug);
    assert.ok(Number.isInteger(p.bytes), slug);
    assert.ok(p.files.length > 0, slug);
    for (const f of p.files) {
      assert.deepEqual(Object.keys(f).sort(), ["bytes", "kind", "lazy", "url"], `${slug} ${f.url}`);
      assert.ok(KINDS.includes(f.kind), `${slug} ${f.url} kind ${f.kind}`);
      assert.ok(Number.isInteger(f.bytes) && f.bytes > 0, `${slug} ${f.url}`);
      assert.equal(typeof f.lazy, "boolean");
      assert.ok(f.url.startsWith("/"), f.url);
    }
    assert.ok(p.files.some((f) => f.url === `/data/tales/${slug}.json` && f.kind === "json"), `${slug} lists its tale JSON`);
    for (const f of p.files.filter((x) => x.kind === "audio")) assert.ok(f.url.startsWith(`/audio/${slug}/`) && f.url.endsWith(".opus"), f.url);
  }
});

test("lazy is true exactly for sprite, shader and clip files", () => {
  for (const [slug, p] of Object.entries(manifest.packs)) {
    for (const f of p.files) assert.equal(f.lazy, LAZY_KINDS.includes(f.kind), `${slug} ${f.url} (${f.kind})`);
  }
});

test("the pack's bytes is the sum of its files and each file's bytes is its size on disk", () => {
  for (const [slug, p] of Object.entries(manifest.packs)) {
    assert.equal(p.bytes, p.files.reduce((n, f) => n + f.bytes, 0), `${slug} sum`);
    for (const f of p.files) {
      const file = path.join(root, "public", f.url);
      assert.ok(fs.existsSync(file), `${f.url} exists`);
      assert.equal(fs.statSync(file).size, f.bytes, `${f.url} size`);
    }
  }
});

test("bundle-budget's measurePacks passes the shipped manifest and fails each documented limit", () => {
  const ok = measurePacks(manifest.packs, cfg);
  assert.deepEqual(ok.problems, []);
  const f = (url, bytes, kind) => ({ url, bytes, kind, lazy: LAZY_KINDS.includes(kind) });
  const one = (files) => measurePacks({ t: { files } }, cfg);
  assert.equal(one([f("/a.json", cfg.maxBytes + 1, "json")]).ok, false, "pack over maxBytes");
  assert.equal(one([f("/a.avif", cfg.plateTargetBytes + 1, "plate")]).ok, false, "plate over plateTargetBytes");
  assert.equal(one([f("/s.webp", cfg.scanMaxBytes + 1, "scan")]).ok, false, "scan over scanMaxBytes");
  assert.equal(one([f("/a.opus", cfg.audioBeatMaxBytes + 1, "audio")]).ok, false, "audio over audioBeatMaxBytes");
  assert.equal(one([f("/c.webm", cfg.clipMaxBytes + 1, "clip")]).ok, false, "clip over clipMaxBytes");
  const clips = Array.from({ length: cfg.clipsPerTaleMax + 1 }, (_, i) => f(`/c${i}.webm`, 1000, "clip"));
  assert.equal(one(clips).ok, false, "more than clipsPerTaleMax clips");
  assert.equal(one([f("/a.avif", cfg.plateTargetBytes, "plate")]).ok, true, "a plate exactly at the target passes");
});

test("lazy sprite, shader and clip files are reported on their own and still count in the pack sum", () => {
  const files = [
    { url: "/x.json", bytes: 10, kind: "json", lazy: false },
    { url: "/x.js", bytes: 20, kind: "shader", lazy: true },
    { url: "/x.png", bytes: 30, kind: "sprite", lazy: true },
  ];
  const r = measurePacks({ t: { files } }, cfg);
  assert.deepEqual(r.lazy.map((l) => l.kind), ["shader", "sprite"]);
  assert.equal(r.sizes[0].bytes, 60);
});

test("iface:scans names the allowed path, its size limit and the archive.org fallback", () => {
  assert.match(scansBlock, /public\/scans\/<slug>\/<file>\.webp \(each <= 140 KB\)/);
  assert.match(scansBlock, /sourceSpread/);
  assert.match(scansBlock, /archive\.org through source\.scans/);
});

/** Every scan a beat names, with whether it follows the block's public/scans/<slug>/<file>.webp rule. */
function namedScans() {
  const dir = path.join(root, "public/data/tales");
  const out = [];
  for (const file of fs.readdirSync(dir).filter((n) => n.endsWith(".json") && n !== "index.json").sort()) {
    const tale = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    for (const b of tale.beats ?? []) {
      for (const key of ["ajamiImg", "textImg"]) {
        const rel = b.sourceSpread?.[key];
        if (rel && !out.some((x) => x.rel === rel)) out.push({ slug: tale.slug, rel, ok: new RegExp(`^scans/${tale.slug}/[^/]+\\.webp$`).test(rel) });
      }
    }
  }
  return out;
}
// The scans that break the slug-folder rule today (DRIFT SF-3). A new one, or one moved into its folder, fails the test below.
// Empty since IFACE B-1 (25 Nov 2026): the compiler writes scans/<slug>/ and gizo's four scans moved into their folder.
const LOOSE = [];

test("every scan a beat names is a .webp file on disk within scanMaxBytes, under public/scans/<slug>/ except the DRIFT SF-3 list", () => {
  const all = namedScans();
  assert.ok(all.length > 0);
  for (const s of all) {
    assert.match(s.rel, /^scans\/.+\.webp$/, s.rel);
    const size = fs.statSync(path.join(root, "public", s.rel)).size;
    assert.ok(size <= cfg.scanMaxBytes, `${s.rel} is ${size} bytes`);
  }
  assert.deepEqual(all.filter((s) => !s.ok).map((s) => s.rel).sort(), LOOSE);
  assert.ok(all.some((s) => s.slug === "auta-dodo" && s.ok), "auta-dodo follows the rule");
});

test("DRIFT SF-3: the scans block still says 'Today (mock)' with two mocks/theater files (the scan paths themselves now follow the rule)", () => {
  assert.match(scansBlock, /Today \(mock\): mocks\/theater\/scans\/hausa-folk-tales-p151\.jpg, mocks\/theater\/scans\/tremearne-p409\.jpg/);
  assert.deepEqual(namedScans().filter((s) => !s.ok), []);
  assert.match(issues, /IFACE 6\.2 DRIFT SF-3/);
});

test("every scan a beat names is in that tale's pack, and the pack lists only files that exist (IFACE S-2)", () => {
  for (const slug of Object.keys(manifest.packs)) {
    const tale = JSON.parse(read(`public/data/tales/${slug}.json`));
    const urls = new Set(manifest.packs[slug].files.map((f) => f.url));
    for (const b of tale.beats ?? []) for (const k of ["ajamiImg", "textImg"]) {
      const rel = b.sourceSpread?.[k];
      if (rel) assert.ok(urls.has(`/${rel}`), `${slug}: /${rel} is not in the pack`);
    }
  }
  assert.ok(Object.keys(manifest.packs).includes("gizo-greedy-birds"));
});

// A scene plate is honestly pending (same rule as scripts/lib/make-packs.mjs): alt "Plate not yet made.", no layers, no file on disk.
const isPendingScene = (s, exists) =>
  /not yet made/i.test(s?.alt ?? "") && (!Array.isArray(s?.layers) || s.layers.length === 0) && !exists(s.src);
// Problems with a pack's plates: a claimed (non-pending) plate missing from the pack, or any non-AVIF plate.
function platePackProblems(slug, tale, files, exists) {
  const problems = [];
  const plates = files.filter((f) => f.kind === "plate");
  for (const [id, s] of Object.entries(tale.scenes ?? {})) {
    if (!s?.src || isPendingScene(s, exists)) continue;
    if (!plates.some((f) => f.url === `/${s.src}`)) problems.push(`${slug}: scene ${id} names /${s.src} but the pack has no such plate`);
  }
  for (const f of plates) if (!f.url.endsWith(".avif")) problems.push(`${slug}: plate ${f.url} is not AVIF`);
  return problems;
}

test("SF-7 plate check: fails on a pack missing a claimed plate or holding a non-AVIF plate; passes for an honestly pending tale", () => {
  const scene = { src: "art/x/a.avif", alt: "A lamp." };
  const none = () => false;
  const ok = [{ kind: "plate", url: "/art/x/a.avif" }];
  assert.deepEqual(platePackProblems("x", { scenes: { s1: scene } }, ok, none), []);
  assert.equal(platePackProblems("x", { scenes: { s1: scene } }, [], none).length, 1, "claimed plate missing");
  assert.equal(platePackProblems("x", { scenes: { s1: scene } }, [{ kind: "plate", url: "/art/x/a.webp" }], none).length, 2, "missing and non-AVIF");
  assert.equal(platePackProblems("x", { scenes: { s1: scene } }, [...ok, { kind: "plate", url: "/art/x/b.png" }], none).length, 1, "non-AVIF extra");
  const pending = { src: "art/x/p.avif", alt: "Plate not yet made.", layers: [] };
  assert.deepEqual(platePackProblems("x", { scenes: { s1: pending } }, [], none), [], "pending tale needs no plate");
  assert.equal(platePackProblems("x", { scenes: { s1: pending } }, [], () => true).length, 1, "a pending scene whose file exists is claimed");
});

test("DRIFT SF-7: the block says plates are 'AVIF with WebP fallback' and download() 3 results; the pack has AVIF only and packs.ts adds 'retry'", () => {
  assert.match(packBlock, /scene plates \(AVIF with WebP fallback\)/);
  for (const slug of Object.keys(manifest.packs)) {
    const tale = JSON.parse(read(`public/data/tales/${slug}.json`));
    const problems = platePackProblems(slug, tale, manifest.packs[slug].files, (rel) => fs.existsSync(path.join(root, "public", rel)));
    assert.deepEqual(problems, [], `${slug}: ${problems.join("; ")} (SF-7 would be fixed if a plate is not AVIF; update the entry)`);
  }
  assert.match(packBlock, /Promise<"ready"\|"partial"\|"no-space">/);
  assert.match(read("src/lib/packs.ts"), /export type DownloadResult = "ready" \| "partial" \| "retry" \| "no-space";/);
  assert.match(issues, /IFACE 6\.2 DRIFT SF-7/);
});
