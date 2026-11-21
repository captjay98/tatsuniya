#!/usr/bin/env node
// Quota-safe single-image renderer for Tatsuniya scene plates and transparent creature cutouts.
// Primary provider: Direct Gemini Image API (models/gemini-nano-banana-2.1) via GEMINI_API_KEY.
// Fallback: fake deterministic PNG for tests; agy CLI (gemini-4-hydrogen-high) stays manual/owner fallback.
//
// Usage:
//   node scripts/render-plate.mjs --probe
//   node scripts/render-plate.mjs --tale <slug> --scene <scene> --kind <plate|cutout> --prompt "<text>"
//     [--negative "<text>"] [--out <path>] [--size 1376x768] [--provider gemini|fake] [--model gemini-nano-banana-2.1]
//     [--max-usd 2.00] [--dry-run] [--no-matte] [--root dir]
//
// Exit codes:
//   0 ok, 1 validation/cap/render error, 2 missing GEMINI_API_KEY or usage error,
//   3 BLOCKED: API returned 402 or 429 quota/billing stop (nothing faked).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
export const DEFAULT_MODEL = "gemini-nano-banana-2.1";
export const DEFAULT_USD_PER_IMAGE = 0.05; // pre-call estimate; live cost on 22 Nov 2026 was $0.0508 (plate) and $0.0419 (cutout), the list price for 1K is $0.0336 before input and thinking tokens
export const DEFAULT_MAX_USD = 2.0; // per tale per run (~60 images at 1K; protects accidental runaway loops)
const SLUG = /^[a-z0-9-]+$/;

const redact = (s, key) => (key ? String(s ?? "").split(key).join("[key]") : String(s ?? ""));

export class RenderError extends Error {
  constructor(status, body, key) {
    const clean = redact(body, key).slice(0, 300);
    super(`Gemini Image ${status}: ${clean}`);
    this.name = "RenderError";
    this.status = status;
    this.body = clean;
  }
}

export const sha256 = (x) => crypto.createHash("sha256").update(x).digest("hex");

export const DEFAULT_SIZE = "1376x768";
export const cacheKey = ({ provider, model, kind, prompt, negative = "", aspect = "16:9", size = DEFAULT_SIZE }) =>
  sha256(JSON.stringify([provider, model, kind, String(prompt).trim(), String(negative).trim(), aspect, size]));

function parseArgs(argv) {
  const o = {
    provider: "gemini",
    model: DEFAULT_MODEL,
    kind: "plate",
    negative: "",
    aspect: "16:9",
    size: DEFAULT_SIZE,
    maxUsd: DEFAULT_MAX_USD,
    probe: false,
    dryRun: false,
    noMatte: false,
    help: false,
  };
  const val = (i) => {
    if (i + 1 >= argv.length) throw new Error(`${argv[i]} needs a value`);
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--tale") o.tale = val(i++);
    else if (a === "--scene") o.scene = val(i++);
    else if (a === "--kind") o.kind = val(i++);
    else if (a === "--prompt") o.prompt = val(i++);
    else if (a === "--negative") o.negative = val(i++);
    else if (a === "--out") o.out = val(i++);
    else if (a === "--provider") o.provider = val(i++);
    else if (a === "--model") o.model = val(i++);
    else if (a === "--aspect") o.aspect = val(i++);
    else if (a === "--size") o.size = val(i++);
    else if (a === "--max-usd") {
      o.maxUsd = Number(val(i++));
      if (!Number.isFinite(o.maxUsd) || o.maxUsd < 0) throw new Error("--max-usd must be >= 0");
    } else if (a === "--probe") o.probe = true;
    else if (a === "--dry-run") o.dryRun = true;
    else if (a === "--no-matte") o.noMatte = true;
    else if (a === "--root") o.root = val(i++);
    else if (a === "--help" || a === "-h") o.help = true;
    else throw new Error(`unknown argument ${a}`);
  }
  return o;
}

function buildPrompt({ kind, prompt, negative, aspect, noMatte }) {
  const parts = [String(prompt).trim()];
  if (kind === "plate") {
    parts.push(`Full-bleed ${aspect} composition, zero border or white frame, no text, no watermark, no creature or monster in frame.`);
  } else if (kind === "cutout") {
    if (!noMatte) {
      parts.push("Isolated single creature silhouette centered on a completely flat uniform #00FF00 chroma green backdrop, no cast floor shadow, crisp edges, no text, no white border.");
    } else {
      parts.push("Isolated single creature silhouette, no gore, no clear face, no text, no border.");
    }
  }
  if (negative && String(negative).trim()) parts.push(`Avoid: ${String(negative).trim()}.`);
  return parts.join(" ");
}

// Minimal pure-Node PNG writer for fake provider (8x8 RGB or RGBA, zero dependencies).
function makeSolidPng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = rgba ? 6 : 2; // 6=RGBA, 2=RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const bpp = rgba ? 4 : 3;
  const row = Buffer.alloc(1 + width * bpp);
  row[0] = 0;
  for (let x = 0; x < width; x++) {
    const o = 1 + x * bpp;
    row[o] = 18;
    row[o + 1] = 14;
    row[o + 2] = 11;
    if (rgba) row[o + 3] = x >= 2 && x <= 5 ? 255 : 0;
  }
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  const idat = zlib.deflateSync(raw);

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const t = Buffer.from(type, "ascii");
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  };
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Turns the flat #00FF00 backdrop of a creature render into real transparency. Every pixel near the key colour becomes transparent
// (so holes between horns and legs go too, not only what a corner flood fill reaches), then green spill on the kept edge pixels
// is clamped to the larger of red and blue. JPEG artefacts are why a tolerance (fuzz) is used.
export function extractMatteWithMagick(rawPath, outPngPath, { key = "#00FF00", fuzz = 22 } = {}) {
  const probe = spawnSync("magick", ["-version"], { encoding: "utf8" });
  if (probe.status !== 0) {
    throw new Error("ImageMagick (`magick`) is required to convert opaque creature cutout backdrops into transparent PNGs");
  }
  const r = spawnSync(
    "magick",
    [rawPath, "-alpha", "set", "-fuzz", `${fuzz}%`, "-transparent", key, "-channel", "G", "-fx", "min(g,max(r,b))", "+channel", "-define", "png:color-type=6", outPngPath],
    { encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error(`magick matte failed: ${(r.stderr || "").slice(0, 200)}`);
}

// Makes the file exactly `size` (cover-resize, centre crop, transparent padding if any). Returns the old size, or null if it was already right.
export function ensureSize(file, size) {
  const [w, h] = size.split("x").map(Number);
  const id = spawnSync("magick", ["identify", "-format", "%wx%h", file], { encoding: "utf8" });
  if (id.status !== 0) throw new Error(`magick identify failed: ${(id.stderr || "").slice(0, 200)}`);
  const have = id.stdout.trim();
  if (have === `${w}x${h}`) return null;
  const tmp = file.replace(/(\.\w+)$/, ".norm$1");
  const r = spawnSync("magick", [file, "-resize", `${w}x${h}^`, "-gravity", "center", "-background", "none", "-extent", `${w}x${h}`, tmp], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`magick resize failed: ${(r.stderr || "").slice(0, 200)}`);
  fs.renameSync(tmp, file);
  return have;
}

export async function run(argv, ctx = {}) {
  const env = ctx.env ?? process.env;
  const log = ctx.log ?? ((m) => console.log(m));
  const errLog = ctx.errLog ?? ((m) => console.error(m));
  const fetchImpl = ctx.fetchImpl ?? fetch;

  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    errLog(e.message);
    return { code: 2 };
  }

  if (!/^\d{2,5}x\d{2,5}$/.test(opts.size)) {
    errLog("--size must look like 1376x768");
    return { code: 2 };
  }

  if (opts.help) {
    log(
      "Usage: node scripts/render-plate.mjs [--probe | --tale <slug> --scene <scene> --kind plate|cutout --prompt <text>]\n" +
      `Default model: ${DEFAULT_MODEL} via GEMINI_API_KEY (est. $${DEFAULT_USD_PER_IMAGE}/image 1K 16:9).`,
    );
    return { code: 0 };
  }

  if (opts.probe) {
    const key = env.GEMINI_API_KEY;
    if (!key) {
      errLog("GEMINI_API_KEY is missing from the environment");
      return { code: 2 };
    }
    const r = await fetchImpl(`${API_BASE}/models/${opts.model}`, { headers: { "x-goog-api-key": key } });
    log(`PROBE ${opts.model} HTTP ${r.status}`);
    if (r.status === 402 || r.status === 429) return { code: 3, status: r.status };
    return { code: r.ok ? 0 : 1, status: r.status };
  }

  if (!opts.tale || !SLUG.test(opts.tale)) {
    errLog("--tale <slug> (lowercase letters, digits, hyphens) is required");
    return { code: 2 };
  }
  if (!opts.scene || !SLUG.test(opts.scene)) {
    errLog("--scene <id> (lowercase letters, digits, hyphens) is required");
    return { code: 2 };
  }
  if (opts.kind !== "plate" && opts.kind !== "cutout") {
    errLog("--kind must be plate or cutout");
    return { code: 2 };
  }
  if (!opts.prompt || !opts.prompt.trim()) {
    errLog("--prompt <text> is required");
    return { code: 2 };
  }
  if (opts.provider !== "gemini" && opts.provider !== "fake") {
    errLog("--provider must be gemini or fake");
    return { code: 2 };
  }

  const root = path.resolve(opts.root ?? ".");
  const scratchDir = path.join(root, "build/art-scratch", opts.tale, opts.scene);
  const defaultOut = path.join(scratchDir, opts.kind === "cutout" ? `${opts.scene}-creature.png` : `${opts.scene}-plate.png`);
  const outPath = opts.out ? path.resolve(root, opts.out) : defaultOut;
  const cacheFile = path.join(root, "build/art-scratch", opts.tale, "render-cache.json");

  let cache = { totalUsd: 0, entries: {} };
  if (fs.existsSync(cacheFile)) {
    try { cache = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch { /* reset malformed cache */ }
  }

  const fullPrompt = buildPrompt(opts);
  const key = cacheKey({ provider: opts.provider, model: opts.model, kind: opts.kind, prompt: fullPrompt, negative: opts.negative, aspect: opts.aspect, size: opts.size });
  const estUsd = opts.provider === "fake" ? 0 : DEFAULT_USD_PER_IMAGE;
  let usedUsd = estUsd;

  if (opts.dryRun) {
    log(`PLAN: 1 ${opts.kind} (${opts.provider}/${opts.model}, est $${estUsd.toFixed(4)}) -> ${path.relative(root, outPath)} [${key.slice(0, 12)}]`);
    return { code: 0, status: "dry-run", key, outPath, estUsd };
  }

  const hit = cache.entries?.[key];
  if (hit && hit.outPath && fs.existsSync(hit.outPath)) {
    if (hit.outPath !== outPath) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.copyFileSync(hit.outPath, outPath);
    }
    log(`CACHED ${opts.scene}/${opts.kind} -> ${path.relative(root, outPath)} [${key.slice(0, 12)}]`);
    return { code: 0, status: "cached", key, outPath };
  }

  if (opts.provider === "gemini") {
    const projected = Number(cache.totalUsd || 0) + estUsd;
    if (projected > opts.maxUsd) {
      errLog(`STOP: projected spend $${projected.toFixed(4)} exceeds --max-usd $${opts.maxUsd.toFixed(2)} for tale ${opts.tale}`);
      return { code: 1 };
    }
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      errLog("GEMINI_API_KEY is missing from the environment");
      return { code: 2 };
    }

    const r = await fetchImpl(`${API_BASE}/models/${opts.model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: { responseModalities: ["IMAGE"] },
      }),
    });

    if (r.status === 402 || r.status === 429) {
      const retry = r.headers.get("Retry-After");
      const err = new RenderError(r.status, await r.text(), apiKey);
      errLog(`BLOCKED: ${err.message}${retry ? ` (Retry-After: ${retry}s)` : ""}`);
      return { code: 3, status: r.status };
    }
    if (!r.ok) {
      const err = new RenderError(r.status, await r.text(), apiKey);
      errLog(err.message);
      return { code: 1, status: r.status };
    }

    const data = await r.json();
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const imgPart = parts.find((p) => p?.inlineData?.data);
    if (!imgPart) {
      const cand = data?.candidates?.[0];
      const why = [cand?.finishReason && `finishReason=${cand.finishReason}`, data?.promptFeedback?.blockReason && `blockReason=${data.promptFeedback.blockReason}`].filter(Boolean).join(", ");
      errLog(`No image inlineData returned by ${opts.model}${why ? ` (${why})` : ""}`);
      return { code: 1 };
    }

    // Real cost from the token usage when the API reports it ($1.50 per 1M input, $30 per 1M image output, $7.50 per 1M thinking), else the fixed estimate (gap 4).
    const u = data?.usageMetadata;
    if (u && Number.isFinite(u.candidatesTokenCount)) {
      usedUsd = ((u.promptTokenCount || 0) * 1.5 + u.candidatesTokenCount * 30 + (u.thoughtsTokenCount || 0) * 7.5) / 1e6;
    }

    const mime = imgPart.inlineData.mimeType || "image/png";
    const rawBuf = Buffer.from(imgPart.inlineData.data, "base64");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.mkdirSync(scratchDir, { recursive: true });

    if (opts.kind === "cutout" && !opts.noMatte) {
      const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : "png";
      const rawTmp = path.join(scratchDir, `${opts.scene}-creature-raw.${ext}`);
      fs.writeFileSync(rawTmp, rawBuf);
      extractMatteWithMagick(rawTmp, outPath);
    } else if (mime.includes("jpeg") || mime.includes("jpg")) {
      const rawTmp = path.join(scratchDir, `${opts.scene}-${opts.kind}-raw.jpg`);
      fs.writeFileSync(rawTmp, rawBuf);
      const conv = spawnSync("magick", [rawTmp, outPath], { encoding: "utf8" });
      if (conv.status === 0 && fs.existsSync(outPath)) {
        // converted cleanly to outPath PNG
      } else {
        fs.writeFileSync(outPath, rawBuf);
      }
    } else {
      fs.writeFileSync(outPath, rawBuf);
    }
    const was = ensureSize(outPath, opts.size);
    if (was) log(`NORMALISED ${was} -> ${opts.size} (${opts.scene}/${opts.kind})`);
  } else {
    // fake deterministic PNG
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, makeSolidPng(8, 8, opts.kind === "cutout"));
  }

  const outBytes = fs.readFileSync(outPath);
  const fileSha = sha256(outBytes);
  cache.totalUsd = Number((Number(cache.totalUsd || 0) + usedUsd).toFixed(4));
  cache.entries[key] = {
    tale: opts.tale,
    scene: opts.scene,
    kind: opts.kind,
    provider: opts.provider,
    model: opts.model,
    outPath,
    sha256: fileSha,
    bytes: outBytes.length,
    usd: Number(usedUsd.toFixed(4)),
    size: opts.size,
    createdAt: new Date().toISOString(),
  };
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2));
  log(`RENDERED ${opts.scene}/${opts.kind} (${opts.provider}/${opts.model}) -> ${path.relative(root, outPath)} (${outBytes.length} B, sha256:${fileSha.slice(0, 12)})`);
  return { code: 0, status: "generated", key, outPath, sha256: fileSha };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2)).then((r) => process.exit(r.code ?? 0)).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
