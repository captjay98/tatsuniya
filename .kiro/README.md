# How Tatsuniya uses Kiro

The build system for Tatsuniya: what exists, and which event enforces each rule. It claims nothing a file or a command output does not show. History is in `docs/devlog.md`; the judge-facing summary is `docs/kiro-usage-tracker.md`.

**Not proven yet.**
- There is no application code (`src/`, `package.json` and `public/` do not exist). One spec task is ticked, `fright-engine` 0.1, by the `task-auditor` (devlog, 20 Nov 2026).
- No workflow has run. Apart from the three one-step `task-auditor` runs, no agent has done real work.
- Hooks are seen firing in an interactive Kiro CLI session: `.kiro/hooks/logs/blocks.jsonl` and `sessions.jsonl` (count with `wc -l` before quoting; the early blocks were all on the assistant's own shell commands).
- Unverified: that Kiro honours a blocking `Stop` result from `stop-gate`, and the `PostTaskExec` event.
- Hooks fire only when the workspace root is `tatsuniya/`.

## Layout

| Path | What it is |
| --- | --- |
| `steering/` | Rules loaded by mode. `always`: `product-and-scope`, `fright-and-safety`, `honesty`, `cultural-respect-and-content-safety`, `evidence-and-devlog`. The rest load by file match, by topic, or by hand. |
| `specs/` | Ten specs (`requirements.md`, `design.md`, `tasks.md`): `tatsuniya` (umbrella), `reader-engine`, `fright-engine`, `corpus-and-tale-pipeline`, `library-offline-pwa`, `class-packet-and-exam-mode`, `judges-tour-and-pricing`, `marketing-site`, `deploy`, `interfaces`. `docs/traceability.md` maps every requirement to a task. |
| `hooks/` | The enforcement layer: `*.json` registrations, `scripts/`, `fixtures/` (a violating and a compliant case per rule), `tests/run.mjs` (the one runner), `manifest.lock` (SHA-256 of the owner-only files). Owner-only; see `docs/hook-patches.md`. |
| `agents/` | Sixteen JSON agents (table below). |
| `workflows/` | Eight flat JSON workflows chained by the conductor (nested workflows are not supported). `deliver-spec-tasks` is the build loop; the rest run per tale or at the final gates. |
| `skills/` | The skills agents bind with `skill://`. `powers/tatsuniya/skills/` is generated from them (`node scripts/sync-power-skills.mjs --check`). |
| `settings/mcp.json` | Three servers: `playwright`, `context7`, `cloudflare-docs`. Rules in `steering/mcp-and-tools.md`. |
| `../.kiroignore` | What Kiro must never read (secrets, audio masters, spike answer key, dumps). |

## Hooks and the event that enforces them

A failing Post* hook only warns the user and the agent never sees it, so a rule the agent must obey is a `PreToolUse` hook (exit 2 returns the reason) or the `Stop` gate.

| Hook | Event | Rule |
| --- | --- | --- |
| `guard-secrets` | PreToolUse (write) | No `.env*`, keys or key-shaped content |
| `no-secret-read` | PreToolUse (read, shell) | No reading `.env*` or key files (patch 9: prose is not a read) |
| `protect-kiro` | PreToolUse (write, shell) | No edits to `.kiro/hooks/**` or `.kiroignore`; the shell guard is text-based and bypassable, the manifest is the backstop |
| `tick-gate` | PreToolUse (write) | A task is ticked only after the tests were green on this tree |
| `fright-budget`, `silence-check` | PreToolUse (write) | Tale JSON: the dread budget, silence before peaks, `review.haSha256` matching `beats[].ha` |
| `reduced-motion-fallback` | PreToolUse (write) | Every animation has a reduced-motion override |
| `provenance-lock` | PreToolUse (write) | Tale JSON: no `complete` without a named human reviewer, the "Modern Boko draft" label kept, hooked letters in NFC, a beat's audio belongs to its tale |
| `no-ai-plot-text` | PreToolUse (write) | Tale JSON: beats match the corpus transcript, every beat names its `sourcePage`, no `...`, no AI markers |
| `audio-label` | PreToolUse (write) | Audio kind agrees with the file name |
| `no-external-requests`, `self-hosting` | PreToolUse (write) | Nothing leaves the origin: no tracker, no third-party fonts, scripts or images |
| `bundle-budget` | PreToolUse (write) | Reader JS within 200 KB gzipped |
| `a11y-min-target` | PreToolUse (write) | Controls at least 44 px, text at least 12 px |
| `stop-gate` | Stop | End-of-turn gate (manifest, changed-file scan); blocks at most 3 times per session |
| `session-log`, `devlog-auto` | Stop | One line per turn to `logs/sessions.jsonl`; `[auto]` entries in `docs/devlog.md` |
| `build-state`, `session-rules`, `pre-task-reminder`, `red-first-reminder` | Session and task events | Re-inject state, restate rules, remind to write the test first |
| `post-task-verify` | PostTaskExec | Runs the gate; `stop-gate` is the real check if the event does not fire |

## Agents

Every agent sets `model` (the three high-judgment reviewer lanes `tatsuniya-reviewer`, `tale-auditor`, and `visual-reviewer` on `claude-opus-5.5`; the rest `auto`), binds only the MCP servers and skills it needs, and has deny rules for push, reset, clean, checkout, stash, `TATSU_OWNER_EDIT`, owner-only paths and `.env*`. Only the engineer may `git add <files>` and `git commit -m` (D24). `scripts/tests/agents.test.mjs` checks all of it without spending credits. A builder never audits its own work and never ticks a task.

| Agent | Model | Role | May write |
| --- | --- | --- | --- |
| `tatsuniya-engineer` | auto | Builder | Anything except hooks, settings, agents, spec `tasks.md`, the golden corpus, audio, art and the contract |
| `tatsuniya-conductor` | auto | Autopilot: reads the ledger, drives lanes, never edits (parked) | nothing (the ledger only through `scripts/ledger.mjs`) |
| `tale-compiler` | auto | Compiles a proofread transcript into a tale | `public/data/tales/**`, `corpus/clean/*.boko.md` |
| `transcript-proofreader` | auto | Pre-checks paragraphs against scans; proposals only | `corpus/proofread/**` |
| `provenance-checker` | auto | Checks cited pages against the public scan | `docs/evidence/provenance/**` |
| `plate-brief-writer`, `plate-renderer` | auto | Scene briefs; renders plates and cutouts with `agy` | `art/briefs/*.md`; `public/art/**` |
| `sound-designer` | auto | Synthesised WebAudio fright sound | `src/**`, `tests/**`, `e2e/**` |
| `fright-director` | auto | Advisor (returns a patch) | nothing |
| `narration-pipeline` | auto | Plans and checks narration | narration manifests |
| `tatsuniya-qa`, `a11y-perf-auditor` | auto | Browser QA matrix; accessibility and budget audit | `docs/evidence/qa/**`, `docs/evidence/ui/**` |
| `tale-auditor` | claude-opus-5.5 | Independent tale audit | nothing |
| `task-auditor` | auto | Independent task check (moved off Opus 21 Nov 2026 in `c458e3a`); the only lane that ticks | spec `tasks.md` checkboxes only |
| `visual-reviewer` | claude-opus-5.5 | Reviews screenshots at 360x800, 390x844, 1440x900 | `docs/evidence/visual/**` |
| `tatsuniya-reviewer` | claude-opus-5.5 | Independent diff review | `.kiro/workflow-output/**` |

## Checks

`node .kiro/hooks/tests/run.mjs` (about 75 s), `node scripts/kiro-ready.mjs` (static, about 100 s; `--live` spends credits), `node --test ./scripts/tests/*.test.mjs`, `node scripts/traceability.mjs --check`, `node scripts/check-tale-sync.mjs`. `.github/workflows/ci.yml` runs the hook suite, traceability and tale sync; it has never run because there is no remote.
