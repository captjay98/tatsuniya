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
- No hooked letters (ɓ ɗ ƙ ƴ) and no tone or length marks appear in the print (for example `boya`, `dutsi`, `kussa`). Never add them to the transcript.
- Spellings seen on p. 151, all kept as printed: `che` where modern Hausa has `ce`, doubled consonants (`taffi`, `fitta`, `zamma`, `kiddi`), `wanni`, `shina`, `barchi`, `wuchiyar`, the print's “ ” quotation marks and hyphenated compounds such as `masu-ganga`, `mai-takobi`.
- A reader's gloss may give the modern form (`che` = `ce`) and a meaning. The transcript itself never changes. If you do not know a word, write the gloss as `unverified`; never guess a meaning.
- OCR faults seen in this corpus: digits for letters (`20` for `zo`), merged words (`Nine ka` for `Ni ne ka`), dropped letters (`a ida` for `a gida`), a missing space (`gaDodo`), running heads and the neighbouring story leaking in.

## Modern spelling, for glosses and fonts only
- Modern Hausa (Boko) writes ɓ ɗ ƙ ƴ. Fonts must cover Latin Extended-B (Gentium Plus latin-ext does). Glosses may use modern spelling; a native Hausa reader reviews them.

## How a tale is built
- A tale is a sequence of beats (1 to 3 sentences each) grouped into 3 to 5 painted scenes. A sung refrain is its own beat (`isChant`). Some tales end on a moral.
- The opening ritual (the day custom `tsinke`, the "Ga ta nan" call and response) is a product feature. It is not part of the source text.
- Fright levels are `gentle`, `night` and `full-dark`. Story 86 is full-dark, with the Seven Stones module on the beat where Auta throws the seven heated stones.

## Never
- Never "correct" the print. Never translate or paraphrase the Hausa. Never say a Hausa reader reviewed something no one reviewed.
