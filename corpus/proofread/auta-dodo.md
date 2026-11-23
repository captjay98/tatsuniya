# auta-dodo: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-23 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept.

Sources: Hausa, Tremearne, *Hausa Folk-Tales* (1914), archive id `cu31924026919518`, leaf 166 (printed p. 151) and leaf 167 (p. 152). English, Tremearne, *Hausa Superstitions and Customs* (1913), `cu31924026472278`, leaves 455 (p. 408), 456 (p. 409), 457 (p. 410). All images are above 1000 px wide (1489 to 1530) and sit gitignored in `.cache/scans/<archive id>/leaf-NNNN.jpg`. The 957 px webp copies in `public/scans/auta-dodo/` were not used as evidence.

Proposals per paragraph: `corpus/proofread/auta-dodo.proposals.json` (7 paragraphs, Hausa and English).

## Corrections (every change to the OCR text)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 2 | p. 151, line 4 | `ya 20` | `ya zo` | certain |
| HA 4 | p. 151, line 15 | `Nine ka` | `Ni ne ka` | certain |
| HA 5 | p. 151, lines 22-23 | `a ida. .` | `a gida.` (paragraph ends; OCR also ran para 6 on) | certain |
| HA 6 | p. 151, line 25 | `Ku tafii` | `Ku taffi` | certain |
| HA 6 | p. 151, line 29 | `ya gaDodo` | `ya ga Dodo` | certain |
| HA 7 | p. 152, line 4 | `Aka tafii` | `Aka taffi` | certain |
| EN 1 | p. 408 | `grain-binns (i)` | footnote marker `(1)` | likely |
| EN 6 | p. 409 | `Sa{r)rikiii Karma` | `Sa(r)rikin Karma` (italic) | likely |
| EN 6 | p. 409-410 | `life- 4IO HAUSA SUPERSTITIONS less` | `lifeless`, page break after `life-`; running head is not text | likely |

The OCR file also joins HA paragraphs 5 and 6 into one block; the scan has two (para 6 starts "Sarikin gari da safi", indented).

No other word differs. Print-as-is (kept, not corrected): `che`, `wanni`, `shina`, `barchi`, `kiddi`, `taffi`, `fitta`, `zamma`, `masu-ganga`, `mai-takobi`, `tsofuwa`, the space after an opening “ in some places, and the space before `?` (`wane ni ?`), which the OCR collapses. Running head on p. 152 reads "HAUSA SUPERSTITIONS" in the Hausa book; print as is, not text.

## Unreadable
None.

## Open question for the Hausa reader
HA 7, p. 152, lines 1-2: `mai- | kissa`. The OCR reads `maikissa`. Print hyphenates compounds (`mai-takobi`); this may be `mai-kissa`. Left unchanged.

## Page and line of paragraphs (line numbers count story-body lines from 1 on each page)
| Para | HA | EN |
|---|---|---|
| 1 | p. 151, 1-3 | p. 408 |
| 2 | p. 151, 4-10 | p. 408 to 409 (break after "Who is my equal in this \| town?") |
| 3 | p. 151, 11-14 | p. 409 |
| 4 | p. 151, 15-19 | p. 409 (ends with the bracketed sentence about the tail) |
| 5 | p. 151, 20-23 | p. 409 |
| 6 | p. 151, 24-31 | p. 409 to 410 (break after "life-") |
| 7 | p. 152, 1-8 | p. 410 ("That is all." closes it) |

The Hausa tail sentence about cutting the tail sits in HA 5; its English is the bracketed sentence closing EN 4. The English variant (Barra and Auta) after the rule on p. 410 is a note, not the telling.

## Why no `corpus/clean/auta-dodo.json`
- The clean format (`docs/interfaces.md` section 1.4, `src/lib/compile-tale.js` lines 151-155) requires a `proofread: { by, date, against }` record per paragraph, and the steering allows `by: agent`. The file has no field for "unproofread", and `compile-tale` would accept it as proofread and compile from it. `docs/interfaces.md` line 93 and the steering call `corpus/clean` "the proofread print".
- My remit lets me write only `corpus/proofread/*`, and never `corpus/clean`.
- So the golden file is not written. Someone applies the table above to `corpus/candidates/auta-dodo.md`, after the owner confirms.

## What the owner must do
1. Confirm or reject each row above, with the Hausa reader checking the "likely" rows and the `mai-kissa` question against leaf 166 and 167.
2. Decide whether an agent-checked file may enter `corpus/clean/auta-dodo.json` with `proofread.by: "agent"` (the compiler would then treat it as a compile source), or wait for a human `by`/`date`/`against` record. That record is the owner's to sign (Jamal Ibrahim Umar, in his own shell); I have not signed anything.

Commands run: `node scripts/fetch-scan.mjs --archive cu31924026919518 --leaf 166` (exit 0), `--archive cu31924026472278 --leaf 456` (exit 0). Leaves 455, 457 (cu31924026472278) and 167 (cu31924026919518) were already cached from the earlier task.
