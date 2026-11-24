# cheated-death: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-24 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept. Nothing here edits `corpus/candidates/cheated-death.md`, `corpus/clean` or any tale JSON.

Sources: Hausa, Tremearne, *Hausa Folk-Tales* (1914), archive id `cu31924026919518`, leaves 179 (printed p. 164), 180 (p. 165), 181 (p. 166). English, Tremearne, *Hausa Superstitions and Customs* (1913), `cu31924026472278`, leaves 492 (p. 441), 493 (p. 442), 494 (p. 443), 495 (p. 444), 496 (p. 445), 497 (p. 446). I also fetched and looked at leaf 182 (Hausa p. 167) and leaf 498 (English p. 447) only to see where the tale ends; neither holds any of this tale. All images are above 1000 px wide (1489 to 1530) and sit gitignored in `.cache/scans/<archive id>/leaf-NNNN.jpg`.

Story 96, "The Boy who cheated Death". Proposals per paragraph: `corpus/proofread/cheated-death.proposals.json` (20 Hausa paragraphs, each with its English side, plus the English variant note).

## Confirmed page span
The provenance evidence (`docs/evidence/provenance/cheated-death.json`) cited no page for this tale (all rows UNCITED or LOW). The spans below come from the scans.
- Hausa: starts p. 164 (leaf 179) under the heading "96 THE BOY WHO CHEATED DEATH." and ends p. 166 (leaf 181) at `Sai Sariki ya yi ta kuka danshi ya bata.`; a rule follows, then story 97. Running heads as printed: "HAUSA SUPERSTITIONS" (pp. 164, 166), "HAUSA TEXT" (p. 165). They are not text.
- English: starts on p. 441 (leaf 492) after a variant note that belongs to story 95, under "96 THE BOY who cheated DEATH." It ends on p. 446 (leaf 497) at `So the King mourned the loss of his Son.` A comparative note about a Sierra Leone story (Cronise and Ward, page 292) follows on p. 446. Story 97 opens on p. 447. The provenance "last sentence" row (LOW, 0.44) quoted `...r, and falls dead. THE CANNIBAL KING 447`: that is the end of the note plus the running head of p. 447, not the end of the telling.
- Leaf identity: the image reader returned the English leaves in a batch and not in the order requested. I name each leaf by the printed page number visible on its image and the offset leaf = printed page + 51, which agrees with provenance (leaf 492 = p. 441; leaf 497 = p. 446). I did not re-read any English leaf alone. The four Hausa leaves were also read in one batch; their printed pages (164 to 167) were visible and match leaves 179 to 182.

## Corrections (every change to the OCR text)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 1 | p. 164, line 2 | `Sarikin gari kuwa yana dada.` | `yana da da.` (two words, as in line 1 `Yana da da.`) | certain |
| HA 2 | p. 164, line 10 | `ba ya komowa, Shi Dan Sariki` | `komowa.` full stop, then `Shi` | certain |
| HA 7 | p. 164, lines 38-39 | `Dan MaiKurdi` | `Dan Mai-` at line end, `Kurdi` next line: `Mai-Kurdi` | certain |
| HA 8 | p. 165, lines 5-6 | `Dan Mai-Kurdi yake?` | `ya ke ?` (two words; `?` printed with a space) | certain |
| HA 9 / 10 | p. 165, lines 12-13 | `ya yi nesa, Da ta sare,` in one paragraph | `nesa.` full stop; `Da ta sare` starts a new indented paragraph | certain |
| HA 14 | p. 165, line 35 | `en tafii.` | `en taffi.` | certain |
| HA 16 | p. 166, line 4 | `‘‘Op, mu` | `“Op, mu` (one double opening quote, no space) | certain |
| EN 2 | p. 442 top | `442 HAUSA SUPERSTITIONS` inside `said to the ... Rich Man's Son` | running head; remove, rejoin | certain |
| EN 3 | p. 442, line 8 | `(i)` | `(1)` footnote marker (old-style figure) | likely |
| EN 7 | p. 443, line 10 | `for him," When they had cooked` | `for him." When` (full stop) | certain |
| EN 10 | p. 444 top | `444 HAUSA SUPERSTITIONS` inside `I must ... go and get the hoe` | running head; remove, rejoin | certain |
| EN 17 | p. 446 top | `446 HAUSA SUPERSTITIONS` after `my Father's door (7).` | running head; remove | certain |
| EN 3, 2, 11, 16 | p. 442 lines 5, 11; p. 444 line 8; p. 445 line 14 | `con- tinued`, `re- mains`, `ex- claimed`, `wel- come` | line-end hyphenation of `continued`, `remains`, `exclaimed`, `welcome`; layout, joined | certain |
| EN note | p. 446, lines 27-33 | `country — which`, `valley — and`, `Dog — ^which`, `pusson " — on` | `country—which`, `valley—and`, `Dog—which`, `pusson ”—on` (unspaced dashes; the `^` is a speck) | certain |
| EN note | end | `THE CANNIBAL KING 447` after `falls dead.` | running head of p. 447; remove | certain |

Counts: Hausa paragraphs, OCR 19, scan 20 (OCR paragraph 9 merges scan paragraphs 9 and 10). Hausa corrections: 7 rows (HA 1, 2, 7, 8, 9/10 split, 14, 16). English: 20 paragraphs plus the variant note, none split or merged by the OCR; 6 correction rows, plus one layout row (4 hyphen joins) and the end-of-note head. The Hausa and English paragraphs are paired by content in the JSON (`en` object); the divisions differ, so a pair is not always line for line (HA 10 carries the end of EN 10 and its last sentence on p. 444).

Print-as-is (kept, not corrected): `che`, `chi`, `chikka`, `achikkin`, `chikkin`, `taffi`, `taffiya`, `fitto`, `kussa`, `kasshe`, `zamma`, `wanni`, `Yanna` (p. 164, line 30, against `Yana` elsewhere), `Sa ya karba` (p. 164, line 29, `Sa` against `Sai`), `hainya`, `za'ayanke`, `awurin`, `wuchiyan`/`wuchiya`, `En` and `en` for the same word, `Sarikin`/`Sariki`/`Sariki` capitals; the spaces inside the print's quotation marks (`“ To`, `“ A`, `“ Enna`) which the OCR renders unevenly; `ya ke ?` and `zaka ?` with a printed space before `?`. English: `[If you are as fine a Man as you think),` (opening square bracket, closing round bracket, as printed); `the Rago "(5)` with no space; `morrow‘s` (the apostrophe prints as an opening quote); `(7).` closes a speech with no closing quote; the translator's brackets `[there was none, for]`, `[remounted his Horse, and]`, `[when he had escaped]` belong to the telling.

## Unreadable
None.

## Open questions for the Hausa reader
1. HA 1, p. 164, lines 1-2: `Yana da da. Sarikin gari kuwa yana da da.` The OCR had `dada` in the second sentence; I read `da da` (has a son) in both from the scan. Confirm the word division.
2. HA 5, p. 164, line 29: `Sa ya karba, ya taffi.` and HA 6, line 30: `Yanna taffiya`. Misprints in the print (`Sa` for `Sai`, `Yanna` for `Yana`)? Kept as printed; the reader decides what the modern spelling does with them.
3. Words that need a note: `kujira` (English "stool"), `masaba` ("hammer"), `dundurusu` ("hoe"), `kayan itache` ("bundle of wood"), `zabira` ("haversack"), `kaimi` (HA 8), `haniniya` ("neighed, the neighing"), `sukuwa`, `fage`, `zaure`, `Op` (HA 16).
4. HA 13, p. 165, lines 27-28: `en gaskiya ne sai ka zo ka je gidan rago`. English "if you are not afraid, go to the house of the Rago". Is the sense in the Hausa a dare? Print kept.
5. `rago` is printed `rago` in the middle of a line and `Rago` at the start of a sentence in the Hausa (HA 15 to 16), and `the Rago` in the English with footnote (5). Is it a title, a word for a ram, or a name? The footnote text was not found (see 7).
6. HA 9 / 10: the OCR ran two paragraphs together; I split them on the scan's indent. The reader should say whether the split is right for the telling (the English keeps one paragraph, EN 9 and 10 break at "closed the road" on p. 444 for the hammer, not at the axe).
7. Footnotes: the English markers (1) to (9) are printed on pp. 442 to 446, but no footnote text is printed at the foot of those pages as scanned. Where the notes sit was not checked (not on pp. 441 to 447).
8. `Kariya ne` (said by Death, by the king's son and by the Rago's man) is rendered "It cannot be true" and "That is a lie" in the English. Confirm it is one phrase.

## Page and line of paragraphs (story-body lines from 1 on each page, counted by eye from the image; the first page counts below the story heading; treat as plus or minus one)
| Para | HA | EN |
|---|---|---|
| 1 | p. 164, 1-8 | p. 441, 1-11 |
| 2 | p. 164, 9-13 | p. 441, 12-14 and p. 442, 1-5 (break after `said to the`) |
| 3 | p. 164, 14-21 | p. 442, 6-16 |
| 4 | p. 164, 22-25 | p. 442, 17-23 |
| 5 | p. 164, 26-29 | p. 442, 24-29 |
| 6 | p. 164, 30-34 | p. 442, 30-34 and p. 443, 1-2 (break after `it will`) |
| 7 | p. 164, 35-40 and p. 165, 1-2 (break after `suka`) | p. 443, 3-13 |
| 8 | p. 165, 3-7 | p. 443, 14-21 |
| 9 | p. 165, 8-12 | p. 443, 22-29 |
| 10 | p. 165, 13-16 | p. 443, 30-34 and p. 444, 1-2 (break after `I must`) |
| 11 | p. 165, 17-20 | p. 444, 3-9 |
| 12 | p. 165, 21-24 | p. 444, 10-16 |
| 13 | p. 165, 25-30 | p. 444, 17-25 |
| 14 | p. 165, 31-35 | p. 444, 26-33 |
| 15 | p. 165, 36-42 | p. 444, 34 and p. 445, 1-11 (break after `he`) |
| 16 | p. 165, 43 and p. 166, 1-10 (break after `Da ya`) | p. 445, 12-27 |
| 17 | p. 166, 11-14 | p. 445, 28-34 |
| 18 | p. 166, 15-28 | p. 446, 1-20 |
| 19 | p. 166, 29-30 | p. 446, 21-23 |
| 20 | p. 166, 31 | p. 446, 24 |
| Variant note | none | p. 446, 25-35; not part of the telling (Cronise and Ward) |

## Not done
- `corpus/clean/cheated-death.json` is not written (outside my remit). Someone applies the table above to `corpus/candidates/cheated-death.md` after the owner confirms.
- Nothing is signed. A Hausa reader must still check every "likely" row (EN 3 `(1)`) and the questions above. The page images were read by an agent, not by a Hausa speaker; I made no pixel crop, only page and line ranges.
- Not checked: the foot of Hausa p. 166 (story 97) and p. 441 above the story heading (story 95 note); neither is this tale. The steering files `orthography-and-provenance` and `domain-sources-and-orthography` and the lessons file were taken from the session context, not re-opened as files.

Commands run: `node scripts/fetch-scan.mjs --archive cu31924026919518 --leaf 179`, `180`, `181`, `182` (each printed the cache path; the Hausa loop's `echo exit` line printed 0 each time, the English loop's exit codes were not captured); `--archive cu31924026472278 --leaf 492` to `498` (each printed the cache path). The proposals JSON was not machine-validated: my shell is limited to `fetch-scan.mjs` and the editor has no JSON language server.
