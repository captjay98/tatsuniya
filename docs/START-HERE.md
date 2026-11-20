# Start here (18 Nov 2026)

One page for the first build session. Longer history is in `docs/devlog.md`; decisions are in `docs/decisions.md` (D1 to D22); open questions are in `docs/spec-issues.md`.

## Run it hands-off

You start one interactive Kiro session; the `tatsuniya-conductor` agent runs the build inside it, and your only job is the review at the end (written 18 Nov 2026; runbook `docs/AUTOPILOT.md`).

```
cd ~/projects/tatsuniya
set -a; . ./.env; set +a
kiro-cli chat --agent tatsuniya-conductor
```

Then paste the first-message block of `docs/AUTOPILOT-PROMPT.md`. Trust the folder when asked. Do not add a `--model` flag: whether a session model outranks an agent's own `model` is UNVERIFIED, so the conductor makes each reviewer report its model and BLOCKs a reviewer that is not `claude-opus-5.5`. Tool approval: the lanes' allow rules cover the commands in the "Commands per lane" table of `docs/AUTOPILOT.md`; whether a subagent's unlisted command raises a prompt is UNVERIFIED (if the session waits for approval, approve it once or stop and read the ledger).

**Prerequisites: none are required.** Recommended before you start:
- Top up Spitch (balance is 0). Without it narration runs with the fake provider and real audio is recorded as BLOCKED with the exact command; nothing is faked.
- `npx wrangler login`. Without it the run builds and verifies locally and stops at a deploy-ready state; the real deploy is recorded as BLOCKED.
- A baseline: the repo has one commit ("initial Tatsuniya repo") but the tree is dirty. Commit your work yourself, or run `bash scripts/checkpoint.sh --dry-run` then `bash scripts/checkpoint.sh` (a LOCAL commit on `autopilot/run-1`; it refuses `main`, never pushes). Agents never commit; with neither, nothing is committed.

**Watch:** the session itself; `node scripts/ledger.mjs resume` in a second terminal (stage, open batches, last verdict, blockers); `tail -f .kiro/hooks/logs/sessions.jsonl` and `blocks.jsonl` in the same terminal (the conductor's first action is a hooks self-check that reports whether Kiro fired the hooks in your session).

**Stop:** `touch .autopilot-stop` (checked before every delegation), or type in the session.

**Resume** after a stop, a crash or a compaction: `rm .autopilot-stop`, start the same session command, and paste the restart block of `docs/AUTOPILOT-PROMPT.md`. The ledger (`docs/RUN-LEDGER.json`), not the old conversation, says where to continue.

**What you review at the end:** `docs/MORNING-REPORT.md` first; then `cd review && python3 -m http.server` and open it (Hausa proofreading queue with scan crops and proposed Boko, plate gallery, voice and fake-vs-real narration status, QA screenshots at three viewports, fright curves, defects, decisions, BLOCKED list with commands); record your decisions; then sign in your own shell: `REVIEW_AS_OWNER=1 node scripts/apply-review.mjs`. Until you do, every tale is a "Modern Boko draft", agent-checked, never reviewed or complete. Open points with recommendations (hooks in your session, credit cost, branch vs worktree, what may not finish): `docs/AUTOPILOT.md`, "Open points".

## Verdict: no blockers; the hook patches are applied

Checked on 18 Nov 2026 (commands in brackets):

- Specs: 10, all with requirements, design and tasks; 109 requirements, 550 criteria all covered, 277 tasks, none ticked (TATSU-R7 and tasks 5.1 to 5.7 were added on 18 Nov for the autopilot kit) (`node scripts/traceability.mjs --check`: "traceability.md is current").
- Node tests: 300 of 300 pass (re-run 18 Nov after the eight-workflow change) (`node --test ./scripts/tests/*.test.mjs`; the bare directory form misreports one failure, use the glob; output in `docs/evidence/autopilot/final-checks.txt`).
- `kiro-ready` static: PASS 178, FAIL 0, MANUAL 3, PLANNED 12, "READY" (`node scripts/kiro-ready.mjs`; the owner applied hook patches 5 to 7 on 18 Nov, runner 1382/1382, see "Blockers" below).
- Agents: 18 load as v3 format (`kiro-cli agent list`), each with a `model` (five reviewers `claude-opus-5.5`, the rest `auto`); the smoke run passed 18 of 18 (`docs/evidence/agents/smoke-summary.md`).
- Tools present: node v26.3.0, npm, bun, pnpm, wrangler, npx, agy, Orca CLI, Android emulator (Pixel 5 AVD, Chrome 91).
- Secrets: `.env` holds `SPITCH_API_KEY` (valid on 18 Nov: voices endpoint 200, a Hausa synthesis returned an Ogg Opus file). It is git-ignored and listed in `.kiroignore`, so a Kiro agent cannot read it. There is no `.env.example`; the scaffold task creates it.
- Four commits exist on `main` (the initial repo, the `.kiro` baseline and two D26 notes on 20 Nov 2026); later work is uncommitted until the owner runs `bash scripts/checkpoint.sh` (dry run first with `--dry-run`). Remote repo: later (D14).
- Live hook behaviour inside an interactive Kiro session is unverified: `sessions.jsonl` has 19 rows, all from headless runs of 18 Nov (SessionStart/Stop hooks fire there); no `blocks.jsonl` exists. See `docs/evidence/autopilot/interactive-findings.md`. The conductor's first action reports it for your session.

### Blockers, exactly

None. The owner applied hook patches 5, 6 and 7 on 18 Nov 2026 (`TATSU_OWNER_EDIT=1 bash scripts/owner-apply-patches.sh --apply`: `1382/1382 checks passed`, `RESULT: PASS`; then `node scripts/kiro-ready.mjs`: PASS 168, FAIL 0, READY, re-run by the orchestrator). The hooks now enforce the dread budget, `guard-secrets` enforces its path rules, and `audio-label` exists. FRIGHT 0.1 is satisfied in fact; tick it in the first build session after `post-task-verify` is green, because `tick-gate` only allows a tick after a green run.

Still yours, blocking nothing: the Hausa glance at "tsoro" and "Ga ta nan", the voice ear test, and a Spitch top-up before any live narration (the balance is 0; for seven tales the expected project total is about $7 to $10 and a safe top-up is $15, `docs/narration/cost-estimate.md`). There is no Spitch licence blocker (D10). Patch 8 is applied: `scripts/narrate.mjs` has no licence read and sends real-provider audio to `public/audio/<slug>/`.

## Hook patches: done (18 Nov 2026)

Backup of the previous files: the `tatsu-owner-backup-20261118-134948-aCT8rE` folder in the system temp directory. Start with `bash scripts/owner-unblock.sh` (read-only: what blocks the build and the exact next commands). The next owner patch is patch 9 (`no-secret-read` stops blocking prose): `TATSU_OWNER_EDIT=1 bash scripts/owner-unblock.sh --apply` installs it and verifies the tree; `bash scripts/owner-unblock.sh --commit` shows what `scripts/checkpoint.sh` would commit and asks first. The patch alone: `TATSU_OWNER_EDIT=1 bash docs/owner-patches/patch-9/apply.sh` (dry run), then add `--apply`. What it holds: `docs/owner-patches/patch-9/README.md`. The old patch 5 to 7 bundle was applied and removed.

## Decided on 18 Nov (override any time)

Made by the assistant under the owner's delegation ("you can decide all of these open decisions"); full text in `docs/decisions.md`. To override, add a new dated decision there; do not edit these.

- **D15 Top level:** "Nightmare (tsoro)", id `nightmare`, above Full Dark. Glance at the Hausa word; not blocking.
- **D16 First run:** Night (or the tale's own level if lower), then each tale's own level capped by the reader's max intensity; Reduced Motion forces Gentle. Closes SI-24. Key `firstRunLevel` in `config/fright.json`.
- **D17 Voices:** provisional male `aliyu`, female `amina`; the default map alternates by build order (odd male, even female; D22 order: male `auta-dodo`, `lion-leopard`, `water-of-ladi`, `baby-witch-town`; female `gizo-greedy-birds`, `dodo-magic-door`, `cheated-death`) in `config/voices.json`; re-encode to about 28 kbps mono 24 kHz. Confirm by ear with `docs/narration/voice-samples/`; a swap is two ids.
- **D18 Marketing:** home at `/`, shelf at `/shelf` (MKT-OP1); screenshots in `docs/evidence/ui/` (OP2); trailer voice narrator-male (OP3); "Ga ta nan" in the trailer, ear check pending (OP4); clips only within 600 KB per tale (OP5).
- **D19 Dread budget:** one table of starting numbers (peak threshold 4, at most 3 peaks, total score 18, recovery 8 seconds, 2 vibration pulses; level caps 0 / 3 / 4 / 5); tune after playing.
- **D20 Citation (SI-51 resolved):** "EN pp. 408-410 · HA p. 151" for `auta-dodo` is correct. The main telling ends "That is all." on p. 410; the p. 412 sentence belongs to the variant, which the compiler strips. The earlier suggestion of "408-412" was wrong. The checker now compares the main telling (`mainTellingEndsWith`). The Hausa text runs pp. 151-152.
- **D22 Launch set of seven (owner, 18 Nov):** seven launch tales, not ten. Five scary, late-night tales (`auta-dodo`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`) and two gentle ones (`gizo-greedy-birds`, `lion-leopard`). `goat-hyena`, `gizo-hyena-cubs` and `gizo-lion` are stretch: built only if time remains, shown as "Coming", never advertised. Free tier `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`; Night Edition = the seven-tale bundle. Say "seven tales, with more to come". Your review order follows the build order. 4,455 Hausa words, 59 plan minutes. Risk: roughly 40 to 60 scenes of art and seven proofreading sessions; the two heaviest tales are last so a squeeze costs the least valuable ones, and the product may ship at five or six.

## Still yours (none blocks the scaffold)

- The voice pair by ear, and a glance at `tsoro` and "Ga ta nan".
- `agy` output terms, and the pack clip budget after the first measured pack ("Points still open" in `docs/decisions.md`).
- Committing the work since the baseline (`bash scripts/checkpoint.sh --dry-run`, owner).

## How to start the session

```
cd ~/projects/tatsuniya
set -a; . ./.env; set +a      # puts SPITCH_API_KEY in this shell's environment only; Kiro cannot read the file
kiro-cli chat                 # manual session; for the hands-off run use --agent tatsuniya-conductor (top of this file)
```

Then check that agents, steering, hooks and MCP loaded (`/config` or `kiro-cli agent list`). Hooks fire only when this folder is the workspace root.

## Build order (from `.kiro/specs/corpus-and-tale-pipeline/tasks.md`, decisions D2, D5, D14)

1. Owner runs the apply command above (FRIGHT 0.1, or records it as deferred).
2. Local scaffold: DEPLOY 1.1 to 1.3 (`package.json`, stable `@tanstack/react-start` per `docs/framework-pins.md`, blank root route, `.env.example`, no secrets in the bundle). Record the package manager and Node version pins first.
3. Port the mock into the app, do not regenerate it (D8). First fixes: the `100dvh` blank screen at 360x640 on Android 11 (`docs/evidence/device/README.md`), the 360 px header wrap, the dark plate, the long-beat overlap.
4. Tales one at a time, in the D22 order: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town` (the seven launch tales); then, only if time remains, the stretch tales `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`. Per-tale checklist: proofread transcript, compile, scenes and plates (empty plate plus a creature cutout), sound design, narration with the two voices, fright config, QA matrix, your sign-off as the named Hausa reviewer.
5. Marketing site (`.kiro/specs/marketing-site`, 40 tasks), the inner-page polish gate (screenshots at 360, 390 and 1440 reviewed by you), then `/judges`.

Suggested first prompt: "Read docs/START-HERE.md and .kiro/README.md, run `node scripts/kiro-ready.mjs` and the traceability check, then start DEPLOY 1.1 red first."

## Art (D11)

`agy` works: `agy --model gemini-4-hydrogen-medium --effort medium --print-timeout 300s --mode accept-edits -p "<prompt>"` produced a 1376x768 plate in about 93 seconds (`docs/evidence/art/agy-test.md`). Two things to design for: the test plate had the monster baked in (production needs an empty plate plus a creature cutout), and it was 1.35 MB PNG against the 250 KB target (convert to AVIF/WebP). Record tool, prompt, date and terms in `art/briefs/<tale-id>.md`. Every plate needs your review.

## Deadlines

- Kiro credit request: 1 Dec 2026, 12:00 PT.
- Submission freeze: 4 Dec 2026, 2:00 pm PT. Costume Contest category (D13). Run the `submission-checklist` skill the day before.

## What I did not verify

- Any hook firing inside a live Kiro session; `stop-gate` blocking; `PostTaskExec` triggering.
- The owner-apply command was run by the owner on the real repo on 18 Nov (patches 5 to 7, 1382/1382, RESULT: PASS); I did not re-run the apply itself.
- That the eight workflows run (none has; `demo-rehearsal` and `render-plates` are new on 18 Nov and exist only as JSON checked by `scripts/tests/workflows.test.mjs`).
- Touch drag on the mock lamp (not tested).
- Audio, the Seven Stones game and the Tsinke gate in the mock (not tested).
- That `agy` can produce plates in the batch volume needed (one plate tested).
