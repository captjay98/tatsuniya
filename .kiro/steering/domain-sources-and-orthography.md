---
inclusion: auto
name: domain-sources-and-orthography
description: Use when working with the Rattray or Tremearne source books, the scans, Hausa spelling in the 1913-1914 print, glosses, or how a tale is built from its source.
---
# Domain: the sources, the print and Hausa spelling

## The two collections
- **Rattray**, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913, two volumes; archive.org `hausafolklorecus01rattuoft`, `hausafolklorecus02rattuoft`). The tales are told by Malam Shaihu. Each has a facing handwritten Ajami leaf, a Romanised Hausa text and an English translation. Credit line: "Malam Shaihu (author), R. S. Rattray (translator), 1913". 12 candidates in `corpus/candidates`.
- **Tremearne**: the English is in *Hausa Superstitions and Customs* (1913, `cu31924026472278`), the Hausa in *Hausa Folk-Tales* (1914, `cu31924026919518`). Printed Roman script only, no Ajami. Credit line: "Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914". 18 candidates.
- Story 86, `auta-dodo` ("How Auta Killed Dodo"): the Hausa starts on p. 151 of the 1914 book and continues onto p. 152 (p. 152 is not yet scanned in this repo); the English is on pp. 408-410 of the 1913 book.
- Both books are in the public domain. The scans come from archive.org.
- **Ajami** is a facsimile image only. We do not type, transcribe or word-align it.

## The English
- The printed English sometimes carries a bracketed sentence that translates Hausa that is on the page (story 86: "[But Auta went out during the night and cut off Dodo's tail, and hid it in the house.]"). That sentence belongs to the telling.
- Comparative notes and attached variants do not belong to the telling (story 86 also has a variant paragraph about Auta's boots). They go into `notes`.

## What the print looks like
- No hooked letters (ɓ ɗ ƙ ƴ) appear in the print. Tremearne's 1914 print has no tone or length marks (for example `boya`, `dutsi`, `kussa`), whereas Rattray vols 1 and 2 use print macrons: preserve Rattray's print macrons as printed in `colonial1913`, normalise them to standard Modern Boko in `ha`, and never add marks that are not in the print.
- Spellings seen on p. 151, all kept as printed in `colonial1913`: `che` where modern Hausa has `ce`, doubled consonants (`taffi`, `fitta`, `zamma`, `kiddi`), `wanni`, `shina`, `barchi`, `wuchiyar`, the print's “ ” quotation marks and hyphenated compounds such as `masu-ganga`, `mai-takobi`.
- The print transcript never changes except to fix OCR faults against the scan. If you do not know a word, write its gloss as `unverified`; never guess a meaning.
- OCR faults seen in this corpus: digits for letters (`20` for `zo`), merged words (`Nine ka` for `Ni ne ka`), dropped letters (`a ida` for `a gida`), a missing space (`gaDodo`), running heads and the neighbouring story leaking in.

## Modern spelling: the main reading text
- Each beat's `ha` is the print re-spelled in modern Kano Boko with ɓ ɗ ƙ ƴ (see `orthography-and-provenance`): same words, same order, spelling only. A native Hausa reader reviews it before it is called reviewed. Fonts must cover Latin Extended-B (Gentium Plus latin-ext does).

## How a tale is built
- A tale is a sequence of beats (1 to 3 sentences each) grouped into 3 to 5 painted scenes. A sung refrain is its own beat (`isChant`). Some tales end on a moral.
- The opening ritual (the day custom `tsinke`, the "Ga ta nan" call and response) is a product feature. It is not part of the source text.
- Fright levels are `gentle`, `night`, `full-dark` and `nightmare` (label "Nightmare (tsoro)", D15). Story 86 is full-dark, with the Seven Stones module on the beat where Auta throws the seven heated stones.

## Never
- Never "correct" the print. Never translate or paraphrase the Hausa: `ha` changes spelling only, never words. Never say a Hausa reader reviewed something no one reviewed.
