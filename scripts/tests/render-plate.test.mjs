import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { run, cacheKey, RenderError } from "../render-plate.mjs";

const tmpRoot = () => fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-render-plate-"));

test("RenderError redacts API key and truncates body to 300 chars", () => {
  const err = new RenderError(429, "Quota hit with key SECRET_KEY_123 " + "x".repeat(400), "SECRET_KEY_123");
  assert.equal(err.status, 429);
  assert.ok(!err.message.includes("SECRET_KEY_123"));
  assert.ok(!err.body.includes("SECRET_KEY_123"));
  assert.ok(err.body.length <= 300);
});

test("dry-run prints plan without making any network call or writing files", async () => {
  const root = tmpRoot();
  const logs = [];
  const res = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Mud-brick porch", "--dry-run", "--root", root],
    { env: {}, log: (m) => logs.push(m), fetchImpl: async () => { throw new Error("must not fetch"); } },
  );
  assert.equal(res.code, 0);
  assert.match(logs.join("\n"), /PLAN:/);
  assert.equal(fs.existsSync(path.join(root, "build/art-scratch/auta-dodo/zaure/zaure-plate.png")), false);
});

test("fake provider writes valid PNG files (RGB plate, RGBA cutout) and caches repeats", async () => {
  const root = tmpRoot();
  const res1 = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Zaure porch at dusk", "--provider", "fake", "--root", root],
    { env: {} },
  );
  assert.equal(res1.code, 0);
  assert.equal(res1.status, "generated");
  assert.ok(fs.existsSync(res1.outPath));
  const sig = fs.readFileSync(res1.outPath).subarray(0, 8);
  assert.deepEqual([...sig], [137, 80, 78, 71, 13, 10, 26, 10]);

  const res2 = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Zaure porch at dusk", "--provider", "fake", "--root", root],
    { env: {} },
  );
  assert.equal(res2.code, 0);
  assert.equal(res2.status, "cached");

  const cut = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "cutout", "--prompt", "Horned Dodo silhouette", "--provider", "fake", "--root", root],
    { env: {} },
  );
  assert.equal(cut.code, 0);
  const ihdr = fs.readFileSync(cut.outPath);
  // PNG IHDR color type at offset 25: 6 = RGBA
  assert.equal(ihdr[25], 6);
});

test("live gemini run without GEMINI_API_KEY exits 2 and never fetches", async () => {
  const root = tmpRoot();
  const errs = [];
  const res = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Zaure porch", "--root", root],
    { env: {}, errLog: (m) => errs.push(m), fetchImpl: async () => { throw new Error("must not fetch"); } },
  );
  assert.equal(res.code, 2);
  assert.match(errs.join("\n"), /GEMINI_API_KEY/);
});

test("live gemini run stops cleanly with exit 3 on 429 quota block and redacts key", async () => {
  const root = tmpRoot();
  const errs = [];
  const res = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Zaure porch", "--root", root],
    {
      env: { GEMINI_API_KEY: "KEY_XYZ" },
      errLog: (m) => errs.push(m),
      fetchImpl: async (url, init) => {
        assert.ok(!url.includes("KEY_XYZ"), "key must go in header, not URL");
        assert.equal(init.headers["x-goog-api-key"], "KEY_XYZ");
        return new Response("RESOURCE_EXHAUSTED retry in 4h56m KEY_XYZ", { status: 429, headers: { "Retry-After": "300" } });
      },
    },
  );
  assert.equal(res.code, 3);
  assert.match(errs.join("\n"), /BLOCKED/);
  assert.ok(!errs.join("\n").includes("KEY_XYZ"));
});

test("live gemini run caches result so second call makes zero HTTP requests", async () => {
  const root = tmpRoot();
  const pngBytes = Buffer.from([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0, 144, 119, 83, 222,
    0, 0, 0, 12, 73, 68, 65, 84, 8, 215, 99, 96, 96, 96, 0, 0, 0, 4, 0, 1, 39, 52, 39, 10, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
  ]);
  let calls = 0;
  const fetchImpl = async () => {
    calls++;
    return new Response(
      JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: pngBytes.toString("base64") } }] } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };
  const args = ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Zaure gate", "--root", root];
  const r1 = await run(args, { env: { GEMINI_API_KEY: "K1" }, fetchImpl });
  assert.equal(r1.code, 0);
  assert.equal(r1.status, "generated");
  assert.equal(calls, 1);

  const r2 = await run(args, { env: { GEMINI_API_KEY: "K1" }, fetchImpl });
  assert.equal(r2.code, 0);
  assert.equal(r2.status, "cached");
  assert.equal(calls, 1);
});

test("max-usd cap stops before calling API when cumulative tale cost would exceed cap", async () => {
  const root = tmpRoot();
  const errs = [];
  const res = await run(
    ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Expensive test", "--max-usd", "0.01", "--root", root],
    { env: { GEMINI_API_KEY: "K1" }, errLog: (m) => errs.push(m), fetchImpl: async () => { throw new Error("must not fetch"); } },
  );
  assert.equal(res.code, 1);
  assert.match(errs.join("\n"), /max-usd/);
});

test("cacheKey changes when model, kind or prompt changes", () => {
  const a = cacheKey({ provider: "gemini", model: "gemini-nano-banana-2.1", kind: "plate", prompt: "x", negative: "", aspect: "16:9" });
  const b = cacheKey({ provider: "gemini", model: "gemini-nano-banana-2.1", kind: "cutout", prompt: "x", negative: "", aspect: "16:9" });
  assert.notEqual(a, b);
});

test("CLI --help exits 0 cleanly", () => {
  const r = spawnSync("node", ["scripts/render-plate.mjs", "--help"], { cwd: path.resolve("."), encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /gemini-nano-banana-2\.1/);
});

// ---------------------------------------------------------------- gaps 1 to 5 (review of 21 Nov 2026)
import * as mod from "../render-plate.mjs";

const magick = (args, opts = {}) => spawnSync("magick", args, { encoding: opts.buffer ? "buffer" : "utf8" });
const pngB64 = (size, color = "#123456") => magick(["-size", size, `xc:${color}`, "png:-"], { buffer: true }).stdout.toString("base64");
const imageResponse = (b64, usage) =>
  new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: b64 } }] } }], ...(usage ? { usageMetadata: usage } : {}) }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
const dimsOf = (p) => magick(["identify", "-format", "%wx%h", p]).stdout.trim();
const pixelAt = (p, x, y) => {
  const s = magick([p, "-depth", "8", "-format", `%[pixel:p{${x},${y}}]`, "info:"]).stdout.trim();
  const name = /^(\w+)\(/.exec(s)?.[1] ?? "";
  const nums = (/\(([^)]*)\)/.exec(s)?.[1] ?? "").split(",").map((n) => Number(n.replace("%", "")));
  if (name.startsWith("gray")) return { r: nums[0], g: nums[0], b: nums[0], a: nums.length > 1 ? nums[1] : 1, raw: s };
  return { r: nums[0], g: nums[1], b: nums[2], a: nums.length > 3 ? nums[3] : 1, raw: s };
};
const baseArgs = (root, extra = []) => ["--tale", "auta-dodo", "--scene", "zaure", "--kind", "plate", "--prompt", "Zaure porch", "--root", root, ...extra];

test("gap 1: a generated image of the wrong size is normalised to 1376x768 and the log says so; the right size is left alone", async () => {
  const root = tmpRoot();
  const logs = [];
  const res = await run(baseArgs(root), { env: { GEMINI_API_KEY: "K1" }, log: (m) => logs.push(m), fetchImpl: async () => imageResponse(pngB64("100x50")) });
  assert.equal(res.code, 0);
  assert.equal(dimsOf(res.outPath), "1376x768");
  assert.match(logs.join("\n"), /NORMALISED 100x50 -> 1376x768/);

  const root2 = tmpRoot();
  const logs2 = [];
  const res2 = await run(baseArgs(root2), { env: { GEMINI_API_KEY: "K1" }, log: (m) => logs2.push(m), fetchImpl: async () => imageResponse(pngB64("1376x768")) });
  assert.equal(res2.code, 0);
  assert.equal(dimsOf(res2.outPath), "1376x768");
  assert.doesNotMatch(logs2.join("\n"), /NORMALISED/);
});

test("gap 1: --size sets the target size and a bad size is a usage error", async () => {
  const root = tmpRoot();
  const res = await run(baseArgs(root, ["--size", "688x384"]), { env: { GEMINI_API_KEY: "K1" }, fetchImpl: async () => imageResponse(pngB64("100x50")) });
  assert.equal(res.code, 0);
  assert.equal(dimsOf(res.outPath), "688x384");
  const bad = await run(baseArgs(tmpRoot(), ["--size", "huge"]), { env: { GEMINI_API_KEY: "K1" }, errLog: () => {}, fetchImpl: async () => { throw new Error("must not fetch"); } });
  assert.equal(bad.code, 2);
});

test("gap 3: the matte clears the enclosed hole and the corners, keeps the body, and despills a green fringe", () => {
  assert.equal(typeof mod.extractMatteWithMagick, "function", "extractMatteWithMagick must be exported");
  const dir = tmpRoot();
  const raw = path.join(dir, "raw.png");
  const out = path.join(dir, "cutout.png");
  // green backdrop, a black body with a hole (green) in the middle, and a green-tinted fringe ring on the body edge
  const made = magick(["-size", "200x120", "xc:#00FF00", "-fill", "black", "-draw", "ellipse 100,60 70,45 0,360",
    "-fill", "#00FF00", "-draw", "circle 100,60 100,75",
    "-fill", "none", "-stroke", "#2e9a2e", "-strokewidth", "2", "-draw", "ellipse 100,60 70,45 0,360", raw]);
  assert.equal(made.status, 0, made.stderr);
  mod.extractMatteWithMagick(raw, out);
  assert.equal(pixelAt(out, 0, 0).a, 0, "corner is transparent");
  assert.equal(pixelAt(out, 100, 60).a, 0, "enclosed hole is transparent (a corner flood fill never reaches it)");
  const body = pixelAt(out, 140, 60);
  assert.equal(body.a, 1, "body stays opaque");
  assert.ok(body.r < 30 && body.g < 30 && body.b < 30, `body stays dark: ${body.raw}`);
  const fringe = pixelAt(out, 170, 60);
  assert.ok(fringe.a > 0, `fringe pixel is kept: ${fringe.raw}`);
  assert.ok(fringe.g <= Math.max(fringe.r, fringe.b) + 2, `green is despilled on the fringe: ${fringe.raw}`);
  assert.equal(fs.readFileSync(out)[25], 6, "the cutout is a real RGBA PNG (colour type 6), even when every kept pixel is grey");
});

test("gap 4: the cost recorded is the real token usage when the API returns it, and the fixed estimate when it does not", async () => {
  const root = tmpRoot();
  const res = await run(baseArgs(root), { env: { GEMINI_API_KEY: "K1" }, fetchImpl: async () => imageResponse(pngB64("1376x768"), { promptTokenCount: 200, candidatesTokenCount: 1120 }) });
  assert.equal(res.code, 0);
  const cache = JSON.parse(fs.readFileSync(path.join(root, "build/art-scratch/auta-dodo/render-cache.json"), "utf8"));
  assert.equal(cache.totalUsd, 0.0339); // 200 x $1.50/M + 1120 x $30/M
  const root2 = tmpRoot();
  const res2 = await run(baseArgs(root2), { env: { GEMINI_API_KEY: "K1" }, fetchImpl: async () => imageResponse(pngB64("1376x768")) });
  assert.equal(res2.code, 0);
  const cache2 = JSON.parse(fs.readFileSync(path.join(root2, "build/art-scratch/auta-dodo/render-cache.json"), "utf8"));
  assert.equal(cache2.totalUsd, mod.DEFAULT_USD_PER_IMAGE);
});

test("the pre-call estimate is not below what live generation actually cost (22 Nov 2026: $0.0508 plate, $0.0419 cutout)", () => {
  assert.ok(mod.DEFAULT_USD_PER_IMAGE >= 0.05, `estimate ${mod.DEFAULT_USD_PER_IMAGE} is below the live-measured $0.0508`);
  assert.ok(mod.DEFAULT_USD_PER_IMAGE <= 0.1, "and not absurdly high");
});

test("gap 5: the cache key includes the target size", () => {
  const base = { provider: "gemini", model: "gemini-nano-banana-2.1", kind: "plate", prompt: "x", negative: "", aspect: "16:9" };
  assert.notEqual(cacheKey({ ...base, size: "1376x768" }), cacheKey({ ...base, size: "688x384" }));
  assert.equal(cacheKey({ ...base }), cacheKey({ ...base, size: "1376x768" }), "the default size is 1376x768");
});

test("gap 2: a 200 answer with no image (safety block or text only) is a failure that names the reason, writes nothing and costs nothing", async () => {
  const root = tmpRoot();
  const errs = [];
  const res = await run(baseArgs(root), {
    env: { GEMINI_API_KEY: "K1" },
    errLog: (m) => errs.push(m),
    fetchImpl: async () => new Response(JSON.stringify({ candidates: [{ finishReason: "SAFETY", content: { parts: [{ text: "I can't make that." }] } }] }), { status: 200 }),
  });
  assert.equal(res.code, 1);
  assert.match(errs.join("\n"), /SAFETY/);
  assert.equal(fs.existsSync(path.join(root, "build/art-scratch/auta-dodo/zaure/zaure-plate.png")), false);
  assert.equal(fs.existsSync(path.join(root, "build/art-scratch/auta-dodo/render-cache.json")), false);
});
