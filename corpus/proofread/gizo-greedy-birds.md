# gizo-greedy-birds: proofread pre-check report (agent-checked)

by: agent-vision, date: 2026-11-24 (from `date`). Status: agent-checked. Not proofread, not reviewed. The page image is the truth; the print's spellings, quotation marks and spacing are kept.

Sources: Hausa, Tremearne, *Hausa Folk-Tales* (1914), archive id `cu31924026919518`, leaf 103 (printed p. 88) and leaf 104 (p. 89). English, Tremearne, *Hausa Superstitions and Customs* (1913), `cu31924026472278`, leaves 306 (p. 265) and 307 (p. 266). All four images are above 1000 px wide (1489 to 1530) and sit gitignored in `.cache/scans/<archive id>/leaf-NNNN.jpg`.

Story 36, "The Greedy Spider and the Birds". Proposals per paragraph: `corpus/proofread/gizo-greedy-birds.proposals.json` (3 paragraphs, Hausa and English).

## Confirmed page span
- Hausa: starts p. 88 (below the end of story 35 and the heading "36 THE GREEDY SPIDER AND THE BIRDS") and **does run onto p. 89**: three lines, `samma. Sai gizzo ya che "Op, ashe, ruwan ba zurifi." ...` to `ya nutse, ya mutu.` Story 37 begins lower on the same page. The provenance evidence left the end page unconfirmed; it is p. 89 (leaf 104).
- English: starts at the foot of p. 265 (leaf 306) and ends p. 266 (leaf 307) at "and was drowned." Story 37 follows on p. 266. The top of p. 265 holds the end of story 35 and a comparative note about the Spider and the Hyena. Neither belongs to this tale, and the OCR candidate leaves them out.

## Corrections (every change to the OCR text)

| Para | Page, line | OCR | Scan shows | Confidence |
|---|---|---|---|---|
| HA 1 | p. 88, lines 8-9 | `na en tafi ba` | `na en taffi ba` | certain |
| HA 2 | p. 88, line 10 | `garl` | `gari` | certain |
| HA 2 | p. 88, line 10 | `taffii` | `taffi` | certain |
| EN 1 | p. 265, line 3 | `kadainya (i)` | `kadainya (1)`, word in italic, `(1)` a footnote marker | likely |
| EN 1 | p. 266, top | `266 HAUSA SUPERSTITIONS` inside the text | running head, not text; remove | certain |
| EN 1 | p. 265 line 10 to p. 266 line 1 | two blocks split at `When you are going` / `next time` | one paragraph across the page break | certain |

The Hausa OCR has the right paragraph count (3; the scan's indents are at p. 88 lines 1, 10 and 16). On the English side the OCR splits paragraph 1 into two blocks with the running head between them; the scan has one paragraph. No other word differs in either language.

Print-as-is (kept, not corrected): `che`, `chi`, `chiri`, `taffi`, `taffiya`, `gizzo`, `kirra`, `issa`, `itche`, `samma`, `dagga`, `barchi`, `zurifi`, `abinchi`, `achikkin`, `kowanni`, `En de`, `Enna`; the stray closing quote after `very well,"` (EN p. 266, line 2, no opening quote); the spaces inside quotation marks and before `?` (`Where do you get this ?`), which the OCR collapses in places. The bracketed `[and he went home]` and `[and was going to fly off, but he found that he had no wings]` are the translator's own brackets and belong to the telling.

## Unreadable
None.

## Open questions for the Hausa reader
1. HA 1, p. 88, lines 7-9: `Enna ku ke samu abin nan?` and `da zaku taffi ba kuwa yi kirra na en taffi ba?`. The English is "will you not ask me to go too?". Print kept. The reader should settle word division (`yi kirra na`, `na en taffi`) before any modern spelling is drafted.
2. HA 1, p. 88, line 1: `hankaki` is rendered "Magpies" in the English. A Hausa reader should say which bird `hankaki` names. This is a word note, not a change to the text.
3. HA 1, p. 88, line 3: Hausa `dan kadainiya`, English `kadainya (1)`. The two are spelled differently in the print; both kept. The footnote texts `(1)` and `(2)` do not appear at the foot of p. 265 or p. 266 as scanned. Where they are printed was not checked.
4. HA 3, p. 88, lines 20-21 and p. 89, line 1: `karan ya nutse` and `sai kara sai ya taso`. The English reads "the stick will sink" and "it rose to the surface". Whether `kara` here is the twig, "again" or something else is for the reader.
5. HA 3, p. 88, line 19: `sai ya che "A."` (English "Oh dear."). Print kept.

## Page and line of paragraphs (story-body lines from 1 on each page; the count starts below the story 36 heading)
| Para | HA | EN |
|---|---|---|
| 1 | p. 88, 1-9 | p. 265, 1-10 to p. 266, 1-2 (break after "When you are going") |
| 2 | p. 88, 10-15 | p. 266, 3-12 |
| 3 | p. 88, 16-21 to p. 89, 1-3 (break after `sai ya taso` / `samma.`) | p. 266, 13-23 |

## Not done
- `corpus/clean/gizo-greedy-birds.json` is not written (outside my remit). Someone applies the table above to `corpus/candidates/gizo-greedy-birds.md` after the owner confirms.
- Nothing is signed. A Hausa reader must still check the "likely" row and the five questions above.

Commands run: `node scripts/fetch-scan.mjs --archive cu31924026919518 --leaf 103` (exit 0), `--leaf 104` (exit 0); `--archive cu31924026472278 --leaf 306` (exit 0), `--leaf 307` (exit 0).
