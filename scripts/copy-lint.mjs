// MKT 1.1 (MKT-P1; MKT-R1.1 to R1.4). Lint the public copy.
// Usage: node scripts/copy-lint.mjs [dir]      (default: src/content/marketing, all .ts and .tsx files below it, and the copy in config/trailer.json)
// Exit: 0 clean, 1 a finding, 2 usage or read error.
// Rules: banned-phrase (hype, "!", superlatives) | ai-plot-claim | unsourced-number | label-outside-list.
// Numbers: a count must be a {key} placeholder naming one of SOURCE_KEYS; only the YEARS are allowed as bare numbers.
// Limits (said plainly): number words such as "two" are not checked, only digits and the phrases in BANNED;
// the label rule checks the families it knows (AI-assisted, synthetic voice, human narration, reviewed claims);
// JSX text between tags in .tsx is not read, only string literals and attribute strings.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { LABELS as LIST } from "../src/content/marketing/labels.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LABELS = [...LIST];
const LABELS_LC = LABELS.map((l) => l.toLowerCase());

const BANNED = [
  /\brevolutionary\b/i, /\bAI[- ]powered\b/i, /\bimmersive\b/i, /\breimagined?\b/i, /\bworld[- ]class\b/i,
  /\bcutting[- ]edge\b/i, /\bgame[- ]chang(?:ing|er)\b/i, /!/, /\bten tales\b/i, /\b(?:hundreds|thousands|millions) of\b/i,
];

const NEGATION = /\b(?:no|not|never|nor|without|neither|nothing|cannot)\b|n't/i;
const CONDITIONAL = /\b(?:until|before|unless|once|yet|if|when)\b/i;
const VERBS = "wrote|written|improv\\w*|expand\\w*|modernis\\w*|moderniz\\w*|fix\\w*|rewr\\w*|enhanc\\w*|polish\\w*";
const AI_PLOT = [
  new RegExp(`\\bAI\\b[^.]{0,40}?\\b(?:${VERBS})`, "i"),
  new RegExp(`\\b(?:${VERBS})\\b[^.]{0,40}?\\b(?:by|with|using)\\s+(?:an?\\s+)?(?:AI|artificial)\\b`, "i"),
];

// Superlatives (MKT-R1.1): the site says what is there, not that it is the best.
const SUPERLATIVE = /\b(?:best|finest|greatest|ultimate|unrivall?ed|unmatched|unparalleled|perfect|flawless|most\s+(?:beautiful|powerful|complete|authentic|accurate|terrifying|haunting))\b/i;

// Named sources a {placeholder} may point at (MKT-R1.3). `expr` is a `${...}` the module computes from its own data.
export const SOURCE_KEYS = ["count.launchTales", "count.freeTales", "count.stretchTales", "expr"];
// Years the copy may name: the two print years of the sources and the year of the contest build.
export const YEARS = ["1913", "1914", "2026"];

// A negation excuses an AI-plot claim only when it governs it: in the same clause, at or before the end of the match.
function negated(sent, m) {
  const upto = sent.slice(0, m.index + m[0].length);
  const clause = upto.split(/[,;:\u2014]|\b(?:and|but)\b/i).pop() ?? "";
  return NEGATION.test(clause);
}

const sentences = (s) => s.split(/(?<=[.?!])\s+/);

export function lintString(raw) {
  const out = [];
  const add = (rule, match) => out.push({ rule, match });

  for (const re of BANNED) { const m = raw.match(re); if (m) add("banned-phrase", m[0]); }
  { const m = raw.replace(/\bbest with headphones\b/gi, " ").match(SUPERLATIVE); if (m) add("banned-phrase", m[0]); }

  for (const sent of sentences(raw)) {
    for (const re of AI_PLOT) {
      const m = sent.match(re);
      if (m && !negated(sent, m)) { add("ai-plot-claim", m[0]); break; }
    }
  }

  const bare = raw.replace(/\{([A-Za-z][\w.]*)\}/g, (all, key) => (SOURCE_KEYS.includes(key) ? " " : all));
  for (const m of bare.matchAll(/\{[^}]*\}/g)) add("unsourced-number", m[0]);
  for (const m of bare.replace(/\{[^}]*\}/g, " ").matchAll(/\d[\d,.]*\d|\d/g)) {
    if (YEARS.includes(m[0])) continue;
    add("unsourced-number", m[0]);
  }

  const label = (rule, m) => { if (!LABELS_LC.includes(m.toLowerCase())) add(rule, m); };
  for (const m of raw.matchAll(/\bAI[- ]assisted\s+\w+/gi)) label("label-outside-list", m[0].replace(/ /g, (x, i) => (i === 2 ? "-" : x)).replace(/^AI assisted/i, "AI-assisted"));
  for (const m of raw.matchAll(/\bAI[- ](?:generated|made|painted|created|drawn|illustrated)\b|\bAI art\b/gi)) add("label-outside-list", m[0]);
  for (const m of raw.matchAll(/\bsynthetic (?:voice|narration|speech)(?: \([^)]*\))?/gi)) label("label-outside-list", m[0]);
  for (const m of raw.matchAll(/\bnatural(?:-sounding)?\s+(?:voice|speech|narration)\b/gi)) add("label-outside-list", m[0]);
  for (const sent of sentences(raw)) {
    if (NEGATION.test(sent) || CONDITIONAL.test(sent)) continue;
    for (const m of sent.matchAll(/\b(?:native|human|fully)[- ](?:reviewed|proofread)\b|\b(?:proofread|reviewed|verified)\b/gi)) add("label-outside-list", m[0]);
  }
  return out;
}

// Pull the string literals out of a .ts module: line numbers kept, comments and import paths skipped,
// each `${...}` in a template replaced by the placeholder {expr}.
export function stringsOf(src, { tsx = false } = {}) {
  const out = [];
  let i = 0, line = 1;
  const n = src.length;
  const KEYWORDS = /(?:^|[^\w$])(?:return|default|case|typeof|in|of|yield|await|else|void|throw|from|import)\s*$/;
  while (i < n) {
    const c = src[i];
    if (c === "\n") { line++; i++; continue; }
    if (c === "/" && src[i + 1] === "/") { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === "/" && src[i + 1] === "*") { i += 2; while (i < n && !(src[i] === "*" && src[i + 1] === "/")) { if (src[i] === "\n") line++; i++; } i += 2; continue; }
    if (c === '"' || c === "'" || c === "`") {
      // In .tsx an apostrophe after a letter is JSX text ("don't"), not a string; a real string follows a symbol or a keyword.
      if (tsx) {
        const prev = src.slice(0, i).trimEnd();
        if (/[A-Za-z0-9]$/.test(prev) && !KEYWORDS.test(prev)) { i++; continue; }
      }
      const startLine = line;
      const before = src.slice(Math.max(0, i - 40), i);
      let s = "";
      i++;
      while (i < n && src[i] !== c) {
        if (src[i] === "\\") { s += src[i + 1] ?? ""; i += 2; continue; }
        if (c === "`" && src[i] === "$" && src[i + 1] === "{") {
          let depth = 1; i += 2;
          while (i < n && depth) { if (src[i] === "{") depth++; else if (src[i] === "}") depth--; if (src[i] === "\n") line++; i++; }
          s += "{expr}";
          continue;
        }
        if (src[i] === "\n") line++;
        s += src[i]; i++;
      }
      i++;
      if (!/(?:\bfrom|\bimport)\s*\(?\s*$/.test(before)) out.push({ text: s, line: startLine });
      continue;
    }
    i++;
  }
  return out;
}

export function lintSource(src, file = "<source>") {
  const found = [];
  for (const { text, line } of stringsOf(src, { tsx: file.endsWith(".tsx") })) for (const f of lintString(text)) found.push({ file, line, ...f });
  return found;
}

function listSources(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "lib") out.push(...listSources(p)); } // lib/ holds code (guards, schemas), not copy
    else if (/\.tsx?$/.test(e.name) && !e.name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

export function lintDir(dir) {
  const found = [];
  for (const p of listSources(dir)) found.push(...lintSource(fs.readFileSync(p, "utf8"), p));
  return found;
}

export function lintTrailer(file) {
  const t = JSON.parse(fs.readFileSync(file, "utf8"));
  const found = [];
  const check = (where, s) => { for (const f of lintString(s)) found.push({ file, line: 0, ...f, match: `${where}: ${f.match}` }); };
  for (const s of t.shots ?? []) for (const k of ["vo", "caption"]) if (s[k]) check(`${s.id}.${k}`, s[k]);
  if (t.endCard) for (const k of ["title", "line"]) if (t.endCard[k]) check(`endCard.${k}`, t.endCard[k]);
  if (t.endCard) (t.endCard.labels ?? []).forEach((l, i) => check(`endCard.labels[${i}]`, l));
  return found;
}

function main(argv) {
  const dir = argv[0];
  let found;
  try {
    if (dir) found = lintDir(path.resolve(dir));
    else found = [...lintDir(path.join(root, "src/content/marketing")), ...lintTrailer(path.join(root, "config/trailer.json"))];
  } catch (e) {
    console.error(`copy-lint: ${e.message}`);
    return 2;
  }
  for (const f of found) console.log(`${path.relative(root, f.file)}:${f.line} ${f.rule} "${f.match}"`);
  console.log(found.length ? `copy-lint: ${found.length} finding(s)` : "copy-lint: clean");
  return found.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
