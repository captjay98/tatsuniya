# Tale audits (agent-checked)

Source: verdict notes in `docs/RUN-LEDGER.json` (rows `s5-*-audit`, 26 Nov 2026; earlier rows for `auta-dodo`, `lion-leopard`, `cheated-death`, `baby-witch-town` and `dodo-magic-door` narration). The auditor is the `tale-auditor` agent. Each auditor reported its own model as `claude-opus` or `claude-opus-5.5`; that is a claim, not proof, from inside the session. A PASS here is an agent check, not a human review. Every tale is still a "Modern Boko draft" with `needsNativeReview: true` until Jamal Ibrahim Umar signs it.

| Tale | Verdict | Round | Date | Blockers | Main should-fix items |
|---|---|---|---|---|---|
| `auta-dodo` | PASS | earlier rows (3 batch rows) | earlier rows (3 batch rows; dates not re-read) | 0 | see the earlier ledger rows |
| `gizo-greedy-birds` | PASS | 1 | 26 Nov 2026 | 0 | hotspots not carried into the tale JSON (PL-9); no word notes |
| `lion-leopard` | PASS | 1 (an earlier round-3 row also exists) | 26 Nov 2026 | 0 | hotspots not carried (PL-9); no word notes |
| `dodo-magic-door` | PASS | 2 (round 1 NEEDS_CHANGES) | 26 Nov 2026 | round 1: B1, beat 6 `ha` `futa` to `fita` was a word change. Closed: `futa` restored, new `haSha256` begins `ec79be39`, `verify-tales` 0 faults | placeholder `sourceSpread` boxes (UI-11); 1 scene |
| `water-of-ladi` | PASS | 1 | 26 Nov 2026 | 0 | no word notes; hotspots not carried |
| `cheated-death` | PASS | 1 | 26 Nov 2026 | 0 | no word notes; hotspots not carried |
| `baby-witch-town` | PASS | 1 | 26 Nov 2026 | 0 (FRIGHT-R6.1 passed: 7 plates with no figure, blood or milk; 0 hotspots; layers `[]`) | no word notes; brief status line stale; footnote digits 1 to 32 inside `ha` |

## Owner items (logged, not fixed)

- Hotspots not carried into the tale JSON (PL-9) in `gizo-greedy-birds`, `lion-leopard`, `cheated-death` and `water-of-ladi`.
- No word notes in any of the six tales audited on 26 Nov.
- Footnote digits left inside `ha` and so narrated: `lion-leopard`, `water-of-ladi`, `baby-witch-town` (1 to 32).
- `isChant` is false on the `lion-leopard` song and the `water-of-ladi` refrain.
- Flat dread curve on `dodo-magic-door` and `water-of-ladi`.
- `dodo-magic-door`: placeholder `sourceSpread` boxes (UI-11) and 1 scene.
- `cheated-death` scene 4 cutout: the head faces forward.
- `baby-witch-town`: brief status line is stale; faint red tones on scenes 2, 6 and 7 to confirm at 360 px.
- `hikima` copies the last beat (`gizo-greedy-birds`, `dodo-magic-door`).
- ~~`narrator.name` reads "No narration yet" while synthetic audio is attached.~~ Fixed 26 Nov 2026: `narratorFor` now gives "Synthetic voice (Gemini)" on all 7 tales (verify 20 passed, 0 failed, 0 skipped).
- Footnote markers were stripped from `ha` in `lion-leopard`, `water-of-ladi` and `baby-witch-town` (owner ruling; `colonial1913` unchanged). The synthetic audio for the stale beats was narrated from the old `ha` and needs a live re-narration by the owner (beats listed in the 26 Nov devlog entry). No live call was made.
- Stale align notes.
- Commercial-use terms of the plates are NOT confirmed.
- **New:** `public/audio/dodo-magic-door/06.synthetic.opus` was narrated from the old `ha` (`fita`). It needs a live re-narration after the Hausa reader rules on `futa` (`corpus/clean/dodo-magic-door.boko.md`, line 9, UNSURE). No live call was made.
