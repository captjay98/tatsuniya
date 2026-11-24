// Compile one tale from its clean transcript (CORP 3.2). Pure and deterministic: no clock, no randomness, stable key order.
// Requirements CORP-R2.6, CORP-R2.7, CORP-R3.2, CORP-R3.7; properties CORP-P2, CORP-P3, CORP-P10.
// Node only (haHash uses node:crypto). Tale text is copied from the transcript; `ha` is the print with only the
// change list's listed word re-spellings applied. Nothing is written, reworded or filled in.
import { haHash, tokenise } from "./tale-core.js";
import { levelReplacesAge } from "./cleanup.js";
import { checkBudget } from "../stage/dread-budget.js";

const SENTENCE_BREAK = /(?<=[.?!][\u201D"\u2019]?) (?=[\u201C"\u2018A-Z\u0181\u018A\u0198\u01B3])/u;
const MAX_SENTENCES = 3;

/** @param {string} s @returns {string[]} lossless: pieces joined with one space give back `s` */
// D19 monster tales: 3 peaks and a total of 18. Keyed on the slug because `baby-witch-town` is a `why-story` by kind.
export const MONSTER_TALES = new Set(["auta-dodo", "baby-witch-town", "dodo-magic-door", "cheated-death"]);
export const sentences = (s) => s.split(SENTENCE_BREAK);

/**
 * Split one paragraph into beats of 1 to 3 sentences. The Hausa joined with a space is the paragraph.
 * A paragraph of up to three sentences is one beat and keeps its whole English. A longer one needs the same
 * number of English sentences, so each beat takes its own English; otherwise it throws.
 * @param {string} ha the paragraph's colonial1913
 * @param {string} en the paragraph's English
 * @returns {{ colonial1913: string, en: string, sentences: number }[]}
 */
export function splitBeats(ha, en) {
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
        const p = /^\s*(.+?)\s*->\s*(.+?)\s*$/.exec(part);
        if (!p) throw new Error(`change list beat ${n}: cannot read ${JSON.stringify(part.trim())}`);
        if (/\s/.test(p[1])) throw new Error(`change list beat ${n}: print form ${JSON.stringify(p[1])} must be one word`);
        pairs.push({ print: p[1], modern: p[2] });
      }
    }
    beats.push(pairs);
  }
  return beats;
}

const LEAD = /^[^\p{L}\p{N}]*/u;
const TRAIL = /[^\p{L}\p{N}]*$/u;

/**
 * Re-spell the print word for word with the listed changes (spelling only). Every listed change must match a word.
 * @param {string} print
 * @param {{ print: string, modern: string }[]} pairs
 * @param {number} beatN for messages
 */
export function applyBoko(print, pairs, beatN) {
  const used = new Set();
  const tokens = print.split(" ").map((tok) => {
    const lead = LEAD.exec(tok)?.[0] ?? "";
    const trail = TRAIL.exec(tok.slice(lead.length))?.[0] ?? "";
    const core = tok.slice(lead.length, tok.length - trail.length);
    const hit = pairs.findIndex((p) => p.print === core);
    if (hit < 0) return tok;
    used.add(hit);
    return lead + pairs[hit].modern + trail;
  });
  pairs.forEach((p, i) => {
    if (!used.has(i)) throw new Error(`beat ${beatN}: change "${p.print} -> ${p.modern}" matches no word of the print`);
  });
  return tokens.join(" ").normalize("NFC");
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
  "beats[].words timings (fixed cadence until real alignment)",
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
  const m = new RegExp(`${label} pp?\\. ?(\\d+)(?:\\s*[-\u2013]\\s*(\\d+))?`).exec(page);
  if (!m) throw new Error(`paragraph ${p}: page ${JSON.stringify(page)} has no "${label} p. N"`);
  return [Number(m[1]), Number(m[2] ?? m[1])];
}

const range = (label, lo, hi) => (lo === hi ? `${label} p. ${lo}` : `${label} pp. ${lo}-${hi}`);

/**
 * @param {{
 *   candidate: { id: string, title: string, source: string, archive: string, flags?: string[], night: 1|2|3, launch?: string|null },
 *   launchEntry: { frightLevel?: string, isChant?: boolean, title: { ha: string } },
 *   transcript: { slug: string, paragraphs: { n: number, page: string, colonial1913: string, en: string, proofread: object }[], editorialNotes: string[] },
 *   changes: { print: string, modern: string }[][],
 *   fright: { ceilings: { peakThreshold: number, maxPeaks: number, maxTotalScore: number, minRecoverySeconds: number, maxVibrationPulses: number } },
 * }} input
 * @returns {{ tale: any, placeholders: string[] }}
 */
export function compileTale({ candidate, launchEntry, transcript, changes, fright }) {
  const slug = candidate.id;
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
    try {
      parts = splitBeats(text, para.en);
    } catch (e) {
      throw new Error(`paragraph ${pn}: ${e instanceof Error ? e.message : e}`);
    }
    for (const part of parts) {
      const n = beats.length + 1;
      const pairs = changes[n - 1];
      if (!pairs) throw new Error(`beat ${n}: no entry in the change list (write "${n}: (none)" if nothing changes)`);
      const ha = applyBoko(part.colonial1913, pairs, n);
      const spread = spreadOf(src, slug, h0, e0);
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
        sourcePage: para.page,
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

function spreadOf(src, slug, ha, en) {
  if (src.kind === "tremearne") {
    return {
      ajamiImg: `scans/hausa-folk-tales-p${ha}.webp`,
      textImg: `scans/tremearne-p${en}.webp`,
      leftCaption: `Tremearne \u00B7 Hausa Folk-Tales (1914) \u00B7 No. ${src.story}, p. ${ha} (Hausa)`,
      rightCaption: `Tremearne \u00B7 Hausa Superstitions (1913) \u00B7 No. ${src.story}, p. ${en} (English)`,
      ajamiBox: { ...BOX }, textBox: { ...BOX },
    };
  }
  return {
    ajamiImg: `scans/rattray-v${src.volume}-p${ha}.webp`,
    textImg: `scans/rattray-v${src.volume}-p${en}.webp`,
    leftCaption: `Rattray \u00B7 Hausa Folk-Lore (1913) \u00B7 vol ${src.volume}, No. ${src.story}, p. ${ha} (Hausa)`,
    rightCaption: `Rattray \u00B7 Hausa Folk-Lore (1913) \u00B7 vol ${src.volume}, No. ${src.story}, p. ${en} (English)`,
    ajamiBox: { ...BOX }, textBox: { ...BOX },
  };
}
