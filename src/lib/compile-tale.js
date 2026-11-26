// Compile one tale from its clean transcript (CORP 3.2). Pure and deterministic: no clock, no randomness, stable key order.
// Requirements CORP-R2.6, CORP-R2.7, CORP-R3.2, CORP-R3.7; properties CORP-P2, CORP-P3, CORP-P10.
// Node only (haHash uses node:crypto). Tale text is copied from the transcript; `ha` is the print with only the
// change list's listed word re-spellings applied. Nothing is written, reworded or filled in.
import { haHash, tokenise } from "./tale-core.js";
import { levelReplacesAge } from "./cleanup.js";
import { providerLabel, syntheticVoiceLabel } from "./tale-status.js";
import { checkBudget } from "../stage/dread-budget.js";

// A space, or a printed paragraph break (blank line) kept inside one clean paragraph, after a sentence end.
const SENTENCE_BREAK = /(?<=[.?!][\u201D"\u2019]?)(?: |\n\n)(?=[\u201C"\u2018A-Z\u0181\u018A\u0198\u01B3])/u;
const MAX_SENTENCES = 3;

/** @param {string} s @returns {string[]} lossless: pieces joined with one space give back `s` */
// D19 monster tales: 3 peaks and a total of 18. Keyed on the slug because `baby-witch-town` is a `why-story` by kind.
export const MONSTER_TALES = new Set(["auta-dodo", "baby-witch-town", "dodo-magic-door", "cheated-death"]);
export const sentences = (s) => {
  const parts = s.split(SENTENCE_BREAK);
  // A straight `"` has no direction. When a piece starts with `" ` (the print spaces its quotes) and an odd number of
  // straight quotes come before it, that `"` closes the previous sentence's quotation: move it back. Lossless.
  const out = [];
  let quotes = 0;
  for (const part of parts) {
    let p = part;
    if (out.length > 0 && quotes % 2 === 1 && (p === '"' || p.startsWith('" '))) {
      out[out.length - 1] += ' "';
      quotes++;
      p = p.slice(2);
      if (p === "") continue;
    }
    quotes += (p.match(/"/g) ?? []).length;
    out.push(p);
  }
  return out;
};

/**
 * Split one paragraph into beats of 1 to 3 sentences. The Hausa joined with a space is the paragraph.
 * A paragraph of up to three sentences is one beat and keeps its whole English. A longer one needs the same
 * number of English sentences, so each beat takes its own English; otherwise it throws.
 * @param {string} ha the paragraph's colonial1913
 * @param {string} en the paragraph's English
 * @param {{ ha: number[], en: number[] }[]} [groups] alignment map entries for this paragraph (corpus/align/<slug>.json)
 * @returns {{ colonial1913: string, en: string, sentences: number }[]}
 */
export function splitBeats(ha, en, groups) {
  if (groups !== undefined) return splitByMap(ha, en, groups);
  const hs = sentences(ha);
  if (hs.length <= MAX_SENTENCES) return [{ colonial1913: ha, en, sentences: hs.length }];
  const es = sentences(en);
  if (es.length !== hs.length) throw new Error(`English has ${es.length} sentence(s) for ${hs.length} Hausa sentence(s); cannot align sentence for sentence (split the paragraph in the clean transcript)`);
  const out = [];
  for (let i = 0; i < hs.length; i += MAX_SENTENCES) {
    const h = hs.slice(i, i + MAX_SENTENCES);
    out.push({ colonial1913: h.join(" "), en: es.slice(i, i + MAX_SENTENCES).join(" "), sentences: h.length });
  }
  return out;
}

const isIndexList = (a) => Array.isArray(a) && a.length > 0 && a.every((i) => Number.isInteger(i) && i >= 0);

/**
 * Split one paragraph by its alignment map (corpus/align/<slug>.json, owner decision 24 Nov 2026). `groups` is one
 * `{ ha: number[], en: number[] }` per beat; the HA indexes of all groups, in order, are exactly 0..n-1, and likewise
 * the EN indexes, so no sentence is dropped, repeated or moved. Each beat has 1 to 3 Hausa sentences.
 * Text is only re-joined with a space, never changed.
 */
function splitByMap(ha, en, groups) {
  const hs = sentences(ha);
  const es = sentences(en);
  const bad = (m) => new Error(`alignment map: ${m}`);
  if (!Array.isArray(groups) || groups.length === 0) throw bad("needs at least one beat");
  let nextH = 0;
  let nextE = 0;
  const out = [];
  for (const [k, g] of groups.entries()) {
    if (!g || !isIndexList(g.ha) || !isIndexList(g.en)) throw bad(`beat ${k + 1} needs non-empty "ha" and "en" index lists`);
    if (g.ha.length > MAX_SENTENCES) throw bad(`beat ${k + 1} has ${g.ha.length} Hausa sentences; at most ${MAX_SENTENCES}`);
    for (const i of g.ha) if (i !== nextH++) throw bad(`beat ${k + 1} Hausa index ${i} drops, repeats or reorders a sentence (expected ${nextH - 1}; the paragraph has ${hs.length})`);
    for (const i of g.en) if (i !== nextE++) throw bad(`beat ${k + 1} English index ${i} drops, repeats or reorders a sentence (expected ${nextE - 1}; the paragraph has ${es.length})`);
    if (nextH > hs.length) throw bad(`beat ${k + 1} runs past the ${hs.length} Hausa sentence(s)`);
    if (nextE > es.length) throw bad(`beat ${k + 1} runs past the ${es.length} English sentence(s)`);
    out.push({ colonial1913: g.ha.map((i) => hs[i]).join(" "), en: g.en.map((i) => es[i]).join(" "), sentences: g.ha.length, haFirst: g.ha[0], haLast: g.ha[g.ha.length - 1], enFirst: g.en[0], enLast: g.en[g.en.length - 1] });
  }
  if (nextH !== hs.length) throw bad(`covers ${nextH} of ${hs.length} Hausa sentence(s)`);
  if (nextE !== es.length) throw bad(`covers ${nextE} of ${es.length} English sentence(s)`);
  return out;
}

/**
 * Check a whole alignment file's shape for one tale. Returns the per-paragraph groups keyed by paragraph number.
 * @param {unknown} align parsed corpus/align/<slug>.json
 * @param {string} slug
 * @param {number} paragraphCount
 * @returns {Record<string, unknown>}
 */
export function checkAlignment(align, slug, paragraphCount) {
  const bad = (m) => new Error(`alignment map: ${m}`);
  if (!align || typeof align !== "object" || Array.isArray(align)) throw bad("must be an object with slug and paragraphs");
  if (align.slug !== slug) throw bad(`slug is ${JSON.stringify(align.slug)}, expected "${slug}"`);
  const p = align.paragraphs;
  if (!p || typeof p !== "object" || Array.isArray(p)) throw bad('"paragraphs" must be an object keyed by paragraph number');
  for (const key of Object.keys(p)) {
    const n = Number(key);
    if (!Number.isInteger(n) || n < 1 || n > paragraphCount) throw bad(`paragraph ${key} is not in the transcript (1 to ${paragraphCount})`);
  }
  return p;
}

/**
 * Parse corpus/clean/<slug>.boko.md: one line per beat, "<n>: print -> modern; print -> modern" or "<n>: (none)".
 * Blank lines and lines starting "#" are ignored. A print form is one word.
 * @param {string} md
 * @returns {{ print: string, modern: string }[][]} one list per beat, in beat order
 */
export function parseBoko(md) {
  const beats = [];
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^(\d+):\s*(.*)$/.exec(line);
    if (!m) throw new Error(`change list line is not "<n>: print -> modern": ${JSON.stringify(line)}`);
    const n = Number(m[1]);
    if (n !== beats.length + 1) throw new Error(`change list: expected beat ${beats.length + 1}, found ${n}`);
    const pairs = [];
    if (m[2] !== "(none)") {
      for (const part of m[2].split(";")) {
        const d = /^\s*@(\S*)\s*$/.exec(part);
        if (d) {
          // per-beat directive; `@tidy` is the only one
          if (d[1] !== "tidy") throw new Error(`change list beat ${n}: unknown directive ${JSON.stringify("@" + d[1])} (only @tidy exists)`);
          pairs.push({ directive: "tidy" });
          continue;
        }
        const p = /^\s*(.+?)\s*->\s*(.+?)\s*$/.exec(part);
        if (!p) throw new Error(`change list beat ${n}: cannot read ${JSON.stringify(part.trim())}`);
        let print = p[1];
        // `=<token>` matches the whole print token, edge punctuation included, and replaces all of it
        const exact = print.startsWith("=");
        if (exact) print = print.slice(1);
        // `<word>#<n>` (or `=<token>#<n>`) changes only the n-th matching word of the beat
        const occ = /^(.+)#(\d+)$/.exec(print);
        let nth;
        if (occ) {
          nth = Number(occ[2]);
          if (nth < 1) throw new Error(`change list beat ${n}: occurrence in ${JSON.stringify(p[1])} must be 1 or more`);
          print = occ[1];
        }
        if (print === "" || /\s/.test(print)) throw new Error(`change list beat ${n}: print form ${JSON.stringify(p[1])} must be one word`);
        const pair = p[2] === DELETE_MARK ? { print, modern: "", remove: true } : { print, modern: p[2] };
        if (exact) pair.exact = true;
        if (nth !== undefined) pair.nth = nth;
        pairs.push(pair);
      }
    }
    beats.push(pairs);
  }
  return beats;
}

/** The explicit deletion target in a change list: "<print> -> ∅". */
const DELETE_MARK = "\u2205";
const BRACKETS = /[()[\]]/g;
const LEAD = /^[^\p{L}\p{N}]*/u;
const TRAIL = /[^\p{L}\p{N}]*$/u;

/**
 * Re-spell the print word for word with the listed changes (spelling only). Every listed change must match a word.
 * @param {string} print
 * @param {{ print: string, modern: string }[]} pairs
 * @param {number} beatN for messages
 */
export function applyBoko(print, allPairs, beatN) {
  const tidy = allPairs.some((p) => p.directive === "tidy");
  const pairs = allPairs.filter((p) => !p.directive);
  const used = new Set();
  const seen = pairs.map(() => 0);
  let deleted = false;
  const tokens = print.split(" ").map((tok) => {
    const lead = LEAD.exec(tok)?.[0] ?? "";
    const trail = TRAIL.exec(tok.slice(lead.length))?.[0] ?? "";
    const core = tok.slice(lead.length, tok.length - trail.length);
    // every pair that matches this token counts the occurrence; an exact pair beats a core pair
    let hit = -1;
    pairs.forEach((p, i) => {
      if (p.exact ? p.print !== tok : p.print !== core) return;
      seen[i]++;
      if (p.nth !== undefined && p.nth !== seen[i]) return;
      if (hit < 0 || (p.exact && !pairs[hit].exact)) hit = i;
    });
    if (hit < 0) return tok;
    used.add(hit);
    const p = pairs[hit];
    if (p.remove) {
      // drop the word and its brackets; its sentence punctuation and quotes stay and close up below
      deleted = true;
      return p.exact ? "" : lead.replace(BRACKETS, "") + trail.replace(BRACKETS, "");
    }
    return p.exact ? p.modern : lead + p.modern + trail;
  });
  pairs.forEach((p, i) => {
    if (!used.has(i)) throw new Error(`beat ${beatN}: change "${p.exact ? "=" : ""}${p.print}${p.nth ? "#" + p.nth : ""} -> ${p.remove ? DELETE_MARK : p.modern}" matches no word of the print`);
  });
  let ha = tokens.join(" ");
  // only a beat with a deletion is re-spaced: no double space, no space before , . ; : ? ! or a closing quote
  if (deleted) ha = ha.replace(/ {2,}/g, " ").replace(/ +([,.;:?!\u201D\u2019])/g, "$1").trim();
  // `@tidy`: close spaces before ? ! ; : , . and drop a hyphen left dangling at the end of a word before a space
  if (tidy) ha = ha.replace(/(?<=\p{L})-(?= )/gu, "").replace(/ +([?!;:,.])/g, "$1");
  return ha.normalize("NFC");
}

const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export function roman(n) {
  let out = "";
  for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; }
  return out;
}

/** Placeholders written into every compiled tale; later tasks replace them. */
const PLACEHOLDERS = [
  "scenes.s1 (one plate-pending scene; plates and scene splits come from the art tasks)",
  "beats[].sourceSpread boxes (page-wide boxes until set against the scan)",
  "beats[].words timings (fixed cadence until real audio; with audio, estimated by character share of the beat duration, not forced-aligned)",
  "fright.dread, silenceBefore, events (neutral until the fright-director proposes them)",
  "narrator (no narration yet)",
  "hikima (the last beat's own words)",
];

const BOX = { left: 10, top: 10, width: 80, height: 20 };
const WORD_SECONDS = 0.4; // cadence placeholder, not a measurement

function sourceOf(candidate) {
  const s = String(candidate.source ?? "");
  if (/^Tremearne/.test(s)) {
    const story = Number(/story (\d+)/.exec(s)?.[1]);
    return { kind: "tremearne", story, volume: undefined };
  }
  if (/^Rattray/.test(s)) {
    return { kind: "rattray", story: Number(/no\. (\d+)/.exec(s)?.[1]), volume: Number(/vol (\d)/.exec(s)?.[1]) };
  }
  throw new Error(`${candidate.id}: cannot place source ${JSON.stringify(s)} in a collection (expected Tremearne or Rattray)`);
}

function pageNumbers(page, label, p) {
  // "HA p. 88", "HA pp. 88-89" and the clean files' "HA p. 88 to p. 89"
  const m = new RegExp(`${label} pp?\\. ?(\\d+)(?:\\s*(?:[-\u2013]|to p\\.)\\s*(\\d+))?`).exec(page);
  if (!m) throw new Error(`paragraph ${p}: page ${JSON.stringify(page)} has no "${label} p. N"`);
  return [Number(m[1]), Number(m[2] ?? m[1])];
}

const range = (label, lo, hi) => (lo === hi ? `${label} p. ${lo}` : `${label} pp. ${lo}-${hi}`);

// Print spacing, not a word: the 1913-1914 print sets a space after some opening quotation marks. `ha` drops it
// (punctuation spacing only); `colonial1913` keeps the print as it is.
const STRAY_OPEN_QUOTE = /([\u201C\u2018]) (?=\S)/gu;

/**
 * Pages of one beat inside a paragraph that turns the page. `brk` is the sentence in which the page turns (from the
 * scan); a beat that starts after it is on the last page, one that ends before it on the first, otherwise it spans both.
 */
function pagesOfBeat(p0, p1, brk, first, last) {
  if (brk === undefined || first === undefined) return [p0, p1];
  return [first > brk ? p1 : p0, last < brk ? p0 : p1];
}

/**
 * The beat's own page label and page numbers. Without `haPageBreak`/`enPageBreak` a language keeps the paragraph's
 * own label text and its first page; with one, the beat is labelled from the pages it is on.
 */
function pageOfBeat(page, h, e, hBrk, eBrk, part) {
  const [haPart, enPart] = page.split(" \u00B7 EN ");
  const hp = hBrk === undefined ? [h[0], h[0]] : pagesOfBeat(h[0], h[1], hBrk, part.haFirst, part.haLast);
  const ep = eBrk === undefined ? [e[0], e[0]] : pagesOfBeat(e[0], e[1], eBrk, part.enFirst, part.enLast);
  // No break given and the paragraph turns the page: every beat's own pages span both, so write "pp. X-Y" (SP-5), not "p. X to p. Y".
  const haLabel = hBrk === undefined ? (h[0] === h[1] ? haPart : range("HA", h[0], h[1])) : range("HA", hp[0], hp[1]);
  const enLabel = eBrk === undefined ? (e[0] === e[1] ? (enPart === undefined ? undefined : "EN " + enPart) : range("EN", e[0], e[1])) : range("EN", ep[0], ep[1]);
  const label = enLabel === undefined ? haLabel : `${haLabel} \u00B7 ${enLabel}`;
  return { label, ha: hp, en: ep };
}

/**
 * Compiler-owned fields are checked by `compile-tales --check`; the rest is enrichment (scenes, fright, and per beat
 * everything but these five), kept on write and left out of `--check`.
 */
export const OWNED_BEAT_FIELDS = ["n", "colonial1913", "en", "ha", "sourcePage"];
export const SPREAD_OWNED = ["ajamiImg", "textImg", "leftCaption", "rightCaption"];
export const ENRICHED_TOP_FIELDS = ["scenes", "fright"];

/** @param {any} tale */
export function ownedView(tale) {
  const top = Object.fromEntries(Object.entries(tale).filter(([k]) => !ENRICHED_TOP_FIELDS.includes(k) && k !== "beats"));
  return { ...top, beats: tale.beats.map((b) => ({ ...Object.fromEntries(OWNED_BEAT_FIELDS.map((k) => [k, b[k]])), spread: SPREAD_OWNED.map((k) => b.sourceSpread?.[k]) })) };
}

/**
 * Word timings scaled to a beat's real audio duration: each word gets a share of the duration proportional to its
 * character count, contiguous, the last ending at or before `durationSec`. ESTIMATED, not forced-aligned.
 * @param {{ w: string, t0: number, t1: number }[]} words @param {number} durationSec
 */
export function retimeWords(words, durationSec) {
  const weights = words.map((x) => Math.max(1, [...x.w].length));
  const total = weights.reduce((a, b) => a + b, 0);
  const ms = (x) => Math.floor(x * 1000 + 1e-6) / 1000;
  let cum = 0;
  return words.map((x, i) => {
    const t0 = ms((durationSec * cum) / total);
    cum += weights[i];
    const end = ms((durationSec * cum) / total);
    return { w: x.w, t0, t1: end > t0 ? end : t0 + 0.001 };
  });
}

const NO_NARRATION = "No narration yet";

/**
 * The honest narrator credit for a tale, from the audio its beats carry. Only a tale whose every beat has synthetic
 * audio from one known provider is credited ("Synthetic voice (AI)"); anything else, human audio included, keeps
 * the no-narration wording (a human narrator needs a named person and a written agreement, never derived).
 * @param {{ audio?: { kind?: string, provider?: string } | null }[]} beats
 */
export function narratorFor(beats) {
  if (!Array.isArray(beats) || beats.length === 0) return NO_NARRATION;
  const kinds = new Set(beats.map((b) => (b.audio ? `${b.audio.kind}:${b.audio.provider ?? ""}` : "none")));
  if (kinds.size !== 1) return NO_NARRATION;
  const [k] = kinds;
  const [kind, provider] = String(k).split(":");
  if (kind !== "synthetic" && kind !== "spitch") return NO_NARRATION;
  const p = kind === "spitch" ? "spitch" : provider;
  return providerLabel(p) ? syntheticVoiceLabel(p) : NO_NARRATION;
}

/**
 * Fresh compile + the enrichment of the tale already on disk. A beat takes its enrichment from the existing beat
 * with the same n; `words` are kept only while the existing beat's `ha` is the fresh `ha`.
 * @param {any} fresh @param {any} existing
 */
export function mergeEnrichment(fresh, existing) {
  if (!existing || !Array.isArray(existing.beats)) return fresh;
  const out = { ...fresh };
  for (const k of ENRICHED_TOP_FIELDS) if (existing[k] !== undefined) out[k] = existing[k];
  out.beats = fresh.beats.map((b) => {
    const old = existing.beats.find((x) => x.n === b.n);
    if (!old) return b;
    const kept = { ...old };
    for (const k of OWNED_BEAT_FIELDS) kept[k] = b[k];
    // images and captions follow the page data; the measured boxes stay
    if (old.sourceSpread && b.sourceSpread) kept.sourceSpread = { ...old.sourceSpread, ...Object.fromEntries(SPREAD_OWNED.map((k) => [k, b.sourceSpread[k]])) };
    if (old.ha !== b.ha) kept.words = b.words;
    // a beat with real audio: timings follow its duration (estimated by character share, not forced-aligned)
    if (kept.audio && kept.audio.durationSec > 0) kept.words = retimeWords(kept.words, kept.audio.durationSec);
    // keep the fresh key order where it exists, then any extra enrichment keys
    return { ...b, ...kept };
  });
  out.narrator = { ...fresh.narrator, name: narratorFor(out.beats) };
  return out;
}

/**
 * @param {{
 *   candidate: { id: string, title: string, source: string, archive: string, flags?: string[], night: 1|2|3, launch?: string|null },
 *   launchEntry: { frightLevel?: string, isChant?: boolean, title: { ha: string } },
 *   transcript: { slug: string, paragraphs: { n: number, page: string, colonial1913: string, en: string, proofread: object }[], editorialNotes: string[] },
 *   changes: { print: string, modern: string }[][],
 *   alignment?: { slug: string, paragraphs: Record<string, { ha: number[], en: number[] }[]> },
 *   fright: { ceilings: { peakThreshold: number, maxPeaks: number, maxTotalScore: number, minRecoverySeconds: number, maxVibrationPulses: number } },
 * }} input
 * @returns {{ tale: any, placeholders: string[] }}
 */
export function compileTale({ candidate, launchEntry, transcript, changes, fright, alignment }) {
  const slug = candidate.id;
  const maps = alignment === undefined ? {} : checkAlignment(alignment, slug, transcript.paragraphs.length);
  const src = sourceOf(candidate);
  const { level, contentNotes } = levelReplacesAge(candidate, launchEntry);

  /** @type {any[]} */
  const beats = [];
  const enPages = [];
  const haPages = [];
  const by = [];
  transcript.paragraphs.forEach((para, pi) => {
    const pn = pi + 1;
    if (para.n !== pn) throw new Error(`paragraph ${pn}: numbered ${para.n}; paragraphs number from 1 with no gap`);
    const pr = para.proofread;
    if (!pr || !pr.by || !pr.date || !pr.against) throw new Error(`paragraph ${pn} has no proofread record (by, date, against)`);
    if (!by.includes(pr.by)) by.push(pr.by);
    const text = para.colonial1913;
    if (typeof text !== "string" || text === "" || text !== text.trim() || text.includes("\n\n")) {
      throw new Error(`paragraph ${pn}: the golden join cannot represent it (empty, edge whitespace or a blank line inside)`);
    }
    const [e0, e1] = pageNumbers(para.page, "EN", pn);
    const [h0, h1] = pageNumbers(para.page, "HA", pn);
    enPages.push(e0, e1);
    haPages.push(h0, h1);
    let parts;
    let brkOf;
    let hBrkOf;
    try {
      const entry = Object.hasOwn(maps, String(pn)) ? maps[String(pn)] : undefined;
      const groups = entry === undefined ? undefined : Array.isArray(entry) ? entry : entry?.beats;
      const brk = entry && !Array.isArray(entry) ? entry.enPageBreak : undefined;
      brkOf = brk;
      const hBrk = entry && !Array.isArray(entry) ? entry.haPageBreak : undefined;
      hBrkOf = hBrk;
      if (hBrk !== undefined) {
        const nh = sentences(text).length;
        if (!Number.isInteger(hBrk) || hBrk < 0 || hBrk >= nh) throw new Error(`paragraph ${pn}: alignment map: haPageBreak ${JSON.stringify(hBrk)} is not a sentence index 0 to ${nh - 1}`);
        if (h1 !== h0 + 1) throw new Error(`paragraph ${pn}: alignment map: haPageBreak needs a paragraph on exactly two HA pages (this one is ${JSON.stringify(para.page)})`);
      }
      if (brk !== undefined) {
        const ne = sentences(para.en).length;
        if (!Number.isInteger(brk) || brk < 0 || brk >= ne) throw new Error(`paragraph ${pn}: alignment map: enPageBreak ${JSON.stringify(brk)} is not a sentence index 0 to ${ne - 1}`);
        if (e1 !== e0 + 1) throw new Error(`paragraph ${pn}: alignment map: enPageBreak needs a paragraph on exactly two EN pages (this one is ${JSON.stringify(para.page)})`);
      }
      parts = splitBeats(text, para.en, groups);
    } catch (e) {
      throw new Error(`paragraph ${pn}: ${e instanceof Error ? e.message : e}`);
    }
    for (const part of parts) {
      const n = beats.length + 1;
      const pairs = changes[n - 1];
      if (!pairs) throw new Error(`beat ${n}: no entry in the change list (write "${n}: (none)" if nothing changes)`);
      const ha = applyBoko(part.colonial1913.replace(STRAY_OPEN_QUOTE, "$1"), pairs, n);
      const pg = pageOfBeat(para.page, [h0, h1], [e0, e1], hBrkOf, brkOf, part);
      const spread = spreadOf(src, slug, pg.ha, pg.en);
      beats.push({
        n,
        sceneId: "s1",
        artFocus: [0.5, 0.5],
        artZoom: 1,
        monster: false,
        isChant: Boolean(launchEntry.isChant),
        isHikima: false,
        ha,
        colonial1913: part.colonial1913,
        en: part.en,
        sourcePage: pg.label,
        sourceSpread: spread,
        audio: null,
        words: tokenise(ha).map((w, j) => ({ w, t0: round(j * WORD_SECONDS), t1: round(j * WORD_SECONDS + WORD_SECONDS * 0.75) })),
        notes: [],
        hotspots: [],
      });
    }
  });
  if (changes.length > beats.length) throw new Error(`change list has ${changes.length} entries for ${beats.length} beats`);

  const ceil = fright.ceilings;
  const pagesText = `${range("EN", Math.min(...enPages), Math.max(...enPages))} \u00B7 ${range("HA", Math.min(...haPages), Math.max(...haPages))}`;
  const last = beats[beats.length - 1];
  const tremearne = src.kind === "tremearne";
  const source = tremearne
    ? {
        collection: "tremearne-1913-1914",
        work: "Hausa Superstitions and Customs (1913) & Hausa Folk-Tales (1914)",
        author: "Hausa oral tradition (recorded in Northern Nigeria)",
        collectorTranslator: "A. J. N. Tremearne",
        year: 1913,
        hausaYear: 1914,
        story: src.story,
        pages: pagesText,
        hasAjami: false,
        scans: { primary: candidate.archive, hausa: "https://archive.org/details/cu31924026919518" },
        editorialNotes: [...transcript.editorialNotes],
      }
    : {
        collection: "rattray-1913",
        work: "Hausa Folk-Lore, Customs, Proverbs, Etc. (1913)",
        author: "Malam Shaihu",
        collectorTranslator: "R. S. Rattray",
        year: 1913,
        volume: src.volume,
        story: src.story,
        pages: pagesText,
        hasAjami: true,
        scans: { primary: candidate.archive, hausa: candidate.archive },
        editorialNotes: [...transcript.editorialNotes],
      };

  const tale = {
    schemaVersion: 2,
    id: slug,
    slug,
    number: src.story,
    shortId: String(src.story),
    roman: roman(src.story),
    night: candidate.night,
    status: "retelling-draft",
    title: { ha: launchEntry.title.ha, en: candidate.title },
    source,
    narrator: { name: "No narration yet", dialect: typeof transcript.dialect === "string" && transcript.dialect !== "" ? transcript.dialect : null, year: source.hausaYear ?? source.year },
    review: {
      status: "retelling-draft",
      by: null,
      date: null,
      haSha256: haHash(beats),
      needsNativeReview: true,
      linguistToneReviewed: false,
      note: `Print transcript records: ${by.join(", ")}.${by.some((b) => /^agent/i.test(b)) ? " Agent-checked against the scan, not human-proofread." : ""} Modern Boko is a draft awaiting a native Hausa reviewer.`,
    },
    contentNotes,
    fright: {
      level,
      dread: beats.map(() => 0),
      silenceBefore: [],
      interactive: null,
      // The fright-director's events and budget enter through the launch entry (`fright: { events, budget }`).
      events: Array.isArray(launchEntry.fright?.events) ? launchEntry.fright.events : [],
      // D19 starting values, never above the site ceilings; a launch entry may override any key. The four monster tales
      // get 3 peaks and a total of 18; every other tale 1 and 8. Keyed on the slug, not `kind` (baby-witch-town is a why-story).
      budget: {
        peakThreshold: ceil.peakThreshold,
        maxPeaks: Math.min(MONSTER_TALES.has(slug) ? 3 : 1, ceil.maxPeaks),
        maxTotalScore: Math.min(MONSTER_TALES.has(slug) ? 18 : 8, ceil.maxTotalScore),
        minRecoverySeconds: ceil.minRecoverySeconds,
        maxVibrationPulses: ceil.maxVibrationPulses,
        ...(launchEntry.fright?.budget ?? {}),
      },
    },
    scenes: {
      s1: {
        id: "s1", label: "Plate pending", src: `art/${slug}/s1.avif`, artSize: { w: 1376, h: 768 }, reason: "location",
        brief: `art/briefs/${slug}.md`, aiAssisted: true, layers: [], alt: "Plate not yet made.",
      },
    },
    beats,
    hikima: { ha: last.ha, en: last.en, provenance: `${pagesText} (the closing beat of the telling, copied, not written)` },
    prompts: [],
  };
  // FRIGHT-R8.5: a tale over its own budget, or looser than the site ceilings, does not compile.
  const verdict = checkBudget(tale, fright);
  if (!verdict.ok) throw new Error(`dread budget: ${verdict.errors.join("; ")}`);
  return { tale, placeholders: PLACEHOLDERS };
}

const round = (x) => Math.round(x * 1000) / 1000;

function spreadOf(src, slug, [h0, h1], [e0, e1]) {
  // Captions and images come from the beat's page data. A beat whose language turns the page shows its first page.
  const cap = (lo, hi, lang) => (lo === hi ? `p. ${lo} (${lang})` : `pp. ${lo}-${hi} (${lang}; the page turns inside this beat)`);
  const left = cap(h0, h1, "Hausa");
  const right = cap(e0, e1, "English");
  if (src.kind === "tremearne") {
    return {
      ajamiImg: `scans/${slug}/hausa-folk-tales-p${h0}.webp`,
      textImg: `scans/${slug}/tremearne-p${e0}.webp`,
      leftCaption: `Tremearne \u00B7 Hausa Folk-Tales (1914) \u00B7 No. ${src.story}, ${left}`,
      rightCaption: `Tremearne \u00B7 Hausa Superstitions (1913) \u00B7 No. ${src.story}, ${right}`,
      ajamiBox: { ...BOX }, textBox: { ...BOX },
    };
  }
  return {
    ajamiImg: `scans/${slug}/rattray-v${src.volume}-p${h0}.webp`,
    textImg: `scans/${slug}/rattray-v${src.volume}-p${e0}.webp`,
    leftCaption: `Rattray \u00B7 Hausa Folk-Lore (1913) \u00B7 vol ${src.volume}, No. ${src.story}, ${left}`,
    rightCaption: `Rattray \u00B7 Hausa Folk-Lore (1913) \u00B7 vol ${src.volume}, No. ${src.story}, ${right}`,
    ajamiBox: { ...BOX }, textBox: { ...BOX },
  };
}
