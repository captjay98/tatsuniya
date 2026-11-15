---
name: compile-tale
description: Turn a proofread golden transcript into a tale JSON (beats, scenes, notes, fright block). Use when adding a tale, or re-splitting one into beats.
---
# Compile a tale

Inputs: `corpus/clean/<tale-id>.json` (proofread), the page scans, and the tale schema in the repo.

1. Confirm the golden transcript has a `proofread` record on every paragraph. If not, stop: run the `proofread-transcript` skill first.
2. Split each paragraph at sentence ends into beats of 1 to 3 sentences. Do not split inside a quotation. A sung refrain becomes its own beat with `isChant: true`.
3. For each beat set: `n`, `text` (copied exactly), `en` (the printed translation for the same passage), `sourcePage`, `sceneId`, `artFocus`, `artZoom`, `monster`, `notes[]`, `hotspots[]`, `audio: null`.
4. Check before saving: join the beats of each paragraph with a single space, join paragraphs with a blank line, and compare with the golden transcript character for character. If it differs, you changed something; undo it.
5. Move folklorist variants and comparative notes into `notes`. Archaic spellings and hard words become word notes (word, modern form, gloss), never a second Hausa text.
6. Define 3 to 5 scenes (`id`, art path, alt text). Leave `fright` for the `fright-director`.
7. Fill the `review` fields as the tale schema defines them, with `status: draft` and no reviewer. Never set `complete`.
8. Run `node scripts/verify-tales.mjs <tale-id>` and keep its output. Hand the tale to the `tale-auditor`.
