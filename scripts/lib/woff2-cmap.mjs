// Minimal WOFF2 cmap reader (READ 2.3, READ-P3): which code points a woff2 file maps to a glyph.
// WOFF2 (W3C REC): a table directory, then one Brotli stream holding every table back to back. cmap is never
// transformed, so its bytes sit at the sum of the earlier tables' stored lengths. Supports cmap formats 4 and 12.
import zlib from "node:zlib";

const KNOWN = ["cmap", "head", "hhea", "hmtx", "maxp", "name", "OS/2", "post", "cvt ", "fpgm", "glyf", "loca", "prep", "CFF ", "VORG", "EBDT", "EBLC", "gasp", "hdmx", "kern", "LTSH", "PCLT", "VDMX", "vhea", "vmtx", "BASE", "GDEF", "GPOS", "GSUB", "EBSC", "JSTF", "MATH", "CBDT", "CBLC", "COLR", "CPAL", "SVG ", "sbix", "acnt", "avar", "bdat", "bloc", "bsln", "cvar", "fdsc", "feat", "fmtx", "fvar", "gvar", "hsty", "just", "lcar", "mort", "morx", "opbd", "prop", "trak", "Zapf", "Silf", "Glat", "Gloc", "Feat", "Sill"];

function base128(buf, pos) {
  let v = 0;
  for (let i = 0; i < 5; i++) {
    const b = buf[pos.i++];
    if (i === 0 && b === 0x80) throw new Error("woff2: leading zero in UIntBase128");
    v = v * 128 + (b & 0x7f);
    if (!(b & 0x80)) return v;
  }
  throw new Error("woff2: UIntBase128 too long");
}

function tables(buf) {
  if (buf.subarray(0, 4).toString("latin1") !== "wOF2") throw new Error("not a woff2 file");
  if (buf.subarray(4, 8).toString("latin1") === "ttcf") throw new Error("woff2: collections are not supported");
  const numTables = buf.readUInt16BE(12);
  const pos = { i: 48 };
  const list = [];
  for (let t = 0; t < numTables; t++) {
    const flags = buf[pos.i++];
    let tag = KNOWN[flags & 0x3f];
    if ((flags & 0x3f) === 63) {
      tag = buf.subarray(pos.i, pos.i + 4).toString("latin1");
      pos.i += 4;
    }
    const version = (flags >> 6) & 3;
    const origLength = base128(buf, pos);
    const transformed = tag === "glyf" || tag === "loca" ? version === 0 : version !== 0;
    const stored = transformed ? base128(buf, pos) : origLength;
    list.push({ tag, stored });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(pos.i));
  let off = 0;
  const out = new Map();
  for (const t of list) {
    out.set(t.tag, data.subarray(off, off + t.stored));
    off += t.stored;
  }
  return out;
}

function format4(d, o) {
  const segX2 = d.readUInt16BE(o + 6);
  const ends = o + 14;
  const starts = ends + segX2 + 2;
  const deltas = starts + segX2;
  const ranges = deltas + segX2;
  return (cp) => {
    if (cp > 0xffff) return false;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = d.readUInt16BE(ends + 2 * s);
      if (cp > end) continue;
      const start = d.readUInt16BE(starts + 2 * s);
      if (cp < start) return false;
      const delta = d.readInt16BE(deltas + 2 * s);
      const ro = d.readUInt16BE(ranges + 2 * s);
      if (ro === 0) return ((cp + delta) & 0xffff) !== 0;
      const g = d.readUInt16BE(ranges + 2 * s + ro + 2 * (cp - start));
      return g !== 0 && ((g + delta) & 0xffff) !== 0;
    }
    return false;
  };
}

function format12(d, o) {
  const n = d.readUInt32BE(o + 12);
  return (cp) => {
    for (let g = 0; g < n; g++) {
      const p = o + 16 + 12 * g;
      if (cp >= d.readUInt32BE(p) && cp <= d.readUInt32BE(p + 4)) return d.readUInt32BE(p + 8) + (cp - d.readUInt32BE(p)) !== 0;
    }
    return false;
  };
}

/** @returns {(codePoint: number) => boolean} true when the font maps the code point to a real glyph */
export function woff2Codepoints(buf) {
  const cmap = tables(buf).get("cmap");
  if (!cmap) throw new Error("woff2: no cmap table");
  const n = cmap.readUInt16BE(2);
  let best = null;
  for (let i = 0; i < n; i++) {
    const r = 4 + 8 * i;
    const platform = cmap.readUInt16BE(r);
    const enc = cmap.readUInt16BE(r + 2);
    const off = cmap.readUInt32BE(r + 4);
    const fmt = cmap.readUInt16BE(off);
    const unicode = platform === 0 || (platform === 3 && (enc === 1 || enc === 10));
    if (!unicode) continue;
    if (fmt === 12) best = format12(cmap, off);
    else if (fmt === 4 && !best) best = format4(cmap, off);
  }
  if (!best) throw new Error("woff2: no Unicode cmap subtable (format 4 or 12)");
  return best;
}
