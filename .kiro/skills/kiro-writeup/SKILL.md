---
name: kiro-writeup
description: Write the "how we used Kiro" section of the Devpost submission or the README from the repo's own evidence. Use when preparing the Devpost write-up, the README Kiro section, or when someone asks how Kiro was used on Tatsuniya.
---
# Kiro write-up (Tatsuniya, Costume Contest)

Facts only. Every sentence points at a file, a log line, a commit or a command output. No evidence, no sentence. Start from the skeleton in `docs/kiro-writeup.md` and fill only what the sources below support.

## Sources, in this order
1. `docs/kiro-usage-tracker.md`: the feature table and its statuses ("seen live", "script tested only", "not run").
2. `.kiro/hooks/logs/blocks.jsonl`: real refused writes (hook, rule, file, reason, time). Count with `wc -l`. If the file does not exist, no hook has been seen blocking inside Kiro: write that.
3. `.kiro/hooks/logs/sessions.jsonl` and the `[auto]` entries in `docs/devlog.md`.
4. `docs/devlog.md` `[live]` entries, `docs/devlog.md` (section Kiro usage log) and `docs/hook-patches.md`: what happened, and what was done outside Kiro.
5. `git log`: which work came from which agent, workflow or hand edit. If nothing is committed yet, say so.
6. `.kiro/` itself and the output of `node .kiro/hooks/tests/run.mjs`, `node scripts/kiro-ready.mjs` and `node scripts/traceability.mjs --check`, run now.

## Structure
- **Specs:** the umbrella and the focused specs, how many tasks are ticked and unticked, counted now from the `tasks.md` files (`grep -cE '^\s*- \[x\]'` and `'^\s*- \[ \]'`), and the contradictions found while writing them (`docs/spec-issues.md`).
- **Steering:** each file, its inclusion mode (always, fileMatch, auto, manual) and one moment a rule changed an agent's output, with evidence.
- **Hooks:** each rule, its violating and compliant fixtures, the runner's printed totals, and a real block quoted from `blocks.jsonl` only if one exists. State the shell-guard bypass limit and the hash-manifest backstop.
- **Agents, skills, workflows:** each agent and its permission rules; the independent auditor and reviewer lanes; the artifact each produced. A workflow is described as run only if a run output exists.
- **Power:** `powers/tatsuniya/`, what is in it, and whether it was installed (recorded in `docs/kiro-usage-tracker.md`).
- **MCP:** servers in `.kiro/settings/mcp.json`, enabled or disabled and why; what each was used for in a session, or "not used".
- **Property tests and the tale pipeline:** what exists in code, or "not built yet".
- **What was not done in Kiro, and what did not work:** name it plainly.

## Never
- Invent a block, a count, a quote, a test result or a ticked-task total.
- Say a hook "caught" something unless it is in `blocks.jsonl`; say a workflow ran unless output exists; say a feature was seen live unless the tracker says so.
- Paste a secret, a key-like string or an `.env` value.
- Describe Hausa review, narration or plate review as done unless `docs/review-packs/` or `docs/narration/` records it.
