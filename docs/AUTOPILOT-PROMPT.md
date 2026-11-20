# Autopilot prompt

Start the session first:

```
cd ~/projects/tatsuniya
set -a; . ./.env; set +a
kiro-cli chat --agent tatsuniya-conductor
```

Optional before you start: `bash scripts/checkpoint.sh --dry-run`, then `bash scripts/checkpoint.sh` for a local commit on
`autopilot/run-1` (never main, never pushed). Without it nothing is committed.

## First message (paste this)

```
Run the Tatsuniya autopilot. Your first action: node scripts/ledger.mjs resume (if it exits 2, run node scripts/ledger.mjs init, then resume). Then read docs/AUTOPILOT.md and do the hooks self-check it describes before any stage. Run stages S0 to S10 from the ledger until it says DONE or every remaining item is BLOCKED. Policy: never pause and never ask me anything; I am away until the end. A decision only I can make, a credit top-up, a login, the Hausa review, or three failed review rounds becomes a BLOCKED item with its exact owner command in the ledger, and you carry on with independent work. Check test -e .autopilot-stop before every delegation and stop at once if it exists. Tales are Modern Boko drafts, agent-checked, never reviewed, never complete. Never commit, push, or touch hooks, manifest.lock, .kiroignore or .env. When done or all blocked: run node scripts/review-board.mjs, then node scripts/morning-report.mjs, and end with the list of blocked items and where to look.
```

## Restart or after a compaction (paste this)

```
Resume the Tatsuniya autopilot. Do not trust the earlier conversation. Your first action: node scripts/ledger.mjs resume, then read docs/AUTOPILOT.md, then continue from what the ledger says (a running stage is continued, not restarted). Same policy as before: never pause, never ask me, BLOCKED items with owner commands, test -e .autopilot-stop before every delegation, no commits, no hook edits. Re-run the hooks self-check once and record it. When the ledger says DONE or all remaining items are BLOCKED, run node scripts/review-board.mjs then node scripts/morning-report.mjs and end with the blocked list.
```

## Stop, and what you review

- Stop: `touch .autopilot-stop` in the repo, or type in the session. Resume: `rm .autopilot-stop` and paste the restart block.
- Review at the end: `docs/MORNING-REPORT.md`, then `cd review && python3 -m http.server` and open it, then sign in your own
  shell with `REVIEW_AS_OWNER=1 node scripts/apply-review.mjs`.
