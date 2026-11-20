---
name: "new-tale"
description: "Take one of the seven locked launch tales (or, only if time remains, one of the three stretch tales) from a raw corpus candidate to a compiled, audited tale with fright curve, plate briefs, word notes and a native-review pack, end to end. Use when starting a tale or when someone asks what is left before a tale can be called complete."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# New tale, end to end

One tale at a time. Each stage names who does it, what it writes and what proves it. A stage that cannot run yet (a script that does not exist, a missing scan, no reviewer) is reported as blocked; never skipped and never faked. Launch tales are the seven with `launch: "locked"` in `corpus/candidates.json` (D22), built in this order: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`; the stretch tales (`launch: "stretch"`: `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`) start only after all seven are done and are never advertised as launch tales; the titles and sources come from that file only.

| # | Stage | Who | Writes | Proof |
|---|---|---|---|---|
| 0 | Confirm the tale is locked (or stretch, and the seven are done) and the previous tale in the D22 order is done; read its candidate (`corpus/candidates/<id>.md`) and scan pages | engineer | nothing | the candidate's `launch` value and page list |
| 1 | Raw to clean: apply the five cleanup rules of the master plan §B (apparatus to notes, Ajami gibberish, headers, hyphenation) | owner or engineer | `corpus/clean/<id>.json` (draft) | open decision TATSU-SI-2: cleanup output is not a proofread |
| 2 | Proofread against the scans (`proofread-transcript` skill, agent `transcript-proofreader`); a person supplies the images | proofreader, then a Hausa reader | `corpus/proofread/<id>.md` | records say `agent-vision` until a human signs |
| 3 | Compile (`compile-tale`, agent `tale-compiler`) | compiler | tale JSON, `corpus/clean/<id>.boko.md` | `node scripts/verify-tales.mjs <id>` output pasted |
| 4 | Independent audit (agent `tale-auditor`) | auditor | nothing | `PASS` or `NEEDS_CHANGES`; at most 2 rounds, then ask the owner |
| 5 | Fright curve (agent `fright-director`), applied by the engineer | director, engineer | `fright` block | `fright-budget` and `silence-check` hooks; `dread.length` equals beats |
| 6 | Plate briefs and alt text (`plate-brief-art-direction`, agent `plate-brief-writer`) | writer | `art/briefs/<id>.md` | brief per scene; `baby-witch-town` shows no violence |
| 7 | Word notes and Hausa review pack (`hausa-review`) | engineer | `docs/review-packs/<id>.md` | the owner or a native reviewer fills the verdicts, never the agent |
| 8 | Narration: synthetic with `synthetic-narration`, or human with `narration-handoff` | engineer, narrator | `public/audio/<id>/` | `beat.audio` stays `null` until the files exist |
| 9 | Evaluate (`tale-eval`) | auditor, a11y auditor | report | all rows PASS or named UNVERIFIED |
| 10 | Complete: a named native reviewer signs; set `review.by`, `review.date`, `haSha256` | the reviewer, the owner | tale JSON | `verify-tales` passes; the label "Modern Boko draft" disappears |

Rules for every stage
- Print text changes only to fix an OCR fault against the scan. `ha` re-spells it; it never changes a word.
- Never set `complete`, a reviewer, a hash or an audio path yourself.
- Record the work in `docs/devlog.md` (section Kiro usage log) and, when a piece ends, `docs/devlog.md`.
- If a stage's input is missing (no scan, no clean transcript, no reviewer), stop and say exactly which.
