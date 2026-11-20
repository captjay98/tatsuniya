---
inclusion: always
---
# Evidence and the devlog

The Kiro write-up, the devlog and the parity checklist are built from evidence only (`kiro-writeup` skill).

- `docs/devlog.md`: when a meaningful piece of work ends, add a short `[live]` entry: what was done and what surprised us, failures included. `[auto]` entries (commit subjects, ticked tasks) are written by the `devlog-auto` Stop hook once it has run.
- `docs/devlog.md` (section Kiro usage log): one row per piece of work, naming the Kiro feature that ran (steering, hook, agent, workflow, MCP) and what was done outside Kiro. Take dates from the `date` command.
- `.kiro/hooks/logs/blocks.jsonl` and `sessions.jsonl`: the only proof a hook fired inside Kiro. They are written by the hooks; never edit, clear or fabricate them.
- `docs/hook-patches.md`: every change to an owner-only file (hooks, scripts, fixtures, tests, `.kiroignore`, `manifest.lock`), why, and the evidence.
- `docs/spec-issues.md`: every contradiction or gap found across the plan, specs, steering, contract and mocks.
- `docs/kiro-usage-tracker.md` and `docs/START-HERE.md`: say plainly what is not yet proven (hook firing inside Kiro, ticked tasks, workflow runs, a live deploy).
- Commit only when the owner asks. Never claim a commit that does not exist.
