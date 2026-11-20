---
name: "tale-text-rules"
description: "Apply Tatsuniya's rules for folk-tale text: unabridged public-domain source, print kept as printed, modern Boko re-spelled never re-written, source pages, review records and honest labels. Use before touching any tale text, transcript, Hausa spelling, credit line or review field."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository. Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Tale text rules

Source: unabridged tales (seven launch tales, three stretch; D22) from R. S. Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913, told by Malam Shaihu) and A. J. N. Tremearne, *Hausa Superstitions and Customs* (1913) and *Hausa Folk-Tales* (1914). Both are public domain. Credit lines: "Malam Shaihu (author), R. S. Rattray (translator), 1913" and "Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914".

Two Hausa texts per beat
- `colonial1913`: the print exactly as printed, proofread word by word against the scan page. Fix OCR faults only (`20` for `zo`, merged words, dropped letters). Keep the print's own spellings (`che`, `kiddi`, `taffi`), quotation marks and hyphenated compounds. Add no hooked letters or tone marks.
- `ha`: the main reading text in modern Kano Boko (ɓ ɗ ƙ ƴ). Re-spelled, never re-written: the same words in the same order. Allowed: spelling, hooked letters, word division, punctuation. Never swap, add, drop, reorder, smooth, shorten or "improve" a word. An archaic word stays and gets a word note.
- `en`: the printed English translation. Folklorist variants and comparative notes go to `notes`, never into a beat.

Records and labels
- Every beat names its exact `sourcePage` and carries a `proofread` record (`by`, `page`, `date`). `by: agent` until a person has checked the page.
- `ha` stays "Modern Boko draft" (`review.needsNativeReview: true`) until a named native Hausa reviewer signs. `review.haSha256` is the SHA-256 of `beats.map(b => b.ha.trim()).join("\n")`; any later change to `ha` invalidates the review.
- A tale is never `complete` without a named human reviewer. An agent proofread is "agent-checked", never "reviewed".
- Ajami is a facsimile image only: never typed, transcribed or word-aligned.
- Never write, paraphrase or "fill in" folklore text. Never attach one tale's audio to another; `beat.audio` is `null` until that tale's own recording exists. The opening ritual (`tsinke`, "Ga ta nan") is a product feature, not source text.
