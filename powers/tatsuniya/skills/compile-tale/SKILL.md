---
name: "compile-tale"
description: "Turn a proofread golden transcript into a tale JSON (beats, scenes, notes, fright block). Use when adding a tale, or re-splitting one into beats."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Compile a tale

Inputs: `corpus/clean/<tale-id>.json` (proofread), the page scans, and the tale schema in the repo.

1. Confirm the golden transcript has a `proofread` record on every paragraph. If not, stop: run the `proofread-transcript` skill first.
2. Split each paragraph at sentence ends into beats of 1 to 3 sentences. Do not split inside a quotation. A sung refrain becomes its own beat with `isChant: true`.
3. For each beat set: `n`, `colonial1913` (copied exactly from the golden transcript), `ha` (that text re-spelled in modern Boko: spelling, hooked letters, word division and punctuation only; same words, same order), `en` (the printed translation for the same passage), `sourcePage`, `sceneId`, `artFocus`, `artZoom`, `monster`, `notes[]`, `hotspots[]`, `audio: null`. Write every spelling change to `corpus/clean/<tale-id>.boko.md` (beat, print form → modern form). If you are unsure of a modern form, keep the print form in `ha` and list it as `unsure` for the reviewer.
4. Check before saving: join the `colonial1913` of each paragraph's beats with a single space, join paragraphs with a blank line, and compare with the golden transcript character for character. If it differs, you changed something; undo it. Then check each beat's `ha` has the same word count as its `colonial1913`, except for word-division changes listed in the change list.
5. Move folklorist variants and comparative notes into `notes`. Archaic and hard words also get word notes (word, modern form, 1913 form, gloss).
6. Define 3 to 5 scenes (`id`, art path, alt text). Leave `fright` for the `fright-director`.
7. Fill the `review` fields as the tale schema defines them, with `status: draft`, `needsNativeReview: true`, no reviewer, and `haSha256` computed from the beats' `ha`. Never set `complete`.
8. Run `node scripts/verify-tales.mjs <tale-id>` and keep its output. Hand the tale to the `tale-auditor`.
