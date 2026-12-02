// Pure helpers for scripts/check-provenance.mjs. No network, no file access.

export function normalize(s) {
  return String(s)
    .toLowerCase()
    .replace(/-\s*\n\s*/g, " ")
    .replace(/[\u2018\u2019\u201c\u201d'"`]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// 1 - edit distance / longer length. Inputs are compared as given (normalize first).
export function similarity(a, b) {
  const len = Math.max(a.length, b.length);
  if (!len || !a.length || !b.length) return 0;
  return 1 - levenshtein(a, b) / len;
}

// Slide a window of the needle's word count (and one word either side) over the page.
export function bestWindow(pageText, needle) {
  const n = normalize(needle);
  const words = normalize(pageText).split(" ").filter(Boolean);
  const nWords = n.split(" ").filter(Boolean).length;
  let best = { score: 0, start: -1, text: "" };
  if (!nWords || !words.length) return best;
  for (const w of [nWords, nWords + 1, Math.max(1, nWords - 1)]) {
    for (let i = 0; i + w <= words.length || (i === 0 && words.length < w); i++) {
      const text = words.slice(i, i + w).join(" ");
      const score = similarity(text, n);
      if (score > best.score) best = { score, start: i, text };
      if (words.length < w) break;
    }
  }
  return best;
}

const ROMAN = /^[ivxlcdm]+$/i;

// scandata XML -> [{ leaf, printed, inferred }]. A leaf with no pageNumber takes the previous
// numbered leaf plus the distance, when that number is Arabic; otherwise null.
export function parseScandata(xml) {
  const out = [];
  const re = /<page\s+leafNum="(\d+)"[^>]*>([\s\S]*?)<\/page>/g;
  let m;
  while ((m = re.exec(xml))) {
    const pn = /<pageNumber>\s*([^<]*?)\s*<\/pageNumber>/.exec(m[2]);
    out.push({ leaf: Number(m[1]), printed: pn && pn[1] ? pn[1] : null, inferred: false });
  }
  let anchor = null;
  for (let i = 0; i < out.length; i++) {
    const p = out[i].printed;
    if (p !== null) {
      anchor = /^\d+$/.test(p) ? { i, n: Number(p) } : null;
    } else if (anchor) {
      out[i].printed = String(anchor.n + (i - anchor.i));
      out[i].inferred = true;
    }
  }
  return out;
}

export function printedToLeaf(index, printed) {
  const want = String(printed).trim().toLowerCase();
  const direct = index.find((e) => e.printed !== null && !e.inferred && e.printed.toLowerCase() === want);
  if (direct) return direct.leaf;
  const any = index.find((e) => e.printed !== null && e.printed.toLowerCase() === want);
  return any ? any.leaf : null;
}

export function parsePageSpec(spec) {
  const out = [];
  for (const part of String(spec || "").split(",")) {
    const t = part.trim();
    if (!t) continue;
    const r = /^(\d+)\s*[-\u2013\u2014]\s*(\d+)$/.exec(t);
    if (r) {
      for (let n = Number(r[1]); n <= Number(r[2]); n++) out.push(String(n));
    } else if (/^\d+$/.test(t) || ROMAN.test(t)) out.push(t);
  }
  return out;
}

// DjVuXML -> one string per OBJECT (leaf), in order.
export function parseDjvuPages(xml) {
  const pages = [];
  const re = /<OBJECT\b[\s\S]*?<\/OBJECT>/g;
  let m;
  while ((m = re.exec(xml))) {
    const words = [];
    const wre = /<WORD\b[^>]*>([^<]*)<\/WORD>/g;
    let w;
    while ((w = wre.exec(m[0]))) words.push(decodeEntities(w[1]).trim());
    pages.push(words.filter(Boolean).join(" "));
  }
  return pages;
}

function decodeEntities(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function section(md, headingRe) {
  const lines = md.split("\n");
  const start = lines.findIndex((l) => headingRe.test(l));
  if (start < 0) return null;
  const body = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i])) break;
    body.push(lines[i]);
  }
  return body.join("\n").trim();
}

function firstWords(text, n) {
  return text.replace(/\s+/g, " ").trim().split(" ").slice(0, n).join(" ");
}

// Leaves startLeaf .. startLeaf+span, clamped to the book. The uncited end-of-tale search runs here.
// shortcut: Rattray tales run up to 22 leaves (blank verso leaves), so callers pass 30; widen if a longer one turns up.
export function leafWindow(startLeaf, leafCount, span) {
  const out = new Set();
  for (let l = startLeaf; l <= startLeaf + span && l < leafCount; l++) out.add(l);
  return out;
}

// A candidate .md -> what to look for on the scanned page.
// printedTitle: the English section's first paragraph when it is a short heading (Tremearne prints one).
// startProbe (a tale's mainTellingStartsWith, SI-53): drop stray OCR text before it, e.g. a Hausa line above the English.
export function extractNeedles(md, words = 18, startProbe = null) {
  let en = section(md, /^## English/);
  if (en && startProbe) {
    const at = en.toLowerCase().indexOf(String(startProbe).toLowerCase());
    if (at < 0) throw new Error(`mainTellingStartsWith "${startProbe}" not found in the English text`);
    en = en.slice(at);
  }
  const ha = section(md, /^## Hausa/);
  let printedTitle = null;
  let english = null;
  if (en) {
    const paras = en.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
    if (paras.length && paras[0].split(" ").length <= 10) {
      printedTitle = paras[0];
      english = firstWords(paras.slice(1).join(" "), words);
    } else {
      english = firstWords(paras.join(" "), words);
    }
  }
  return { printedTitle, english, hausa: ha ? firstWords(ha, words) : null };
}

// cited: array of printed page strings ([] when the corpus gives none).
// foundPrinted: printed page where the needle scored best. expectFirst: page the text should begin on.
export function scoreCitation({ cited, foundPrinted, score, expectFirst = null, threshold = 0.8 }) {
  if (!cited.length && score < threshold) return { status: "LOW", note: `no page cited; text not found well (best ${score.toFixed(2)} on printed p. ${foundPrinted}); needs a human look` };
  if (!cited.length) return { status: "UNCITED", note: `no page cited; best match on printed p. ${foundPrinted}` };
  if (score < threshold) return { status: "FAIL", note: `best match ${score.toFixed(2)} below ${threshold}` };
  if (!cited.includes(String(foundPrinted))) {
    return { status: "FAIL", note: `text found on p. ${foundPrinted}, not in cited ${cited.join(",")}` };
  }
  if (expectFirst && String(foundPrinted) !== String(expectFirst)) {
    return { status: "WARN", note: `found on p. ${foundPrinted}, cited range starts p. ${expectFirst}` };
  }
  return { status: "PASS", note: `found on cited p. ${foundPrinted}` };
}

export function lastWords(text, n) {
  return text.replace(/\s+/g, " ").trim().split(" ").slice(-n).join(" ");
}

// Closing words (default 14) of the MAIN telling. When `probe` (a tale's mainTellingEndsWith) is
// given, everything after its last-but-first occurrence is dropped first: the compiler strips
// variants into editorialNotes (R1.2), so the checker must not compare against them (SI-51, D20).
// A probe that is not in the text throws, so a stale probe cannot silently fall back to the whole text.
export function mainTellingEnd(text, probe, n = 14) {
  let body = String(text);
  if (probe) {
    const at = normalize(body).indexOf(normalize(probe));
    if (at < 0) throw new Error(`mainTellingEndsWith "${probe}" not found in the English text`);
    // cut the original text after the probe's characters, matching case-insensitively on the raw text
    const raw = body.replace(/\s+/g, " ");
    const i = raw.toLowerCase().indexOf(String(probe).replace(/\s+/g, " ").toLowerCase());
    if (i < 0) throw new Error(`mainTellingEndsWith "${probe}" not found verbatim in the English text (check spacing)`);
    body = raw.slice(0, i + String(probe).replace(/\s+/g, " ").length);
  }
  return lastWords(body, n);
}

// A bare 1-3 digit number among the first or last three words of a page's OCR is taken as its folio.
export function detectPrintedNumber(pageText) {
  const w = String(pageText).trim().split(/\s+/).filter(Boolean);
  if (!w.length) return null;
  const edge = [...w.slice(0, 3), ...w.slice(-3)];
  const hit = edge.find((t) => /^\d{1,3}$/.test(t) && Number(t) > 0);
  return hit ? String(Number(hit)) : null;
}

// For scans without scandata: printed = leaf - offset, where offset is the most common
// (leaf - detected folio) among nearby leaves. Same shape as parseScandata's result.
export function inferIndexFromOcr(texts, radius = 8) {
  const detected = texts.map(detectPrintedNumber);
  const offsets = detected.map((d, i) => (d === null ? null : i - Number(d)));
  return texts.map((_, i) => {
    const counts = new Map();
    for (let j = Math.max(0, i - radius); j <= Math.min(texts.length - 1, i + radius); j++) {
      if (offsets[j] !== null) counts.set(offsets[j], (counts.get(offsets[j]) || 0) + 1);
    }
    let off = null;
    let top = 0;
    for (const [o, c] of counts) if (c > top) { top = c; off = o; }
    if (off === null || i - off < 1 || top < 2) return { leaf: i, printed: null, inferred: false };
    const printed = String(i - off);
    return { leaf: i, printed, inferred: detected[i] !== printed };
  });
}
