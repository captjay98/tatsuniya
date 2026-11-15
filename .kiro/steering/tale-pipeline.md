---
inclusion: auto
name: tale-pipeline
description: Use when compiling, splitting or editing a tale, turning a proofread corpus transcript into a tale JSON (beats, scenes, notes, fright block), or checking one.
---
# Tale pipeline

1. **Source.** The tale's text is the proofread printed text in `corpus/clean/<tale-id>.json` (paragraphs, each with its page and a `proofread` record). Decision (Jamal, 2026-11-15): one Hausa text only, the print. There is no modernised text anywhere. Modern spellings live only in per-word notes.
2. **Proofread first.** Run the `transcript-proofreader` agent on the scan pages. The caller supplies the page images; the agent cannot fetch them. Nobody compiles from raw OCR.
3. **Compile.** The `tale-compiler` agent splits paragraphs into beats of 1 to 3 sentences. Join rule: beats of one paragraph are joined with a single space, paragraphs with a blank line, and the result must equal the golden transcript exactly. No omissions, no `...`, no modernising, no paraphrase.
4. **Pages.** Each beat names its `sourcePage`. If a paragraph runs onto the next page, the golden transcript records where the page break falls, and each beat takes the page its words are on.
5. **English.** One English version, the printed translation. Folklorist variants and comparative notes go into `notes`, never into a beat.
6. **Notes.** Archaic spellings and hard words become word notes (word, modern form, gloss), not a second Hausa text.
7. **Scenes and fright.** 3 to 5 scenes per tale. The `fright-director` agent proposes `dread[]`, `silenceBefore` and at most one shock. `dread.length` equals the beat count.
8. **Audit.** The `tale-auditor` agent re-runs the verify gate independently and ends with PASS or NEEDS_CHANGES. A tale is never `complete` without a named human reviewer.
9. **Audio.** `beat.audio` is `null` until that tale's own recording exists.
