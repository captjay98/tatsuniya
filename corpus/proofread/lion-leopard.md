# lion-leopard: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-24 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept.

Source (Hausa and English, same book): Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), vol. 2, archive id `hausafolklorecus02rattuoft`, story No. 22, "Animal Stories". Leaves read: 15 (Ajami facsimile, looked at, not transcribed), 16 (printed p. 10), 17 (printed p. 12). All three images are 2254 px wide, gitignored in `.cache/scans/hausafolklorecus02rattuoft/leaf-00NN.jpg`.

Proposals per paragraph: `corpus/proofread/lion-leopard.proposals.json` (4 paragraphs, Hausa and English side by side).

## Confirmed page span
- Hausa and English both start on p. 10 (leaf 16), under the running head "ANIMAL STORIES. No. 22" and the heading "No. 22. Wanan tatsuniar zaki che da damisa." The Hausa block (11 lines) is printed first, a rule follows, then the English (13 lines).
- Both continue on p. 12 (leaf 17): Hausa lines 1-10, rule, English lines 1-12. The story ends there with "Kungurus kan kusu." / "Off with the rat's head." The story closes on p. 12 with the closing formula; no later leaf was opened.
- The story text runs from p. 10 straight to p. 12 with no gap in the sentences (p. 10 ends `...ba ki raba su.'` / `...do not separate them.'`; p. 12 begins `Sai ta kyale...` / `But she paid no attention...`). The Ajami facsimile is leaf 15, before p. 10 in the scan order. Whether it is printed as p. 11 or is an unnumbered plate was not established (leaf 18 and p. 11 were not looked at). The span "pp. 10-12" in the provenance evidence is confirmed for the Roman text.

## Corrections (every change to the OCR text)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 1 | p. 10, title line | `tatsunlar` | `tatsuniar` (i with a length mark) | certain |
| HA 1 | p. 10, line 3 | `3 ya kashe` | `2 ya kashe` (footnote marker 2) | certain |
| HA 1 | p. 10, after line 11 | `»• -~/>/«/^ yT` | nothing; OCR noise, remove | certain |
| HA 1 | p. 10, lines 9-10 | `ta-na` / `-ganin` | one word `ta-na-ganin` split at the line end; hyphens are print | certain |
| HA 2 | p. 12, lines 2-3 | `ko-` / `-mo` | `komo` split at the line end; rejoin | certain |
| HA 3 | p. 12, line 4 | `damisa ban` | `damisa bari` | certain |
| HA 3 / EN 3 | foot of the candidate's Hausa block | `'Lion, leave off! leopard, leave off!` | this is the English chant line 1 (p. 12, EN line 4); misplaced into the Hausa block, missing from the English chant | certain |
| HA 4 | p. 12, lines 7-8 | `kwa-` / `-shi` | `kwashi` split at the line end; rejoin | certain |
| EN 1 | p. 10, after line 13 | `• ^IS* 1^ A^ ^` | nothing; OCR noise, remove | certain |
| EN 2 | p. 12, line 2 | `said, 4 You, hyena` | `said, ' You, hyena` (opening quote read as 4) | certain |
| EN 4 | p. 12, line 11 | `ran off, That is all` | `ran off. That is all` | certain |

No other word differs in either language. The Hausa paragraph count in the candidate is not marked (the print has no indents); the four paragraphs below follow the print's own breaks: narrative, the bush fowl's speech ends p. 10; narrative p. 12; the chant set apart; the ending.

Print-as-is (kept, not corrected): `che`, `chi`, `wuchewa`, `itache`, `mahaukachi`, `kokua`, `tafia` (p. 12, line 1; against `tafi` elsewhere), `kuma` (p. 12; the OCR has `kuma`), the hyphenated verb forms `su-ka-gamu`, `shi-na-bidan`, `shi-na-chi`, `su-na-kokua`, `ta-na-wuchewa`, `ki-na-gani`; the space before `?` in `mahaukachi ? '` and before `;` in `to them ;`; the translator's brackets `(when)`, `(and)`, `(it)`, `(by the tune)`, `(with the song)`, `(sang)`, which belong to the printed English; the single-quote marks.

## The chant (kind: chant)
- Hausa, p. 12, lines 4-5: `' Zaki bari, damisa bari, fadanku na mainya, wa shi ke shiga, / sai wawa, sai mahaukachi ? '` The first line is set full width; the second is centred on its own line. It is introduced by `ta che,` (p. 12, line 3).
- English, p. 12, lines 4-7, set as four verse lines, indented, introduced by `said, (sang)`: `' Lion, leave off! leopard, leave off! / Your fighting is the quarrelling of the mighty ones, / Who is going to mix himself up in it / Except a fool, except a madman ? '`
- The English says the hyena sang it and that the lion was "tickled (by the tune)", but no tune is printed. The Hausa line break and the English four-line setting differ; both kept.

## Unreadable
None.

## Open questions for the Hausa reader
1. Length marks. The print marks long vowels with macrons (`zāki`, `dāmisa`, `kōmō`, `kūra`, `nīsa`, `dādi`, `kwāshi`, `wāwa`, `kūsu`, `tsāwa`, `tātsunīar`). The OCR drops them all and my `proposed` text does not add them. `domain-sources-and-orthography` says the print has no length marks; this book does. This needs an owner decision (and a line in `docs/spec-issues.md`): keep them in `colonial1913` or not. Not recorded there by me.
2. `kura` is translated "hyena" and `fakara` "bush fowl" (p. 10, HA line 9, EN line 10). The reader should confirm both, and whether `kura` agrees with the feminine `ta` while the English uses "he" then "she" for the hyena (EN p. 10 line 9 "He was scuttling past"; line 11 "she saw the hyena").
3. `kungurus kan kusu` (p. 12, HA lines 9-10) is translated "Off with the rat's head." Is it a closing formula, and is `kusu` "rat"? Word note only; print kept.
4. `ta tafi shi-na-bidan wani` / `ya tafi shi-na-bidan wani` (p. 10, line 3): `shi-na-bidan` is the print's compound; the reader should settle word division before any modern spelling.
5. `ta-na-wuchewa da hamzari` (p. 10, line 8) is "scuttling past"; `hamzari` as a word note.
6. Pronouns: Hausa uses `ya` for the leopard (`damisa ya tafo`, line 4) and `ta` for the hyena. Kept as printed.
7. `Ashe fakara ta-na bisa itache` (p. 10, line 9): `ashe` ("now/it turned out") is left untranslated in the English. Kept; the reader may want a word note.
8. Footnote markers 1 to 8 stand in the Hausa text (`1` before `Gatanan`, `2` before `ya kashe`, `3` before `ta-na-ganin`, `4` before `kyale`, `5` before `tafia`, `6` before `kwashi`, `7` before `kura`, `8` before `Kungurus`). No footnote text appears at the foot of p. 10 or p. 12 as scanned; where the notes are printed was not checked. The candidate keeps the digits in the text.
9. The English `(sang)` and the printed `A story, a story. Let it go. Let it come.` render `Gatanan, gatanan, ta je, ta komo` (the opening formula); that is the print's own, not the product's `tsinke` ritual.

## Page and line of paragraphs (story-body lines from 1 on each page; the title/heading is not counted)
| Para | HA | EN |
|---|---|---|
| 1 | p. 10, 1-11 | p. 10, 1-13 |
| 2 | p. 12, 1-3 | p. 12, 1-3 |
| 3 (chant) | p. 12, 4-5 | p. 12, 4-7 |
| 4 | p. 12, 6-10 | p. 12, 8-12 |

## Not done
- `corpus/clean/lion-leopard.json` is not written (outside my remit). Someone applies the table above to `corpus/candidates/lion-leopard.md` after the owner confirms.
- The Ajami leaf (15) is not transcribed.
- Nothing is signed. A Hausa reader must still check the open questions above. No row is "likely" or "unreadable"; all text rows are "certain" against the scan, which is a statement about my reading of the image only.

Commands run: `node scripts/fetch-scan.mjs --archive hausafolklorecus02rattuoft --leaf 15` (exit 0), `--leaf 16` (exit 0), `--leaf 17` (exit 0).
