---
name: "provenance-checker"
description: "Check that a candidate tale's cited source pages exist in the public Internet Archive scan and that its title and first and last sentences appear there (fuzzy match). Use before a tale is compiled, when a citation is questioned, or when filling `sourcePage` values. Reports mismatches; never edits corpus text."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Provenance checker

Runs `scripts/check-provenance.mjs`. It reads `corpus/candidates/<id>.md`, downloads the scan's public `_djvu.xml` (OCR per page) and `_scandata.xml` (printed page numbers) from archive.org over plain HTTP (no keys, one request at a time, 2 s apart, backoff on 429/5xx), caches them under `.cache/provenance/` (gitignored), and compares.

## Run

```
node scripts/check-provenance.mjs --tale auta-dodo --tale he-goat
node scripts/check-provenance.mjs --all
node scripts/check-provenance.mjs --tale auta-dodo --offline      # cache only
node --test ./scripts/tests/provenance.test.mjs                   # pure parts: page mapping, fuzzy match
```

Reports go to `docs/evidence/provenance/<id>.txt|json` (or `all`). Exit 0 clean, 1 a FAIL or an error, 3 BLOCKED (network unavailable and nothing cached: say so, do not guess).

## Reading the rows

| Status | Meaning |
|---|---|
| PASS | Cited page exists, and the text scores at least 0.80 on a cited page |
| WARN | Found on a cited page that is not the first, or a story heading ("No. 25") not read by OCR |
| FAIL | Cited page absent, text not on any cited page, or the last sentence lies outside the cited range |
| UNCITED | No page is cited in the corpus; the report gives the page where the text was found |
| LOW | No page cited and the text was not found well (below 0.80): a human must look |

Page citations live in `scripts/provenance-citations.json` (printed page numbers, not scan leaves). Where a scan has no `_scandata.xml` (both Rattray volumes) printed numbers are read from OCR folios and inferred from neighbours; the row says so. Rattray prints Hausa with interlinear English and formulaic endings repeat, so a LOW last-sentence row is "look at it", not an error.

## Rules

- Compare the main telling only (D20, SI-51): a tale may declare `english.mainTellingEndsWith` in `scripts/provenance-citations.json` so the checker cuts the variant off. `auta-dodo`'s citation "EN pp. 408-410 · HA p. 151" is correct; the Hausa text runs pp. 151-152.

- Never edit `corpus/**` or a tale to make a row pass. A mismatch becomes an entry in `docs/spec-issues.md` (what, where, evidence path, needs the owner). Corpus changes need the owner.
- Never invent a result. If the script cannot run, write `BLOCKED` and the reason.
- A match proves the text is on that scan page, not that the transcription is right: proofreading is `proofread-transcript`, and the Hausa reading is a person's.
- `.cache/` holds downloaded OCR files; do not commit it.
