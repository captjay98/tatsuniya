---
inclusion: auto
name: orthography-and-provenance
description: Use when writing or checking a tale's Hausa text, source credits, page references, review records, the haSha256 field, Ajami scans or licensing.
---
# Steering: Hausa Orthography, Provenance & Licensing

## Source Fidelity & Provenance
- **Never condense or paraphrase source tales.** Every beat must carry the complete, unabridged main telling from the 1913–1914 public-domain editions:
  - **R. S. Rattray (1913), *Hausa Folk-Lore, Customs, Proverbs, Etc.*** — credit: `Malam Shaihu (author), R. S. Rattray (translator), 1913`.
  - **A. J. N. Tremearne (1913 / 1914), *Hausa Superstitions and Customs* & *Hausa Folk-Tales*** — credit: `Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914`.
- **Strip folklorist variants and apparatus into editorial notes, never cut the main telling.** All tokens of the main telling must be preserved without `"..."` omissions.
- **No cross-tale audio clips.** Never attach a recording from one tale (e.g. `audio/29/02.wav`) to another tale's beats. Until a tale's recording is present, `beat.audio` must be `null`.

## Two Hausa texts: modern Boko to read, the print as proof
Decision (Jamal, 2026-11-15, replacing the earlier print-only rule): most Hausa readers today cannot read the 1913-1914 spelling, so the reader leads with modern Hausa and keeps the print beside it.
- `ha`: the main text, in modern Kano Boko with hooked letters (`ɓ`, `ɗ`, `ƙ`, `ƴ`). It is the print **re-spelled, never re-written**: the same words in the same order. Allowed changes are spelling (`che` → `ce`, `wanni` → `wani`, `tsofuwa` → `tsohuwa`), hooked letters, word division and punctuation. Never swap a word for a different word, add or drop words, reorder, smooth, shorten or "improve". An archaic word stays and gets a word note.
- `colonial1913`: the print exactly as printed, proofread word by word against the scan page (OCR faults fixed, e.g. `20` → `zo`; the print's own spellings kept).
- `en`: the printed English translation.
- Every beat names its exact `sourcePage` and carries a `proofread` record for `colonial1913` (`by`, `page`, `date`). Mark `by: agent` until a human has checked the page.
- `ha` is drafted by an agent from the proofread `colonial1913`, with a change list (each word changed: print form → modern form). Until a named native Hausa reviewer signs it, `review.needsNativeReview` is `true` and the reader labels it "Modern Boko draft".
- Word notes (`notes[]`: word, modern form, 1913 form, gloss) cover archaic and hard words. Hooked letters render in self-hosted **Gentium Plus** (`.woff2` under `fonts/`, zero Google Fonts CDN requests).
- Narration and synthetic audio are generated from `ha`, never from the print.
- A tale is never `complete` without a named human reviewer (`review.by`, `review.date`).
- `review.haSha256` must be the exact 64-character hex SHA-256 of `beats.map(b => b.ha.trim()).join("\n")`. Any change to `ha` after sign-off invalidates the review.
- The Ajami in the print is a scan image in the Source dialog only. It is proof of origin, not a reading layer, and is never typed.

## Open-Source Repository Licensing
- The entire repository is licensed under the OSI **MIT License** (`LICENSE` at root).
- The 1913 and 1914 source texts and scans are in the **Public Domain**. Keep any proprietary material out of this repository.
