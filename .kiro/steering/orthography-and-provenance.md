# Steering: Hausa Orthography, Provenance & Licensing

## Source Fidelity & Provenance
- **Never condense or paraphrase source tales.** Every beat must carry the complete, unabridged main telling from the 1913–1914 public-domain editions:
  - **R. S. Rattray (1913), *Hausa Folk-Lore, Customs, Proverbs, Etc.*** — credit: `Malam Shaihu (author), R. S. Rattray (translator), 1913`.
  - **A. J. N. Tremearne (1913 / 1914), *Hausa Superstitions and Customs* & *Hausa Folk-Tales*** — credit: `Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914`.
- **Strip folklorist variants and apparatus into editorial notes, never cut the main telling.** All tokens of the main telling must be preserved without `"..."` omissions.
- **No cross-tale audio clips.** Never attach a recording from one tale (e.g. `audio/29/02.wav`) to another tale's beats. Until a tale's recording is present, `beat.audio` must be `null`.

## One Hausa text: the print, proofread
- Each beat has exactly one Hausa field, `text`: the 1913/1914 printed telling, proofread word by word against the scan page. There is no modernised text and no second Hausa field. Do not reintroduce `ha`, `colonial1913` or `needsNativeReview`.
- Every beat names its exact `sourcePage` and carries a `proofread` record (`by`, `page`, `date`). Mark `by: agent` until a human has checked the page.
- Modern spelling and hooked letters (`ɓ`, `ɗ`, `ƙ`, `ƴ`) appear only in `notes[]` (word, modern form, gloss), rendered in self-hosted **Gentium Plus** (`.woff2` under `fonts/`, zero Google Fonts CDN requests). The beat text itself keeps the print's spelling.
- A tale is never `complete` without a named human reviewer (`review.by`, `review.date`).
- `review.haSha256` must be the exact 64-character hex SHA-256 of `beats.map(b => b.text).join("\n")`.
- The Ajami in the print is a scan image in the Source dialog only. It is proof of origin, not a reading layer, and is never typed.

## Open-Source Repository Licensing
- The entire repository is licensed under the OSI **MIT License** (`LICENSE` at root).
- The 1913 and 1914 source texts and scans are in the **Public Domain**. Keep any proprietary material out of this repository.
