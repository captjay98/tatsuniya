#!/usr/bin/env node
// Provenance checker: does each candidate tale's cited source page exist in the public scan,
// and do the title and first sentence appear there (fuzzy)?
//
//   node scripts/check-provenance.mjs --tale auta-dodo --tale he-goat [--out docs/evidence/provenance]
//   node scripts/check-provenance.mjs --all
//   node scripts/check-provenance.mjs --tale auta-dodo --offline    (cache only; BLOCKED if missing)
//
// Network: archive.org public files over plain HTTP, no keys, one request at a time, 2 s apart,
// backoff on 429/5xx. Cache: .cache/provenance/ (gitignored). Reads corpus; never writes it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  bestWindow,
  extractNeedles,
  normalize,
  parseDjvuPages,
  parsePageSpec,
  parseScandata,
  inferIndexFromOcr,
  lastWords,
  leafWindow,
  mainTellingEnd,
  printedToLeaf,
  scoreCitation,
} from "./lib/provenance.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = path.join(root, ".cache/provenance");
const UA = "tatsuniya-provenance-checker/0.1 (Kiroween 2026 project; contact via repo owner)";
const DELAY_MS = 2000;
const THRESHOLD = 0.8;

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => {
  const out = [];
  args.forEach((a, i) => a === n && args[i + 1] && out.push(args[i + 1]));
  return out;
};
const offline = flag("--offline");
const outDir = path.resolve(root, val("--out")[0] || "docs/evidence/provenance");

let lastFetch = 0;
async function fetchCached(id, suffix) {
  const file = path.join(cacheDir, `${id}${suffix}`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0 && !flag("--refresh")) return fs.readFileSync(file, "utf8");
  if (offline) throw new Error(`BLOCKED: ${id}${suffix} not cached and --offline given`);
  fs.mkdirSync(cacheDir, { recursive: true });
  const url = `https://archive.org/download/${id}/${id}${suffix}`;
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    const wait = lastFetch + DELAY_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastFetch = Date.now();
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(180000) });
      if (res.ok) {
        const text = await res.text();
        fs.writeFileSync(file, text);
        return text;
      }
      lastErr = new Error(`HTTP ${res.status} for ${url}`);
      if (res.status !== 429 && res.status < 500) break;
      const ra = Number(res.headers.get("retry-after")) || 0;
      await new Promise((r) => setTimeout(r, Math.max(ra * 1000, 5000 * 2 ** attempt)));
    } catch (e) {
      lastErr = new Error(`BLOCKED: network error for ${url}: ${e.cause?.code || e.message}`);
      await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
    }
  }
  throw lastErr;
}

const books = new Map();
async function loadBook(id) {
  if (books.has(id)) return books.get(id);
  const djvu = await fetchCached(id, "_djvu.xml");
  const texts = parseDjvuPages(djvu);
  let index;
  let pageNumbers = "scandata";
  try {
    index = parseScandata(await fetchCached(id, "_scandata.xml"));
    if (index.length !== texts.length) throw new Error("leaf count differs");
  } catch (e) {
    if (String(e.message).startsWith("BLOCKED")) throw e;
    index = inferIndexFromOcr(texts);
    pageNumbers = `OCR folios (${e.message})`;
  }
  const pages = texts.map((text, leaf) => ({
    leaf,
    printed: index[leaf]?.printed ?? null,
    inferred: index[leaf]?.inferred ?? false,
    text,
    words: new Set(normalize(text).split(" ")),
  }));
  const book = { id, pages, index, pageNumbers };
  books.set(id, book);
  return book;
}

// Cheap prefilter (share of the needle's words on the page), then window similarity on the top few.
function locate(book, needle, restrictLeaves = null) {
  const nWords = normalize(needle).split(" ").filter((w) => w.length > 2);
  if (!nWords.length) return null;
  const pool = book.pages.filter((p) => !restrictLeaves || restrictLeaves.has(p.leaf));
  const ranked = pool
    .map((p) => ({ p, c: nWords.filter((w) => p.words.has(w)).length / nWords.length }))
    .sort((a, b) => b.c - a.c)
    .slice(0, 6);
  let best = null;
  for (const { p } of ranked) {
    const r = bestWindow(p.text, needle);
    if (!best || r.score > best.score) best = { ...r, page: p };
  }
  return best;
}

function archiveId(url) {
  const m = /archive\.org\/details\/([^\s/)]+)/.exec(url || "");
  return m ? m[1] : null;
}

function parseHeader(md) {
  const get = (k) => (new RegExp(`^- ${k}: (.*)$`, "m").exec(md) || [])[1] || "";
  const scan = get("Scan");
  const hausaScan = get("Hausa scan");
  return { source: get("Source"), scanId: archiveId(scan), hausaId: archiveId(hausaScan), h1: (/^# (.*)$/m.exec(md) || [])[1] };
}

const citations = JSON.parse(fs.readFileSync(path.join(root, "scripts/provenance-citations.json"), "utf8"));

async function checkTale(id) {
  const md = fs.readFileSync(path.join(root, "corpus/candidates", `${id}.md`), "utf8");
  const head = parseHeader(md);
  const cite = citations[id] || {};
  // mainTellingStartsWith: text the English really starts with; stray OCR above it is dropped (SI-53).
  const needles = extractNeedles(md, 18, cite.english?.mainTellingStartsWith || null);
  const enBody = (md.split(/^## English\s*$/m)[1] || "").split(/^## /m)[0];
  // mainTellingEndsWith: text the main telling ends with; the variant after it is excluded (SI-51, D20).
  const probe = cite.english?.mainTellingEndsWith || null;
  needles.englishEnd = enBody.trim() ? mainTellingEnd(enBody, probe, 14) : null;
  const rows = [];

  async function checkText({ label, archive, needle, citedSpec }) {
    const book = await loadBook(archive);
    const cited = parsePageSpec(citedSpec);
    for (const p of cited) {
      const leaf = printedToLeaf(book.index, p);
      rows.push({
        check: `${label}: cited p. ${p} exists in ${archive}`,
        status: leaf === null ? "FAIL" : "PASS",
        note: leaf === null ? "no leaf carries that printed number" : `leaf ${leaf}${book.index[leaf].inferred ? " (number inferred from neighbours)" : ""}`,
      });
    }
    const restrict = cited.length ? new Set(cited.map((p) => printedToLeaf(book.index, p)).filter((l) => l !== null)) : null;
    const found = locate(book, needle, restrict);
    if (!found) return rows.push({ check: `${label}: text located`, status: "FAIL", note: "empty needle" });
    const verdict = scoreCitation({ cited, foundPrinted: found.page.printed, score: found.score, expectFirst: cited[0] || null, threshold: THRESHOLD });
    rows.push({
      check: `${label}: "${needle.slice(0, 48)}..." on ${archive}`,
      status: verdict.status,
      note: `${verdict.note}; score ${found.score.toFixed(2)}; leaf ${found.page.leaf}${found.page.inferred ? " (page number inferred)" : ""}; page numbers from ${book.pageNumbers}`,
    });
    const storyNo = /,\s*no\.\s*(\d+)\s*$/.exec(head.source);
    if (storyNo && label === "EN first sentence") {
      const hit = new RegExp(`\\bno ${storyNo[1]}\\b`).test(normalize(found.page.text));
      rows.push({
        check: `EN story heading "No. ${storyNo[1]}" on the same page`,
        status: hit ? "PASS" : "WARN",
        note: hit ? `printed p. ${found.page.printed} carries the heading` : `heading not read on p. ${found.page.printed} (OCR may have missed it)`,
      });
    }
    return found;
  }

  if (needles.printedTitle) {
    await checkText({ label: "EN title", archive: head.scanId, needle: needles.printedTitle, citedSpec: cite.english?.title ?? cite.english?.pages?.split(/[-\u2013]/)[0] ?? "" });
  }
  const firstFound = await checkText({ label: "EN first sentence", archive: head.scanId, needle: needles.english, citedSpec: cite.english?.firstSentence ?? cite.english?.pages ?? "" });
  if (needles.englishEnd) {
    // Cited: searched across the whole book, so a tale that runs past its cited range shows up.
    // Uncited: only the 30 leaves after the first sentence (Rattray's endings are formulaic and repeat; his tales
    // run up to 22 leaves because of blank verso leaves, so the old 8 reported long tales LOW).
    const book = await loadBook(head.scanId);
    const cited = parsePageSpec(cite.english?.pages ?? "");
    const startLeaf = firstFound ? firstFound.page.leaf : null;
    const window = !cited.length && startLeaf !== null ? leafWindow(startLeaf, book.pages.length, 30) : null;
    const found = locate(book, needles.englishEnd, window);
    const verdict = scoreCitation({ cited, foundPrinted: found.page.printed, score: found.score, threshold: THRESHOLD });
    rows.push({
      check: `EN ${probe ? "main-telling" : "last"} sentence: "...${needles.englishEnd.slice(-40)}" on ${head.scanId}`,
      status: verdict.status,
      note: `${verdict.note}; score ${found.score.toFixed(2)}; leaf ${found.page.leaf}${window ? "; searched 30 leaves after the start" : ""}`,
    });
  }
  if (head.hausaId && needles.hausa) {
    await checkText({ label: "HA first sentence", archive: head.hausaId, needle: needles.hausa, citedSpec: cite.hausa?.pages ?? "" });
  }
  return { id, source: head.source, rows };
}

function render(results, blocked) {
  const lines = [`# Provenance check, ${new Date().toISOString()}`, `threshold ${THRESHOLD}; cache ${path.relative(root, cacheDir)}`, ""];
  for (const r of results) {
    lines.push(`## ${r.id}`, `source: ${r.source}`);
    if (r.error) lines.push(`${r.error.startsWith("BLOCKED") ? "BLOCKED" : "ERROR"}: ${r.error}`);
    for (const row of r.rows || []) lines.push(`  ${row.status.padEnd(7)} ${row.check} :: ${row.note}`);
    lines.push("");
  }
  const all = results.flatMap((r) => r.rows || []);
  const count = (s) => all.filter((x) => x.status === s).length;
  lines.push(`TOTAL PASS ${count("PASS")}  WARN ${count("WARN")}  FAIL ${count("FAIL")}  UNCITED ${count("UNCITED")}  LOW ${count("LOW")}  BLOCKED ${blocked}`);
  return lines.join("\n");
}

async function main() {
  let ids = val("--tale");
  if (flag("--all")) ids = fs.readdirSync(path.join(root, "corpus/candidates")).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
  if (!ids.length) {
    console.error("usage: node scripts/check-provenance.mjs --tale <id> [--tale <id>] | --all [--offline] [--refresh] [--out dir]");
    process.exit(2);
  }
  const results = [];
  let blocked = 0;
  for (const id of ids) {
    try {
      results.push(await checkTale(id));
    } catch (e) {
      if (String(e.message).startsWith("BLOCKED")) blocked++;
      results.push({ id, source: "", rows: [], error: e.message });
    }
  }
  const text = render(results, blocked);
  console.log(text);
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = ids.length === 1 ? ids[0] : flag("--all") ? "all" : ids.join("+");
  fs.writeFileSync(path.join(outDir, `${stamp}.txt`), text + "\n");
  fs.writeFileSync(path.join(outDir, `${stamp}.json`), JSON.stringify(results, null, 2) + "\n");
  const bad = results.some((r) => r.error || (r.rows || []).some((x) => x.status === "FAIL"));
  process.exit(blocked ? 3 : bad ? 1 : 0);
}

main();
