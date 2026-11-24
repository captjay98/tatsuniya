# baby-witch-town: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-24 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept. This tale has killing and cannibalism; the report quotes the print only where a correction needs it and adds no description.

Source: Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), vol. 1, No. 8, "Wanan tātsūnīar maya che", told by Malam Shaihu. Archive id `hausafolklorecus01rattuoft`. Each printed page has the Romanised Hausa above a rule and the English below it, facing a page of Ajami (not opened, not transcribed). Proposals per paragraph: `corpus/proofread/baby-witch-town.proposals.json` (12 page blocks, each with its English side in `en`).

## Confirmed page span
- Printed pp. 162, 164, 166, 168, 170, 172, 174, 176, 178, 180, 182, 184 (Hausa and English on each), leaves 191, 193, 195, 197, 199, 201, 203, 205, 207, 209, 211, 213. Each of these 12 leaves was opened singly and shows its own printed page number in the running head ("162 STORIES ABOUT PEOPLE. No. 8" and so on). The tale starts under the heading "No. 8." on p. 162 and ends on p. 184 ("Kungurus kan kūsu." and "Off with the rat's head."); the rest of p. 184 is blank.
- This closes both open rows in `docs/evidence/provenance/baby-witch-town.json`: the first sentence and the heading are on p. 162, leaf 191 (the "UNCITED, inferred" page number is right); the last sentence (LOW, "best 0.39 on printed p. 166") is on p. 184, leaf 213. Leaf 215 (p. 186, the next story) was fetched but not opened; the OCR's last line "i86 STORIES ABOUT PEOPLE. No. 9" is its running head and is not part of the tale.
- Images are 2214 x 3358 px, gitignored in `.cache/scans/hausafolklorecus01rattuoft/leaf-NNNN.jpg`.
- Not opened: the even leaves 192 to 212 (the Ajami facing pages) and leaves 214 and 215. I assume they are Ajami and the next page; that is not verified.
- Footnotes: the Hausa carries markers 1 to 32; no footnote text is on pp. 162-184. Where the notes are printed was not checked.

## Macrons (owner ruling 24 Nov 2026, not a correction)
The print marks long vowels with macrons throughout (`tātsūnīar`, `mayā`, `kōwa`, `rūa`, `Bihilāta`, `dīanta`, `zāfi`). The OCR dropped every one. Following the owner's ruling, `colonial1913` keeps the macrons as printed, and they are normalised only in `ha`. In this pre-check I neither add nor remove a macron: the `ocr` and `proposed` columns are both macron-free and differ only in the rows below. Whoever applies this list restores the print's macrons from the page named in each row; a macron-free line is not a transcript of the print. `domain-sources-and-orthography` says the print has no length marks; that holds for Tremearne, not for this Rattray volume (the same note is in `corpus/proofread/water-of-ladi.md`).

## Corrections (every change to the OCR text; HA = Hausa, EN = English; lines counted by eye from 1 on each page below the running head)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 1 | p. 162, 1 | `tatsunlar` | `tātsūnīar` (→ `tatsuniar`) | certain |
| HA 1 | p. 162, 1 | `l maya` | `¹ mayā` (footnote marker 1) | certain |
| HA 1 | p. 162, 3 | `ta zarana` | `ta zamna` | certain |
| HA 1 | p. 162, 4-5 | `gari- -nsu` | joined `garinsu` | certain |
| HA 1 | p. 162, 10 | `Su-ka-chi,` | `Su-ka-chi.` | certain |
| HA 1 | p. 162, after 12 | `~*fe%af L1` | noise; remove | certain |
| HA 2 | p. 164, 5 | `samari 6 ya tashi` | `samāri ⁵ ya tāshi` (marker 5; the next marker 6 is before `kunche`) | certain |
| HA 2 | p. 164, 10 | `mai-rlga` | `mai-rīga` (→ `mai-riga`) | certain |
| HA 2 | p. 164, 11 | `dlanta` | `dīanta` (→ `dianta`) | certain |
| HA 3 | p. 166, 5 | `n zaa` | `¹¹ zaa` (marker 11) | certain |
| HA 3 | p. 166, 8 | `magarta` | `magarīa` (→ `magaria`) | certain |
| HA 3 | p. 166, 12 | `dlanku` | `dīanku` (→ `dianku`) | certain |
| HA 3 | p. 166, after 13 | four noise lines (`yppfiiM...`, `yfy^J...`, `t»`, `^m^f...`) | noise; remove | certain |
| HA 4 | p. 168, 3 | `u naa yanka ki` | `¹⁴ naa yanka ki` (marker 14) | certain |
| HA 4 | p. 168, 7 | `achiki, •` | a speck at the line end, not text; remove | likely |
| HA 5 | p. 170, 11 | `l Wata` | `‘ Wata` (opening quote) | certain |
| HA 6 | p. 172, 2 | `auta dlanta` | `auta dīanta` | certain |
| HA 6 | p. 172, 5-6 | `Tso- -fua` | joined `Tsofua` | certain |
| HA 6 | p. 172, 6 | `autan dlanta` | `autan dīanta` | certain |
| HA 6 | p. 172, 9-10 | `dau- -ki` | joined `dauki` | certain |
| HA 6 | p. 172, after 12 | `back.` | not Hausa: it is the last word of the English on this page (`turned her / back.`); remove here, add to EN 6 | certain |
| HA 7 | p. 174, 8 | `shi.1 Ta kyale` | `shi.’ Ta kyale` | certain |
| HA 8 | p. 176, 3 | `Mlko` | `Mīkō` (→ `Miko`) | certain |
| HA 8 | p. 176, 6-7 | `Ta-na- -chiki` | joined `Ta-na-chiki` | certain |
| HA 8 | p. 176, 7-8 | `uw(a)- -nta` | joined `uw(a)nta` | certain |
| HA 8 | p. 176, 10 | `man zafi` | `ruan zāfi` | certain |
| HA 9 | p. 178, before 1 | `142E`, `N` | noise; remove | certain |
| HA 9 | p. 178, 1 | `Uraa ni che` | `Uma ni che` | certain |
| HA 9 | p. 178, 1 | `uma ni die` | `uma ni che` | certain |
| HA 9 | p. 178, 6 | `shlde` | `shīde` (→ `shide`) | certain |
| HA 9 | p. 178, 10 | `4 Ga naki` | `‘ Gā nāki` (opening quote) | certain |
| HA 9 | p. 178, 11-12 | `k6- -shi` | `kō- -shi`, joined `koshi` | certain |
| HA 10 | p. 180, 1 | `dlanki` | `dīanki` (→ `dianki`) | certain |
| HA 10 | p. 180, 2 | `kainki.1` | `kainki.’` | certain |
| HA 10 | p. 180, 3 | `* Kin gane` | `‘ Kin gane` | certain |
| HA 10 | p. 180, 3 | `na.1` | `na.’` | certain |
| HA 10 | p. 180, 8 | `* Bari ni` | `‘ Bari ni` | certain |
| HA 10 | p. 180, 10 | `* Idan ki-na-so` | `‘ Idan ki-na-so` | certain |
| HA 10 | p. 180, 11 | line missing | `sai ki būde mani idānu, in ji tsōrō, in fādō,` (the OCR put it in the English section, after EN p. 178) | certain |
| HA 10 | p. 180, after 12 | three noise lines (`» oS...`, `rV,»...`, `/ . P^...`) | noise; remove | certain |
| HA 11 | p. 182, 1 | `2T tunka` | `²⁷ tunka` (marker 27) | certain |
| HA 11 | p. 182, 12 | `rlga` | `rīga` (→ `riga`) | certain |
| HA 11 | p. 182, after 12 | three noise lines (`(J^l^j^l...`, `«= ;4M...`, `4rt^J^...`) | noise; remove | certain |
| HA 12 | p. 184, 1 | `dunla` | `dūnīa` (→ `dunia`) | certain |
| EN 1 | p. 162, after 14 | `•'/ -F -7; • t j i n * 2` | noise; remove | certain |
| EN 2 | p. 164, 6-7 | `un- fastened` | joined `unfastened` | certain |
| EN 2 | p. 164, 11-12 | `dis- covered` | joined `discovered` | certain |
| EN 3 | p. 166, after 16 | three noise lines (`c^*«%**...`, `*. i. /«,«...`, `fyJb4i.tfL*`) | noise; remove | certain |
| EN 5 | p. 170, 4 | `l Let each` | `‘ Let each` | certain |
| EN 5 | p. 170, after 16 | two noise lines (`V i`, `&2i»p£^...`) | noise; remove | certain |
| EN 6 | p. 172, 1 | `4 1 shall get them back.'` | `‘ I shall get them back.’` | certain |
| EN 6 | p. 172, 17 | `turned her` | `turned her / back.` (word from the Hausa leak) | certain |
| EN 7 | p. 174, 9 | `''La ila` | `‘La ila` (one quote; italic) | certain |
| EN 9 | p. 178, 3 | `* It is a lie` | `‘ It is a lie` | certain |
| EN 9 | p. 178, 12 | `crunch! crunch!` | `crunch ! crunch !` (space before `!`, as the print does before `?`) | likely |
| EN 9 | p. 178, after 17 | Hausa line `sai ki bude mani idanu, in ji tsoro, in fado,` | not English; it is HA p. 180 line 11; remove here | certain |
| EN 10 | p. 180, 11 | `* Allow me` | `‘ Allow me` | certain |
| EN 10 | p. 180, 15 | `* If you are wanting` | `‘ If you are wanting` | certain |
| EN 11 | p. 182, after 14 | `^0i4%&*^l*i^` | noise; remove | certain |
| EN 12 | p. 184, after 12 | `i86 STORIES ABOUT PEOPLE. No. 9` | running head of the next page; remove | certain |

Count: 60 rows by hand (44 Hausa, 16 English; the JSON was not machine-parsed or counted, see Not run). They are of four kinds: remove OCR noise or a line leaked from the other language, join a split line, restore the one missing Hausa line (HA 10), and fix a character, a footnote marker, a quote mark or a space. I did not tally the kinds separately. Two rows are "likely" (the speck on p. 168; the spacing of `crunch ! crunch !`); the rest are "certain", meaning my reading of the image, not a review. No row is "unreadable".

Print-as-is (kept, not corrected): `budrua` (p. 164, 3) beside `buduri`; `waninsu` (p. 164, 5) and `waninsa` (p. 166, 2); `maraki sania` (p. 168, 9) beside `maraka`; `nono ta, ta zama gugua` (p. 170, 9); `Auta ya che, kar ka koma.` and `Ya che, yaa koma .` with no quotation marks and a gap before the full stop (p. 180, 7); `Shi-na nan` without the second hyphen (p. 176, 10); `hannu(n)ki` and `uw(a)nta` with the translator's own parentheses (p. 176); `shii gani` (p. 176, 11); `Ta-na- / ham ! ham !` (the break falls after the hyphen); `ta che.` before the quote (p. 178, 10); `ba shi gida` (p. 170, 10); `sai ta che, ' Naa kama shi kuma` etc. In the English: `(saying) ' Flee '.` with spaces inside the quote (p. 180), `into . the town` (p. 170, 1; a dot between the words that looks like a speck, kept as the OCR has it, see question 9), `magaria` and `La ila` and `daudawa` in italic, and the translator's own parentheses `(and)`, `(him)`, `(the boys)`, `(their throats)`, `(the old witch)`, `(the water)`, which belong to the telling. The spaces after opening quotes (`‘ Kāka`, `ki chi ? ’`) are the print's.

## Unreadable
None. Every word on pp. 162-184 is legible at the image size.

## Open questions for the Hausa reader
1. Macrons: the owner ruled that `colonial1913` keeps them as printed. Please confirm the restored length marks against the page when the list is applied; the pre-check text carries none.
2. p. 162, 3: `ta zamna` (the OCR's `zarana` was a misread). Confirm `zamna` ("settled / lived") and the sentence `ta je doka daji ta zamna` for the word note.
3. p. 162: `maya` (witch) in the title and line 6, and `gatanan` in the opening call `Gātanan, gātanan, ta je, ta kōmō`. The opening ritual belongs to the telling here (printed in line 2); the compiler should not confuse it with the product's own ritual.
4. p. 164, 3: `budrua tasa` beside `buduri` and `budūransa`. A variant spelling, or a printer's slip? Kept as printed.
5. Words glossed only by the English; confirm before a word note says more than `unverified`: `bantu` (`kunche bantu nan waninsu`, p. 164), `fataloli`, `zannuan`, `lalaba`, `kyaure`, `kuble`, `tunka`, `nikake`, `itache`, `tanka`, `sasāre`, `nina`, `daudawa`, `gangami`.
6. p. 168, 9: `maraki sania` and `maraka` for the calf. Same word, or two? Kept as printed.
7. p. 172: `Laalātatu` (and `La ila`, p. 174, italic in the English) are exclamations; confirm the sense and whether they stay unglossed.
8. p. 178, 2-3: `Ala shi tsari uma ta haife ka, Ala tsare ta ta haife ka` (the English reads `May Allah guard mother from giving birth to such as you`). Confirm the sense; `tsari` and `tsare` as printed.
9. p. 170, 1 (English): `into . the town` has a dot between the two words. I read it as a speck; the page does not settle it. Kept as the OCR has it; the English is not what the Hausa reader reads, so this is for whoever checks the English column.
10. `Bihilāta` (Fulani woman, p. 170) and `gūgūa` (whirlwind): confirm for the word notes.
11. `Kungurus kan kūsu` (p. 184, closing formula, `Off with the rat's head`): confirm and keep as the tale's close.
12. Footnotes 1 to 32: their text is not on pp. 162-184. Where Rattray printed them was not checked; they are apparatus, not the telling.
13. Violence is printed as told (throats, a boiled girl, eyes). The reader must carry it through darkness and sound only (`fright-and-safety`); nothing here describes or adds to it.

## Page and line of paragraphs
| Para | HA | EN |
|---|---|---|
| 1 | p. 162, h `No. 8.` then lines 1-12 (ends `' Idan`) | p. 162, 1-14 (ends `He said, ' If`) |
| 2 | p. 164, 1-12 (ends `ya gina`) | p. 164, 1-16 (ends `He got up, dug`) |
| 3 | p. 166, 1-13 (ends `chikin chikinta`) | p. 166, 1-16 (ends `inside its belly`) |
| 4 | p. 168, 1-13 (ends `Maraka ta sheka`) | p. 168, 1-15 (ends `The calf ran off`) |
| 5 | p. 170, 1-12 (ends `Sai auta ya che,`) | p. 170, 1-16 (ends `family said,`) |
| 6 | p. 172, 1-12 (ends `ta bada baya.`) | p. 172, 1-17 (ends `turned her / back.`) |
| 7 | p. 174, 1-12 (ends `kada shi gudu.`) | p. 174, 1-16 (ends `lest he ran away.`) |
| 8 | p. 176, 1-12 (ends `da da ji zafi`) | p. 176, 1-16 (ends `felt the heat`) |
| 9 | p. 178, 1-12 (ends `ta che, ' Ga naki.'`) | p. 178, 1-17 (ends `There is yours.'`) |
| 10 | p. 180, 1-12 (ends `ta bubude`) | p. 180, 1-18 (ends `opened very widely`) |
| 11 | p. 182, 1-12 (ends `doki dari,`) | p. 182, 1-14 (ends `one hundred horses,`) |
| 12 | p. 184, 1-9 (ends `Kungurus kan kusu.`) | p. 184, 1-12 (ends `rat's head.`) |

The Hausa print has no paragraph indents, so a "paragraph" here is one page's block; the compiler splits beats from these. The English on each page translates the Hausa above it, but the page breaks fall at different words. Line numbers are my count by eye from the image.

## Not done
- `corpus/clean/baby-witch-town.json` is not written (outside my remit). Someone applies the table to `corpus/candidates/baby-witch-town.md` after the owner confirms.
- Nothing is signed. A Hausa reader must still check every row and the questions above; the two "likely" rows especially. "Certain" is my reading of the image, not a review.
- Not checked: the Ajami pages (even leaves 192-212), the footnote texts, leaves 214 and 215.
- Not run: a JSON parse of `baby-witch-town.proposals.json` (`node -e` is denied by the agent profile). The file was written with the file tool; its syntax and the row counts above are by hand and unverified by a tool.
- Not run: any provenance script or hook check.

Commands run: `node scripts/fetch-scan.mjs --archive hausafolklorecus01rattuoft --leaf N` for N = 191 to 215. The files for all 25 leaves exist in `.cache/scans/hausafolklorecus01rattuoft/` (`ls` shown). I did not capture the exit code of each fetch separately (the first loop echoed the exit of `tail`, not of `node`; the second printed none), so I do not claim "exit 0 for each"; the cached files are the evidence. Also run, read-only: `date +%F` (2026-11-24), `ls` of `docs/evidence/provenance/` and `corpus/proofread/`.
