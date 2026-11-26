# TATSU 1.9: build is run with `tatsuniya/` as the workspace root

Task 1.9 names `docs/hook-patches.md` as its result file. That file is owner-only (engineer lane, HARD RULES), so this record is staged here for the owner to move or append. Nothing in `docs/hook-patches.md` was touched.

Recorded by `tatsuniya-engineer` on Thu 26 Nov 2026 (from `date`). agent-checked, not owner-reviewed.

## Rule
Hook commands resolve the repo root with `git rev-parse --show-toplevel`. Open Kiro with `tatsuniya/` as the workspace root so that root is the one the hooks use. `node scripts/kiro-ready.mjs` is run from that root.

## Recorded kiro-ready runs (static mode, no `--live`)

| Run from | Command | Result |
|---|---|---|
| `tatsuniya/` (root) | `node scripts/kiro-ready.mjs` | `PASS 177   FAIL 0   MANUAL 1   PLANNED 1`, `READY`, exit 0 (took about 2 minutes) |
| `tatsuniya/docs/` (sub-directory) | `node ../scripts/kiro-ready.mjs` | `PASS 161   FAIL 16   MANUAL 1   PLANNED 1`, `NOT READY`, exit 1 |

The 16 sub-directory failures are all the same row type, one per agent file (a11y-perf-auditor.json, fright-director.json, narration-pipeline.json, plate-brief-writer.json, plate-renderer.json, provenance-checker.json, sound-designer.json, tale-auditor.json, tale-compiler.json, task-auditor.json, tatsuniya-conductor.json, tatsuniya-engineer.json, tatsuniya-qa.json, tatsuniya-reviewer.json, transcript-proofreader.json, visual-reviewer.json): `kiro-cli validate: Error: Encountered io error: No such file or directory (os error 2)`. `kiro-cli` looks for `.kiro/agents/` relative to the directory it runs in, so it fails from a sub-directory.

## Not shown
- That a hook fires in Kiro from a sub-directory: not run, and no log line shows it.
- `--live` mode: not run (spends credits).
