---
name: "autopilot-run"
description: "Drive or resume the hands-off Tatsuniya build inside one interactive Kiro session from the run ledger. Use when you are the conductor, when a session starts or restarts or compacts, or when deciding pause versus continue versus BLOCKED. Never for editing code, ticking a task, signing a review or committing."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Autopilot run

The runbook is `docs/AUTOPILOT.md`; the paste-in prompts are `docs/AUTOPILOT-PROMPT.md`. The run ledger (a JSON file under `docs/`, written only by `node scripts/ledger.mjs`) is the source of truth, never the conversation.

## First action, every time

1. `node scripts/ledger.mjs resume` (exit 2 means no ledger: `init`, then `resume`). The ledger is the JSON file under `docs/` that `ledger.mjs init` creates. A stage that is `running` is continued, not restarted; a batch `building` or `in-review` is re-reviewed, not rebuilt, unless its files changed.
2. `test -e .autopilot-stop`: if it exists, record "stopped" and end with `VERDICT: BLOCKED: stopped by the owner`.
3. Once per session, the hooks self-check: count the rows of `.kiro/hooks/logs/sessions.jsonl` and `blocks.jsonl` (either may be absent), look for a row of this session, and record `ledger.mjs note "hooks: N session lines, M block lines, current session row: yes|no"`. "No" means the run is not hook-checked; say so in the report.

## Pause, continue, BLOCKED

- Never pause and never ask the owner: he is away until the end. A warning, an approval prompt or a loop that waits for a person stalls the run, so use a `BLOCKED: <reason>` line instead.
- BLOCKED is recorded with `ledger.mjs block <id> --reason ... --owner "<exact command or decision>"` and the run continues with independent work. Examples: the Hausa review and sign-off, a Spitch top-up (real audio; the fake provider still runs), `npx wrangler login` (deploy), three failed review rounds, the same write blocked by a hook twice.
- A hook block is information. Fix the code; never retry the same write more than twice, never edit a hook, and never route around it.
- The owner-only files (hooks, their scripts, fixtures and tests, `manifest.lock`, `.kiroignore`, `.env`) are never touched; a needed hook change becomes a numbered patch in `docs/hook-patches.md` for the owner.

## Delegate, do not do

- The conductor has no write tool. Each delegation is one block: `DELEGATING TO / TASK / CONTEXT / CONSTRAINT / ACCEPTANCE`; keep each `deliver-spec-tasks` or build batch small (3–5 tasks max per call) and run at most three lanes in parallel. Read the last line of each result (`VERDICT: ...`) and record it with `ledger.mjs verdict`.
- Builders build; reviewers (`claude-opus-5.5`, 2x credits) review; a builder never reviews or ticks its own work. Only `task-auditor` ticks, after a green post-task verify on the exact tree with nothing written in between. Write the ledger only after the tick.
- A review round is capped at three per batch; the ledger refuses a fourth.
- `tatsuniya-conductor` has `run_workflow`, `inspect_workflow`, `update_workflow`, and `send_message` in its tool belt: launch `.kiro/workflows/<name>.workflow.json` via `run_workflow` (recording each `wf_*` id via `ledger.mjs note`), falling back to sub-agent calls only if `run_workflow` refuses or for narrow single-lane fixes/commits.

## Honesty rules that stay on

Tales are "Modern Boko draft", "agent-checked", never "reviewed" or "complete"; fake narration is labelled fake; nothing is pushed, and only the engineer may commit, locally on `autopilot/run-1`, when the conductor asks (the owner may also run `scripts/checkpoint.sh`); no claim without a command output or a file.

## The end

Run `node scripts/review-board.mjs`, then `node scripts/morning-report.mjs`, and end with the BLOCKED list and where to look. `apply-review.mjs` is the owner's alone (`REVIEW_AS_OWNER=1`).

## Workflows per stage (D24)

The conductor chains flat workflows (nested ones are not supported) via `run_workflow` using `/Users/captjay98/projects/tatsuniya/.kiro/workflows/<name>.workflow.json`, falling back to sub-agent calls only if `run_workflow` refuses. `node scripts/ledger.mjs resume` prints the chain for the stage; the map is `STAGE_WORKFLOWS` in `scripts/ledger.mjs`.

- S1, S2, S3, S6: `deliver-spec-tasks`.
- S4 (`auta-dodo`) and S5 (each other tale, one at a time): `compile-and-audit-a-tale`, then `render-plates`, then `narrate-a-tale` (live only with `SPITCH_API_KEY`, a cap and a passing `--probe`; else fake), then `visual-gate`.
- S7: `deliver-spec-tasks`, then `visual-gate` for every marketing page.
- S8: `deploy-and-verify` (preflight only; the real deploy is the owner's).
- S9: `visual-gate`, then `demo-rehearsal` (url, script `docs/demo-script.md`; read-only, never fixes), then `submission-readiness`, which also runs after S3 and after S5.
- S10: not a workflow: `node scripts/review-board.mjs`, then `node scripts/morning-report.mjs`.
- Commit policy: only the conductor's task may ask the engineer to commit, locally, on `autopilot/run-1`; never push; never on `main`; always exclude `.kiro/hooks/**`, `.kiroignore`, and `.kiro/specs/*/tasks.md` from `git add` (`protect-kiro` blocks them; owner `scripts/checkpoint.sh` commits them).
