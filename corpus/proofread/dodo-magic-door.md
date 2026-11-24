# dodo-magic-door: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-24 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept.

Sources: Hausa, Tremearne, *Hausa Folk-Tales* (1914), archive id `cu31924026919518`, leaf 78 (printed p. 63) and leaf 79 (p. 64). English, Tremearne, *Hausa Superstitions and Customs* (1913), `cu31924026472278`, leaves 246 (p. 209), 247 (p. 210), 248 (p. 211), 249 (p. 212). All six images are above 1000 px wide (1489 to 1530) and sit gitignored in `.cache/scans/<archive id>/leaf-NNNN.jpg`.

Story 14, "Dodo, the Robber, and the Magic Door". Proposals per paragraph: `corpus/proofread/dodo-magic-door.proposals.json` (5 Hausa paragraphs, each with its English side, plus the English variant note).

## Confirmed page span
- Hausa: starts p. 63 (leaf 78) under the heading "14 DODO, THE ROBBER, AND THE MAGIC DOOR" and **runs onto p. 64** (leaf 79) for nine lines, ending `zo ya chi.` Story 15 begins lower on p. 64. The provenance evidence gave only the start (p. 63, leaf 78); the end page is p. 64. The p. 64 running head reads "HAUSA SUPERSTITIONS" in this 1914 volume; that is as printed and is not text.
- English: starts at the foot of p. 209 (leaf 246, three lines) and ends p. 212 (leaf 249) at "and then Dodo ate it." A comparative note about a variant follows (p. 212), then story 15. The top of p. 209 holds the end of story 13 and a note; neither belongs to this tale. Fig. 53 (a decorated gourd) sits mid-page on p. 211.
- Leaf identity: I re-read leaf 246 alone and it shows printed p. 209. Leaves 247 and 248 were read in one batch with 246 and 249; I name them by the printed page numbers visible on the images (p. 210, p. 211). I did not re-read 247 and 248 singly.

## Corrections (every change to the OCR text)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 2 | p. 63, line 8 | `‘Na zona` | `“Na zona` (double opening quote) | certain |
| HA 3 | p. 63, line 18 | `tafii` | `taffi` | certain |
| HA 3 | p. 63, line 21 | `‘kashi` | `kashi`, no opening quote; a speck in the margin | likely |
| HA 5 | p. 64, line 5 | `‘“ Ma-haukachin` | `“Ma-haukachin` | certain |
| EN 1 | p. 209, foot | `14` after "brought her to" | printer's signature mark, not text; remove | certain |
| EN 1, 3, 6 | p. 210 top, p. 211 top, p. 212 top | running heads `210 HAUSA SUPERSTITIONS`, `THE MAGIC DOOR 211`, `212 HAUSA SUPERSTITIONS` inside the text | not text; remove, rejoin paragraph | certain |
| EN 2 | p. 210, line 5 | `(i)` | `(1)`, footnote marker (old-style figure) | likely |
| EN 2 | p. 210, lines 9-10 | `' ' What has brought you here?"` | one opening double quote | certain |
| EN 2 | p. 210, line 19 | `have' you` | `have you`; a speck above the line | likely |
| EN 4 | p. 211, line 7 | `Zir\a Gumgum` | `Zirka Gumgum` (italic) | certain |
| EN 4 | p. 211, between lines 8-9 | `Fig. 53. — Decorated gourd, pattern in relief in brown.` inside "and the ... door opened" | figure caption, not text; remove | certain |
| Note | p. 212, note line 1 | `ii, i6` | `ii, 16` | certain |
| Note | p. 212, last line | `F.-E. 24` | `F.-L. 24` (last letter damaged) | likely |

Hausa paragraph count: the OCR has 5 and the scan has 5 (indents at p. 63 lines 1, 4, 16, 24 and p. 64 line 5). Paragraph 4 crosses the page break, joined by the hyphen at `gum- | gum`; the OCR already joins it as `gumgum`. English: 6 paragraphs plus the variant note, none split by the OCR except at the running heads above. HA 3 pairs with EN 3 and 4; the other Hausa paragraphs pair one to one.

Print-as-is (kept, not corrected): `che`, `chi`, `chin`, `mache`, `taffi`, `fitta`, `futa`, `gammu`, `wanni`, `zashi`, `shina`, `kasshe`, `dagga`, `chan`, `kiyafe`, `kiyafu`, `wankai ketare`, `En ka`; the spaces inside quotation marks (`“ Mi`, `“ Zirka`, `“ Ambashira`); `Am- | bashira` at a line end, joined by the OCR; `spat*` with the asterisk and `(3)`; the printed English `jambed`, `binn`, `boles`. The bracketed `[the Girl followed, and when she had arrived]`, `[I can smell one]` and `[knew this, and they]` are the translator's own brackets and belong to the telling.

## Unreadable
None.

## Open questions for the Hausa reader
1. HA 1, p. 63, line 1: `a dauji`. English "looking for People to eat". The reader should say what `dauji` means here (word note; print kept).
2. HA 2, p. 63, line 7: `sai yan ta che`. English "the Sister said". Is `yan` a word, a form of `yar`, or a different division? Print kept.
3. HA 3, p. 63, line 21: `ya kama turaba, ya bi sawunsu`. English "he went off along the road, and followed their footprints"; `kama turaba` has no clear English. Word note for the reader.
4. HA 3, p. 63, lines 22-23: `ya tsaya wankai ketare`. English "stopped on his side of the river". Settle word division (`wankai`, `ketare`) before any modern spelling.
5. HA 5, p. 64, line 8: `ya kiyafe namanshi ... naman ya kiyafu`. English "stuck his body on a spit ... the flesh was cooked". The reader should confirm the sense of `kiyafe`/`kiyafu`.
6. HA 2, p. 63, lines 5-6: `dumankai` and `duma`. English "creeping-gourd" and "gourd". Word note.
7. Footnotes: the English markers (1) to (4) are printed, but the footnote texts are not at the foot of pp. 210 or 211 as scanned. Where they sit was not checked.
8. EN note: `F.-L. 24` (likely). The abbreviation is Tremearne's; a reader or the volume's list of abbreviations should confirm it. This belongs to the note, not the telling.

## Page and line of paragraphs (story-body lines from 1 on each page; the count starts below the story heading on the first page)
| Para | HA | EN |
|---|---|---|
| 1 | p. 63, 1-3 | p. 209, 1-3 to p. 210, 1-2 (break after "brought her to") |
| 2 | p. 63, 4-15 | p. 210, 3-23 |
| 3 | p. 63, 16-23 | p. 210, 24-34 and p. 211, 1-2 (two English paragraphs; break after "they had") |
| 4 | p. 63, 24-26 to p. 64, 1-4 (break after `gum- | gum`) | p. 211, 3-14 (Fig. 53 between lines 8 and 9) |
| 5 | p. 64, 5-9 | p. 211, 15-17 to p. 212, 1-4 (break after "did not give") |
| Variant note | none | p. 212, 5-20; not part of the telling |

## Not done
- `corpus/clean/dodo-magic-door.json` is not written (outside my remit). Someone applies the table above to `corpus/candidates/dodo-magic-door.md` after the owner confirms.
- Nothing is signed. A Hausa reader must still check the "likely" rows and the questions above.
- Not checked: the Hausa p. 63 top (end of story 13) and p. 64 foot (story 15), which are not this tale.

Commands run: `node scripts/fetch-scan.mjs --archive cu31924026472278 --leaf 246` (exit 0), `--leaf 247`, `--leaf 248`, `--leaf 249` (each exit 0); `--archive cu31924026919518 --leaf 78` (exit 0), `--leaf 79` (exit 0). `jq '.paragraphs|length'` on the proposals file was run to check it parses.
