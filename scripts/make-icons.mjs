// Generates the PWA icons: a non-figurative lamp flame on the soot colour. No stock art, no image tool, no network.
// Run: node scripts/make-icons.mjs   (writes public/icons/*.png). Deterministic: the same bytes every run (LIB 3.1).
// Provenance: docs/icons-provenance.md.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const SOOT = [0x09, 0x07, 0x0a];
const FLAME = [0xd9, 0x8a, 0x2b];
const CORE = [0xf6, 0xd5, 0x8a];

/** Icons: file name -> { size, scale } where scale is the flame unit as a fraction of the side (maskable keeps the flame in the safe zone). */
export const ICONS = {
  "icon-192.png": { size: 192, scale: 0.8 },
  "icon-512.png": { size: 512, scale: 0.8 },
  "icon-maskable-192.png": { size: 192, scale: 0.6 },
  "icon-maskable-512.png": { size: 512, scale: 0.6 },
};

// A teardrop in unit coordinates, tip at v = -0.48, round body centred at v = 0.12 with radius 0.27.
const TIP = -0.48, CY = 0.12, R = 0.27;
function inFlame(u, v, k) {
  const r = R * k, cy = CY * k, tip = TIP * k;
  if (v < tip) return false;
  if (v >= cy) return u * u + (v - cy) * (v - cy) <= r * r;
  const t = (v - tip) / (cy - tip);
  return Math.abs(u) <= r * Math.pow(t, 1.6);
}

/** Pixel colour at unit coordinates (u, v), or the soot colour outside the flame. */
function shade(u, v) {
  if (inFlame(u, v - 0.1, 0.5)) return CORE; // the pale core, lower in the body
  if (inFlame(u, v, 1)) return FLAME;
  return SOOT;
}

function crc32(buf) { return zlib.crc32(buf) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

/** Render one icon to PNG bytes (RGB, 8 bit), with 3x3 supersampling for smooth edges. */
export function renderIcon(size, scale) {
  const unit = size * scale;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const N = 3;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < N; sy++) for (let sx = 0; sx < N; sx++) {
        const u = (x + (sx + 0.5) / N - size / 2) / unit;
        const v = (y + (sy + 0.5) / N - size / 2) / unit;
        const c = shade(u, v);
        r += c[0]; g += c[1]; b += c[2];
      }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = Math.round(r / (N * N)); raw[o + 1] = Math.round(g / (N * N)); raw[o + 2] = Math.round(b / (N * N));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8 bit, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** The bytes for a named icon file, or null for an unknown name. */
export function renderNamed(file) {
  const spec = ICONS[file];
  return spec ? renderIcon(spec.size, spec.scale) : null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/icons");
  fs.mkdirSync(dir, { recursive: true });
  for (const file of Object.keys(ICONS)) {
    const bytes = renderNamed(file);
    fs.writeFileSync(path.join(dir, file), bytes);
    console.log(`wrote public/icons/${file} (${bytes.length} bytes)`);
  }
}
