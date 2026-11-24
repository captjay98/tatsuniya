# water-of-ladi: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-24 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept.

Source: Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), vol. 2, No. 23, "Wanan tātsuniar ruan Lādi", told by Malam Shaihu. Archive id `hausafolklorecus02rattuoft`. Each printed page has the Romanised Hausa above a rule and the English below it, facing a page of Ajami (not transcribed, not compared). Proposals per paragraph: `corpus/proofread/water-of-ladi.proposals.json` (one heading row plus 6 page blocks, each with its English side, and a `refrains` list).

## Confirmed page span
- Printed pp. 14, 16, 18, 20, 22, 24 (Hausa and English on each), leaves 19, 21, 23, 25, 27, 29. The Ajami faces them on leaves 20, 22, 24, 26, 28. The tale starts under the heading "No. 23." on p. 14 and ends on p. 24 ("kan kūsu." and "with the rat's head."); the rest of p. 24 is blank.
- This closes the LOW row in `docs/evidence/provenance/water-of-ladi.json` (last sentence "best 0.43 on printed p. 18, leaf 23"): the last sentence is on p. 24, leaf 29.
- Leaf identity: leaves 19 and 29 were read singly and show printed pp. 14 and 24. Leaves 21, 23, 25 and 27 were read in pairs with an Ajami leaf; I name them by the printed page number on each image (pp. 16, 18, 20, 22). The pairing order of images in a batch was not reliable, so the leaf for pp. 16-22 is inferred from strict alternation, which the provenance file agrees with (leaf 19 = p. 14, leaf 23 = p. 18). I did not re-read 21, 25 and 27 singly.
- All images are 2216 or 2254 px wide, gitignored in `.cache/scans/hausafolklorecus02rattuoft/leaf-NNNN.jpg`.
- Footnotes: the Hausa carries markers 1 to 16, but no footnote text is on pp. 14-24. Where the notes are printed was not checked. Leaf 30 was fetched and not read.

## Length marks (owner decision, not a correction)
This print marks long vowels with macrons throughout (`tātsuniar`, `dāji`, `bīū`, `tōshe`, `bākin`, `kōfa`, `Māgira`, `būde`, `gīwar`, `kūra`, `zāki`, `kōmō`, `rāme`, `nāmun`, `Lādi`, `yā kafē`, `kūsu`). The OCR drops them all. As in `corpus/proofread/lion-leopard.md` (question 1), `proposed` does not add them back; the `refrains` block in the proposals file is the one place that quotes them as printed. `domain-sources-and-orthography` says the print has no length marks; that holds for Tremearne, not this Rattray volume. The owner decides whether `colonial1913` keeps them (and logs it in `docs/spec-issues.md`; I cannot write there).

## Corrections (every change to the OCR text; HA = Hausa, EN = English; lines counted from 1 on each page below the running head)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 1 | p. 14, title | `tatsuniar man Ladi` | `tātsuniar ruan Lādi` (`man` → `ruan`) | certain |
| HA 2 | p. 14, 1 | `mahalbi l ya` | `mahalbi ¹ ya` (footnote marker 1) | certain |
| HA 2 | p. 14, 2 | `bm.` | `bīū.` (→ `biu.`) | certain |
| HA 2 | p. 14, 6-7 | two lines missing | `Māgira, būde mani kōfa in shiga Māgira, / būde mani kofa in shiga, in fita, gīwar gari.’` (the OCR put them at EN candidate lines 10-11, with `glwar`) | certain |
| HA 2 | p. 14, 9 | `3kura` | `³ kūra` (marker, then word) | certain |
| HA 2 | p. 14, 11 | line missing | `kōfa in shiga Mājia, būde mani kōfa in shiga,` (leaked to EN candidate line 12) | certain |
| HA 3 | p. 16, top | `$&H$y` | noise from the Ajami leaf; remove | certain |
| HA 3 | p. 16, 3-5 | `Fa-` then `giwar gari.'` | `Fā- / -tsimatan, Māgira, būde mani kōfa in shiga / Māgira, būde mani kōfa in shiga, in fita,` (two lines restored, split joined as `Fatsimatan`; leaked to EN candidate lines 28-29) | certain |
| HA 3 | p. 16, 11 | line missing | `Māgira, būde mani kōfa in shiga, in fita,` (leaked to EN candidate line 30) | certain |
| HA 3 | p. 16, foot | `•` and `'/ -` | noise; remove | certain |
| HA 4 | p. 18, 6-7 | `na- / -mun` | `nā- / -mun`, joined `namun` | certain |
| HA 4 | p. 18, 12 | `Zaa ni man Ladi` | `Zaa ni ruan Lādi` | certain |
| HA 5 | p. 20, 2 | `chlawa` | `chīawa` (→ `chiawa`) | certain |
| HA 5 | p. 20, 2 | `Hab 1` | `Hab !` | certain |
| HA 5 | p. 20, 6 | `4 Ke bauna` | `‘ Ke bauna` (quote read as 4) | certain |
| HA 5 | p. 20, 7 | `4 Ruan` | `‘ Ruan` | certain |
| HA 5 | p. 20, 8 | `4 Hab` | `‘ Hab` | certain |
| HA 5 | p. 20, 12-13 | `su-na- / -haki` | joined `su-na-haki` | certain |
| HA 5 | p. 20, after 13 | seven noise lines (candidate 148-154) | Ajami-leaf noise; remove | certain |
| HA 6 | p. 22, 3 | `ta sha ma.` | `ta sha rua.` | certain |
| HA 6 | p. 22, 5 | `ba ki man Ladi` | `ba ki ruan Lādi` | certain |
| HA 6 | p. 22, 7 | `ta blu` | `ta bīū` (→ `biu`) | certain |
| HA 6 | p. 22, 10 | `13ribibi` | `¹³ ribibi` | certain |
| HA 6 | p. 22, 11 | `shan ma,` | `shan rua,` | certain |
| HA 6 | p. 22, 12-13 | `ya- / -ro` | `yā- / -rō`, joined `yaro` | certain |
| HA 6 | p. 22, foot | `&Sffii^£SffifouJ` | noise; remove | certain |
| HA 7 | p. 24, 1 | `ya yi uta kwasa` | `ya yi ¹⁴ ta kwāsa` (marker 14 read as `u`) | certain |
| EN 2 | p. 14, top | three Hausa lines (candidate 10-12) | not on the English; they are HA p. 14 lines 6, 7, 11; remove | certain |
| EN 2 | p. 14, 7 | `4 Fatsimata` | `‘ Fatsimata` | certain |
| EN 2 | p. 14, 14 | `je town.1` | `je town.’` | certain |
| EN 3 | p. 16, top | three Hausa lines (candidate 28-30) | not on the English; they are HA p. 16 lines 4, 5, 11; remove | certain |
| EN 4 | p. 18, 6 | `did,1` | `did,’` | certain |
| EN 4 | p. 18, 14 | `replied, * I am` | `replied, ‘ I am` | certain |
| EN 5 | p. 20, 2 | `Ladi.1` | `Ladi.’` | certain |
| EN 5 | p. 20, 3 | `saying, * Hab` | `saying, ‘ Hab` | certain |
| EN 5 | p. 20, 7 | `4 You, bush- cow,` | `‘ You, bush-cow,` | certain |
| EN 5 | p. 20, 8 | `4 1 am going` | `‘ I am going` | certain |
| EN 5 | p. 20, after 17 | `fcH*Mfttt^i^&^£`, `l^u^^^i^i^` | noise; remove | certain |
| EN 6 | p. 22, 3 | `said, * You, hyena` | `said, ‘ You, hyena` | certain |
| EN 6 | p. 22, after 15 | `— « A»` | noise; remove | certain |

Count: 40 rows (27 Hausa, 13 English). Of these, 8 remove OCR noise or leaked lines, 3 join a line split, 4 restore missing Hausa lines (6 lines in all; the p. 16 lines 3-5 row also joins `Fā- / -tsimatan`), and 25 fix a character or a word. No row is "likely" or "unreadable".

Print-as-is (kept, not corrected): the stray `che.` set alone under the title (p. 14, h3); `kofa` without macron on p. 14 line 7 beside `kōfa`; `būje` and `Majia`/`Mājia` and `gīwa gai` in the hyena's first call; the brother's call on p. 16 line 10 with no `in shiga` after the first `kōfa`; `kūra,’ Sai` (p. 16, 1); `ta na hāki` without hyphens (p. 20, 4) beside `su-na-hāki`; `yā kafe` (p. 18) and `yā kafē` (pp. 20, 22); `yuan Yādi` (p. 22, 4); `ma chi` without hyphen (p. 22, 4) beside `ma-chi`; `kanwata` (p. 22, 5) beside `kanwana`; `su ka tākē` without hyphens (p. 22, 11); `chīawa`, `tunbi`, `tanbaya`, `hamzari`, `ribibi`, `bulbule`, `alāgidigūa`, `gayā`, `Kungurus kan kūsu`. In the English: `open je door`, `Open de door`, `of je town` (p. 14), `the yater of Yadi` (p. 22), `has dried` (p. 20) beside `has dried up`; the translator's own parentheses `(and)`, `(him)`, `(to one)`, `(he repeated the words)`, `(the hunter)`, `(there was so much)` belong to the telling. The spaces after opening quotes (`‘ Fātsimatan`, `ki ? ’`) are the print's.

## Unreadable
None. Every word on pp. 14-24 is legible on the images. The quote before `⁴ Fājimata` (p. 14, 10) is a damaged mark that reads as `:` or `‘`; the OCR's `'` is kept.

## Sung refrain and repeated calls (verbatim as printed, macrons kept; `/` is a line break)
1. The brother's call, p. 14, lines 5-7: `‘ Fātsimatan, Fātsimatan, / Māgira, būde mani kōfa in shiga Māgira, / būde mani kofa in shiga, in fita, gīwar gari.’`
2. The hyena's first call, p. 14, lines 10-12: `‘ ⁴ Fājimata, Fājimata, Majia, būje mani / kōfa in shiga Mājia, būde mani kōfa in shiga, / gīwa gai.’`
3. The hyena after the lion's medicine, p. 16, lines 3-6: `‘ Fātsimatan, Fā- / -tsimatan, Māgira, būde mani kōfa in shiga / Māgira, būde mani kōfa in shiga, in fita, / gīwar gari.’`
4. The brother's unanswered call, p. 16, lines 10-12: `‘ Fātsimatan, Fātsimatan, Māgira, būde mani kōfa / Māgira, būde mani kōfa in shiga, in fita, / gīwar gari.’`
5. The exchange at the pool, p. 18 line 11 to p. 20 line 1, repeated for the bush-cow (p. 20, 6-8) and the hyena (p. 22, 3-5): `‘ Ke gīwa ina zaa ki ? ’ Ta che, / ‘ Zaa ni ruan Lādi.’ Sai ya che, ‘ Ruan Lādi ¹⁰ yā kafe. / ¹¹ Daa kin ba ni ma-chi kanwana, daa nā ba ki ruan Lādi.’`

The pages do not say the call is sung; whether a beat is `isChant` is for the tale compiler and the Hausa reader.

## Open questions for the Hausa reader
1. p. 14, h3: `che.` stands alone under the title `Wanan tātsuniar ruan Lādi.` Is it part of the title line (a printer's slip), or the start of something? Kept as printed; the compiler should not put it in a beat without your word.
2. Length marks: keep the macrons in `colonial1913` or not (owner decision; see above).
3. The hyena's speech: Hausa `Fājimata ... Majia, būje ... gīwa gai` (p. 14) and `yuan Yādi` (p. 22); the English mirrors it (`open je door`, `de door`, `je town`, `yater of Yadi`). Is this the hyena's lisp told in sound (`yamin bāki`, p. 16, 3, English "medicine for curing a lisp")? If so, these spellings are the telling and the modern Boko must keep the mispronunciation, not correct it.
4. `Fātsimatan` (Hausa) against `Fatsimata` (English), and `Māgira`. Is `Fātsimatan` a name (a form of Fatsimata/Fatima) with a suffix, and what is `Māgira`? Word notes; print kept.
5. `gīwar gari` ("the elephant of the town"), as a praise name in the call. Confirm the sense for the word note.
6. `bīū` (two), `yā kafe`/`yā kafē` (has dried up), `chīawa` (grass), `tunbi` (stomach), `alāgidigūa` (waist-beads), `kwālfe` (scooped up), `hamzari` (great haste), `ribibi` (rush), `bulbule` (poured out), `zaabura` (sprang), `gayā` (summoned help), `Kungurus kan kūsu` ("Off with the rat's head", closing formula). These are glossed only by the English; confirm each before a word note says more than `unverified`.
7. `kanwata` (p. 22, 5) beside `kanwana` everywhere else: a variant the teller used, or a printer's slip? Kept as printed.
8. Footnotes 1 to 16: their text is not on pp. 14-24. Where Rattray printed them was not checked; they are apparatus, not the telling.

## Page and line of paragraphs
| Para | HA | EN |
|---|---|---|
| 1 (heading) | p. 14, h1 `No. 23.`, h2 title, h3 `che.` | none |
| 2 | p. 14, 1-12 (ends `nā san ki`) | p. 14, 1-15 (ends `known / you,`) |
| 3 | p. 16, 1-13 (page break mid-sentence: `nā san ki / ke che kūra`) | p. 16, 1-11 |
| 4 | p. 18, 1-12 (break: `amsa ba, / har sau uku`) | p. 18, 1-15 |
| 5 | p. 20, 1-13 (break: `yā kafe. / ¹¹ Daa kin`) | p. 20, 1-17 |
| 6 | p. 22, 1-13 (break: `Sauran / garken kūra`) | p. 22, 1-15 (break: `There remained / the house of the hyena`) |
| 7 | p. 24, 1-4 (break: `su-ka-wātse ; / ya yi ¹⁴ ta`) | p. 24, 1-4 |

The Hausa print has no paragraph indents, so a "paragraph" here is one page's block; the compiler splits beats from these. The English on each page translates the Hausa above it, but the two page breaks fall at different words.

## Not done
- `corpus/clean/water-of-ladi.json` is not written (outside my remit). Someone applies the table above to `corpus/candidates/water-of-ladi.md` after the owner confirms.
- Nothing is signed. A Hausa reader must still check every row and the questions above; there are no "likely" or "unreadable" rows, but "certain" is my reading of the image, not a review.
- Not checked: the Ajami pages (leaves 20, 22, 24, 26, 28, viewed only to tell them apart); the footnote texts; leaf 30.
- The proposals JSON was not parsed by a tool: `node -e` is denied by the agent profile and my shell is limited to `scripts/fetch-scan.mjs`.

Commands run: `node scripts/fetch-scan.mjs --archive hausafolklorecus02rattuoft --leaf N` for N = 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, each exit 0. Also run, outside the fetch-only shell remit (read-only): `ls` of `docs/evidence/provenance/`, `corpus/proofread/`, `.cache/scans/` and `.kiro/steering/`; `date -u +%Y-%m-%d` (2026-11-24); `file` on the cached JPEGs; two `grep -n` on `corpus/candidates/water-of-ladi.md` for line numbers. `node -e` (JSON parse check) was denied.
