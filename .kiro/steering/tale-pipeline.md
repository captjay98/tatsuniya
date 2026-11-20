---
inclusion: auto
name: tale-pipeline
description: Use when compiling, splitting or editing a tale, turning a proofread corpus transcript into a tale JSON (beats, scenes, notes, fright block), or checking one.
---
# Tale pipeline

Scope (D22): seven launch tales, built one at a time in this order: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`. Three stretch tales (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`, `launch: "stretch"`) follow only if time remains and are never advertised as launch tales. Native review follows the build order.

0. **Raw to clean.** `corpus/candidates/*.md` is raw OCR ("Nothing here is checked or modernised yet"). `corpus/clean/` does not exist yet. The cleanup of a candidate into a clean transcript, and the owner's confirmation that proofreading is in scope before 4 Dec, are open (TATSU-SI-2, TATSU-SI-36). A tale with no clean transcript cannot be compiled.
1. **Source.** The tale's print text is the proofread transcript in `corpus/clean/<tale-id>.json` (paragraphs, each with its page and a `proofread` record). Decision (Jamal, 2026-11-15, replacing the earlier print-only rule): two Hausa texts per beat. `colonial1913` is the print exactly as proofread; `ha` is that print re-spelled in modern Boko (spelling only, same words, same order), which is what the reader shows first and what narration reads. See `orthography-and-provenance`.
2. **Proofread first.** Run the `transcript-proofreader` agent on the scan pages. The caller supplies the page images; the agent cannot fetch them. Nobody compiles from raw OCR.
3. **Compile.** The `tale-compiler` agent splits paragraphs into beats of 1 to 3 sentences. Join rule: the `colonial1913` of a paragraph's beats joined with a single space, paragraphs with a blank line, must equal the golden transcript exactly. No omissions, no `...`, no paraphrase.
   **Modern Boko.** For each beat the compiler drafts `ha` by re-spelling `colonial1913` word for word, and writes a change list (`corpus/clean/<tale-id>.boko.md`: print form → modern form, per beat). `ha` must have the same number of words in the same order, give or take word-division fixes listed in the change list. `review.needsNativeReview` stays `true` until a named native reviewer signs it.
4. **Pages.** Each beat names its `sourcePage`. If a paragraph runs onto the next page, the golden transcript records where the page break falls, and each beat takes the page its words are on.
5. **English.** One English version, the printed translation. Folklorist variants and comparative notes go into `notes`, never into a beat.
6. **Notes.** Archaic and hard words get word notes (word, modern form, 1913 form, gloss), in addition to `ha`.
7. **Scenes and fright.** One scene per location or dread shift (guideline 5 to 9; monster tales more; no cap; D3). The `fright-director` agent proposes `dread[]`, `silenceBefore` and the scored scare events inside the dread budget (D5). `dread.length` equals the beat count.
8. **Audit.** The `tale-auditor` agent re-runs the verify gate independently and ends with PASS or NEEDS_CHANGES. A tale is never `complete` without a named human reviewer.
9. **Audio.** `beat.audio` is `null` until that tale's own recording exists.
