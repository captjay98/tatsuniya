---
name: "proofread-transcript"
description: "Proofread a corpus transcript against its scan page images and produce a correction report with evidence. Use before compiling a tale, or when OCR errors are suspected in corpus/candidates or corpus/clean."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Proofread a transcript against the scans

Inputs, all supplied by the caller: a tale id, its text (`corpus/candidates/<id>.md` or `corpus/clean/<id>.json`), and the scan page images (for example `mocks/theater/scans/hausa-folk-tales-p151.jpg`). You cannot fetch pages yourself. If an image is missing, or too small to read the letters (under about 1000 px wide), stop and say which page.

1. List the pages the tale spans. A tale often runs onto the next page: find where each paragraph, and each page break inside a paragraph, really sits.
2. Read each page image. Ignore running heads, page numbers and the neighbouring story. Keep footnote digits out of the prose.
3. Line-end hyphens: if the word is hyphenated elsewhere in the print (`masu-ganga`, `mai-takobi`), keep the hyphen; if the same word appears unhyphenated elsewhere, join it; if you cannot tell, keep what the OCR has and mark it `likely`.
4. Compare paragraph by paragraph, line by line, against the text. For each difference write a row: paragraph, the text now, what the page shows, the page and line, and `certain`, `likely` or `unreadable`.
5. Keep the print as printed: its spellings (`che`, `kiddi`, `taffi`), its punctuation, its quotation marks. Do not modernise, and do not add hooked letters the print does not have. If the print itself seems mistaken, record `print-as-is` and leave it.
6. Typical OCR faults to look for: digits for letters (`20` for `zo`), merged words (`Nine ka` for `Ni ne ka`), dropped letters (`a ida` for `a gida`), doubled letters, a missing space (`gaDodo`).
7. Write `corpus/proofread/<tale-id>.md`: a table of corrections, the list of `unreadable` items for a human, the page for every paragraph (and the line where a page break falls), and the header `by: agent-vision, date: <today>`.
8. End by saying a Hausa reader must still check the `unreadable` and `likely` items.

For the owner's end-review (autopilot): fetch each scan page with `node scripts/fetch-scan.mjs --archive <id> --leaf <n>` into the git-ignored `.cache/scans`, write one proposed correction per paragraph with the scan crop path, label every row "agent-checked", and never mark a transcript proofread. If the scan cannot be fetched, write BLOCKED with the command and go on to the next paragraph.

Never edit the golden transcript yourself. A person, or whoever owns the transcript, applies the corrections you list.
