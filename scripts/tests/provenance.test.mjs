import test from "node:test";
import assert from "node:assert/strict";
import {
  normalize,
  similarity,
  bestWindow,
  parseScandata,
  printedToLeaf,
  parsePageSpec,
  parseDjvuPages,
  extractNeedles,
  scoreCitation,
  mainTellingEnd,
} from "../lib/provenance.mjs";

test("normalize folds case, OCR spacing, quotes and punctuation", () => {
  assert.equal(normalize("How  AUTA  KILLED DODO. "), "how auta killed dodo");
  assert.equal(normalize("“Who’s”  there ? "), "whos there");
  assert.equal(normalize("far-\nthing"), "far thing");
});

test("similarity is 1 for equal text, falls with edits, 0 for empty", () => {
  assert.equal(similarity("abc", "abc"), 1);
  assert.equal(similarity("", "abc"), 0);
  assert.ok(similarity("kitten", "sitting") > 0.5 && similarity("kitten", "sitting") < 0.8);
  assert.ok(similarity("dodo came to the town", "dodo came to tho town") > 0.9);
});

test("bestWindow finds a needle inside a longer page despite OCR noise", () => {
  const page = "412 some earlier words here A certain Dodo came to tho town and began calling out In this town who is able to fight with me and the whole of the People hid";
  const needle = "A certain Dodo came to the town and began calling out";
  const r = bestWindow(page, needle);
  assert.ok(r.score > 0.9, `score ${r.score}`);
  const miss = bestWindow(page, "the hyena ate the guinea fowl by the river");
  assert.ok(miss.score < 0.6, `miss ${miss.score}`);
});

const SCANDATA = `<book><pageData>
<page leafNum="0"><pageType>Title</pageType></page>
<page leafNum="1"><pageType>Normal</pageType><pageNumber>XI</pageNumber></page>
<page leafNum="2"><pageType>Normal</pageType></page>
<page leafNum="3"><pageType>Normal</pageType><pageNumber>1</pageNumber></page>
<page leafNum="4"><pageType>Normal</pageType></page>
<page leafNum="5"><pageType>Normal</pageType><pageNumber>3</pageNumber></page>
</pageData></book>`;

test("parseScandata reads printed numbers and infers gaps from the previous numbered leaf", () => {
  const idx = parseScandata(SCANDATA);
  assert.equal(idx.length, 6);
  assert.equal(idx[1].printed, "XI");
  assert.equal(idx[3].printed, "1");
  assert.equal(idx[4].printed, "2");
  assert.equal(idx[4].inferred, true);
  assert.equal(idx[0].printed, null);
});

test("printedToLeaf maps a printed number to a leaf, null when absent", () => {
  const idx = parseScandata(SCANDATA);
  assert.equal(printedToLeaf(idx, 3), 5);
  assert.equal(printedToLeaf(idx, "XI"), 1);
  assert.equal(printedToLeaf(idx, 99), null);
});

test("parsePageSpec expands ranges and lists", () => {
  assert.deepEqual(parsePageSpec("408-410"), ["408", "409", "410"]);
  assert.deepEqual(parsePageSpec("151"), ["151"]);
  assert.deepEqual(parsePageSpec("408, 410"), ["408", "410"]);
  assert.deepEqual(parsePageSpec("408\u2013409"), ["408", "409"]);
  assert.deepEqual(parsePageSpec(""), []);
});

test("parseDjvuPages returns one text per OBJECT in order", () => {
  const xml = `<DjVuXML><BODY>
<OBJECT x="1"><WORD coords="1">Hello </WORD><WORD coords="2">World</WORD></OBJECT>
<MAP/>
<OBJECT x="2"><WORD coords="1">Second</WORD></OBJECT></BODY></DjVuXML>`;
  assert.deepEqual(parseDjvuPages(xml), ["Hello World", "Second"]);
});

test("extractNeedles: Tremearne title line is a printed title, Rattray has none", () => {
  const trem = "# How Auta Killed Dodo\n\n- Source: x\n\n## English\n\nHow AUTA KILLED DODO. \n\nA certain Dodo came to the town, and began calling \nout \" In this town who is able to fight with me ? \" And \nthe whole of the People hid.\n\n## Hausa (original 1914 spelling, OCR)\n\nWanni Dodo ya zo gari, yana kuka, yana chewa.\n";
  const t = extractNeedles(trem);
  assert.equal(t.printedTitle, "How AUTA KILLED DODO.");
  assert.match(t.english, /^A certain Dodo came to the town/);
  assert.match(t.hausa, /^Wanni Dodo ya zo gari/);
  const ratt = "# He-goat\n\n## English\n\nThis is a story about the he-goat. A story, a story. The\nhe-goat went to the bush ; he sought a new place to clear (as)\nhe was about to make a new home.\n";
  const r = extractNeedles(ratt);
  assert.equal(r.printedTitle, null);
  assert.match(r.english, /^This is a story about the he-goat/);
  assert.equal(r.hausa, null);
});

test("scoreCitation: PASS on a cited page, WARN when elsewhere in range, FAIL when absent", () => {
  assert.equal(scoreCitation({ cited: ["408", "409"], foundPrinted: "408", score: 0.95 }).status, "PASS");
  assert.equal(scoreCitation({ cited: ["408", "409"], foundPrinted: "409", score: 0.95, expectFirst: "408" }).status, "WARN");
  assert.equal(scoreCitation({ cited: ["408", "409"], foundPrinted: "420", score: 0.95 }).status, "FAIL");
  assert.equal(scoreCitation({ cited: ["408"], foundPrinted: "408", score: 0.5 }).status, "FAIL");
  assert.equal(scoreCitation({ cited: [], foundPrinted: "12", score: 0.95 }).status, "UNCITED");
});

import { detectPrintedNumber, inferIndexFromOcr, lastWords } from "../lib/provenance.mjs";

test("detectPrintedNumber reads a folio at the head or foot of a page", () => {
  assert.equal(detectPrintedNumber("HAUSA FOLK-LORE 87 The hyena said that"), "87");
  assert.equal(detectPrintedNumber("The hyena said that he would go home 88"), "88");
  assert.equal(detectPrintedNumber("He gave them 20 cowries and went his way to the town of"), null);
  assert.equal(detectPrintedNumber(""), null);
});

test("inferIndexFromOcr fills leaves that have no readable folio from the local offset", () => {
  // leaf i carries printed i-3; leaf 7 has a garbled folio, leaf 8 has none
  const texts = [];
  for (let i = 0; i < 14; i++) {
    const n = i - 3;
    texts.push(n >= 1 && i !== 7 && i !== 8 ? `head words here ${n}` : "plain words with no number at all here");
  }
  texts[7] = "head words here 99999";
  const idx = inferIndexFromOcr(texts);
  assert.equal(idx[10].printed, "7");
  assert.equal(idx[10].inferred, false);
  assert.equal(idx[8].printed, "5");
  assert.equal(idx[8].inferred, true);
  assert.equal(idx[7].printed, "4");
  assert.equal(idx[1].printed, null);
});

test("lastWords returns the closing words of a text", () => {
  assert.equal(lastWords("one two three four five", 3), "three four five");
});

test("scoreCitation: an uncited tale whose text is not found well is LOW, not UNCITED", () => {
  assert.equal(scoreCitation({ cited: [], foundPrinted: "12", score: 0.4 }).status, "LOW");
  assert.equal(scoreCitation({ cited: [], foundPrinted: "12", score: 0.8 }).status, "UNCITED");
});

// SI-51 / D20: the main telling ends at "That is all."; the variant that follows is editorial.
const BODY = [
  "A certain Dodo came to the town. Then the King chose ten Slaves and gave them to him, he brought his Daughter and married her to him, and he chose a house and gave it to him.",
  "That is all.",
  "A variant of this is the more common, perhaps. Auta burned the house. And when the Boy had come he put on the boots, and they fitted exactly (5), and then he produced Dodo's tail.",
].join("\n\n");
const PAGES = {
  410: "410 HAUSA SUPERSTITIONS Then the King chose ten Slaves and gave them to him, he brought his Daughter and married her to him, and he chose a house and gave it to him. That is all. A variant of this is the more common, perhaps.",
  412: "412 HAUSA SUPERSTITIONS And when the Boy had come he put on the boots, and they fitted exactly (5), and then he produced Dodo's tail.",
};
function endVerdict(needle, cited) {
  let best = null;
  for (const [printed, text] of Object.entries(PAGES)) {
    const r = bestWindow(text, needle);
    if (!best || r.score > best.score) best = { ...r, printed };
  }
  return scoreCitation({ cited, foundPrinted: best.printed, score: best.score });
}

test("mainTellingEnd cuts the variant off at the probe and returns the closing words", () => {
  assert.match(mainTellingEnd(BODY, "That is all."), /gave it to him\. That is all\.$/);
  assert.doesNotMatch(mainTellingEnd(BODY, "That is all."), /tail/);
  // no probe: the whole text, so the last words are the variant's
  assert.match(mainTellingEnd(BODY, null), /produced Dodo's tail\.$/);
  // a probe that is not in the text is an error, not a silent fallback
  assert.throws(() => mainTellingEnd(BODY, "Wannan ya kare"), /mainTellingEndsWith/);
});

test("with the probe, the main telling's end is on the cited p. 410 and passes; the variant end would FAIL", () => {
  assert.equal(endVerdict(mainTellingEnd(BODY, "That is all."), ["408", "409", "410"]).status, "PASS");
  assert.equal(endVerdict(mainTellingEnd(BODY, null), ["408", "409", "410"]).status, "FAIL");
});

test("a genuinely wrong citation still FAILs with the probe", () => {
  assert.equal(endVerdict(mainTellingEnd(BODY, "That is all."), ["408", "409"]).status, "FAIL");
});

// CORP 4.10 (2 Dec 2026): Rattray tales run up to 22 leaves (blank verso leaves between pages), so the
// uncited end-of-tale search needs a wider window than 8 leaves; a stray Hausa line before the English
// (gizo-hippo-elephant, SI-53) needs a start probe like the end probe.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { leafWindow } from "../lib/provenance.mjs";

test("leafWindow lists the start leaf and the leaves after it, clamped to the book", () => {
  assert.deepEqual([...leafWindow(5, 100, 3)], [5, 6, 7, 8]);
  assert.deepEqual([...leafWindow(28, 30, 10)], [28, 29]);
  assert.ok(leafWindow(39, 400, 30).has(61), "he-goat ends 22 leaves after it starts");
});

test("extractNeedles drops stray text before the start probe, and refuses a probe that is not there", () => {
  const md = "# T\n\n## English\n\nkwando hatsi dari, in kawo mata\nThis story is about the spider. Once upon a time there was a famine, on land and in the water.\n";
  assert.match(extractNeedles(md).english, /^kwando/);
  assert.match(extractNeedles(md, 18, "This story is about").english, /^This story is about the spider/);
  assert.throws(() => extractNeedles(md, 18, "Absent words"), /mainTellingStartsWith/);
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const citations = JSON.parse(fs.readFileSync(path.join(root, "scripts/provenance-citations.json"), "utf8"));
const candidateIds = fs.readdirSync(path.join(root, "corpus/candidates")).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
const englishOf = (id) => (fs.readFileSync(path.join(root, "corpus/candidates", `${id}.md`), "utf8").split(/^## English\s*$/m)[1] || "").split(/^## /m)[0];

test("every candidate has an English page citation in provenance-citations.json (SI-52, D31)", () => {
  const missing = candidateIds.filter((id) => !citations[id]?.english?.pages);
  assert.deepEqual(missing, []);
});

test("every mainTellingEndsWith probe is found verbatim in its candidate's English text", () => {
  for (const [id, c] of Object.entries(citations)) {
    if (id.startsWith("_") || !c.english?.mainTellingEndsWith) continue;
    assert.doesNotThrow(() => mainTellingEnd(englishOf(id), c.english.mainTellingEndsWith, 14), id);
  }
});

test("every mainTellingStartsWith probe is found in its candidate's English text", () => {
  for (const [id, c] of Object.entries(citations)) {
    if (id.startsWith("_") || !c.english?.mainTellingStartsWith) continue;
    const md = fs.readFileSync(path.join(root, "corpus/candidates", `${id}.md`), "utf8");
    assert.doesNotThrow(() => extractNeedles(md, 18, c.english.mainTellingStartsWith), id);
  }
});
