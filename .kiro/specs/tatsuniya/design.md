# Design: Tatsuniya (umbrella)

Implements `requirements.md` (TATSU-R1 to TATSU-R6). Cites `docs/build-plan.md` R8.2, R10.2, `docs/spec-issues.md` TATSU-SI-1, SI-19, SI-20, `.kiro/steering/fright-and-safety.md`, `.kiro/steering/orthography-and-provenance.md`.

## Overview

The product is a static-first PWA (TanStack Start, prerendered shell, client-only reader) plus a framework-free stage engine. The umbrella designs the cross-cutting layer only: the gate that proves things, the labels that must not lie, the contract that must not move and the hooks that enforce them. Feature design lives in the focused specs; the exact shapes live in `docs/interfaces.md`.

## Architecture

```mermaid
flowchart TD
  CAND[corpus/candidates.json] --> CORP[compile-tales] --> TALES[public/data/tales/*.json + index.json]
  TALES --> VT[verify-tales.mjs]
  CONTRACT[contract/stage-contract.json] --> VT2[contract check in kiro-ready + READ tests]
  SPECS[.kiro/specs/*] --> TR[traceability.mjs --check]
  IFDOC[docs/interfaces.md] --> VI[verify-interfaces.mjs]
  HOOKS[.kiro/hooks] --> HT[hooks tests/run.mjs]
  VT & VT2 & TR & VI & HT & BB[bundle-budget.mjs] --> GATE{{the gate: TATSU-R5.1}}
  GATE --> CI[.github/workflows/ci.yml]
```

## Components

- **Gate**: one list of node commands (TATSU-R5.1). `npm run verify` is defined as the same list once a `package.json` exists (TATSU-SI-13).
- **Label policy**: one pure function `provenanceLabel(tale)` in the shared tale module returns the kicker text and badge; the shelf, the reader, the packet and the share card all call it. Nothing else decides a label.
- **Contract guard**: `scripts/make-contract.mjs` regenerates the id list; the READ tests compare the live DOM with the JSON, never the reverse.
- **Spec and doc gates**: `scripts/traceability.mjs` and `scripts/verify-interfaces.mjs` fail the build when the specs or `docs/interfaces.md` drift.

## Correctness properties

- **P1: Label never overclaims.** For every tale JSON, if `review.needsNativeReview` is true then `provenanceLabel(tale)` contains "Modern Boko draft" and does not contain "Complete" or "Reviewed"; and `review.status` is a reviewed value only if `review.by` and `review.date` are non-empty. Validates: TATSU-R2.1, TATSU-R2.2.
- **P2: Catalogue equals the locked set plus the stretch set.** The playable ids in `index.json` equal the seven `candidates.json` ids with `launch: "locked"`, in build order; the three `launch: "stretch"` ids follow, flagged `launch: "stretch"`; no reserve id appears; titles equal the candidates titles. Validates: TATSU-R1.1, TATSU-R1.2, TATSU-R1.3, TATSU-R1.7.
- **P3: Audio belongs to its tale.** For every beat with non-null `audio`, the path starts with `audio/<tale.slug>/` and `audio.kind` matches the narrator label. Validates: TATSU-R2.3.
- **P4: No outbound request.** For every file under `src/`, `public/` and `mocks/`, no `http(s)://` URL appears in a `src`, `href` (other than a documented archive link), `@import`, `url()` or `fetch` position, and no `fonts.googleapis.com` or `fonts.gstatic.com` string appears. Validates: TATSU-R1.4, TATSU-R6.6.
- **P5: Contract ids are never lost.** Every id and token in `contract/stage-contract.json` (restored ids included) exists in the reader DOM and CSS, and each token is declared exactly once on `:root`. Validates: TATSU-R3.3.
- **P6: Traceability closure.** Every criterion of every spec is cited by at least one task, every task cites only ids that exist, and `docs/traceability.md` equals what the script regenerates. Validates: TATSU-R3.2, TATSU-R5.1.
- **P7: Every hook rule has both fixtures.** For every rule file in `.kiro/hooks`, a `fixtures/<rule>/violating` case exits 2 and a `compliant` case exits 0, for each of the write tool names. Validates: TATSU-R4.1, TATSU-R4.2, TATSU-R4.3.
- **P8: Tick requires green.** A diff that changes `- [ ]` to `- [x]` in a `tasks.md` is allowed only when a green fingerprint for that task's named test exists. Validates: TATSU-R4.4.
- **P9: Gentle removes every effect.** With Gentle or Family Mode on, for every tale and beat, shock count, vibration calls and `--creep` are zero. Validates: TATSU-R6.2.
- **P10: No plot text without a source.** Every `beats[].ha` and `beats[].en` equals text from the cleaned source, so a seeded edit to a beat fails the sync check. Validates: TATSU-R2.4.
- **P11: Labels come from a closed list.** For any tale, plate and transcript record, every label the product can show is one of "Modern Boko draft", "Reviewed", "Complete", "agent-checked", "Human narration", "synthetic voice (Spitch)", "Text preview", "AI-assisted art"; "Complete" requires a named reviewer, a date and a source page on every beat; an agent record never yields "Reviewed". Validates: TATSU-R2.7, TATSU-R2.8.
- **P12: The ledger is the only run state.** For any sequence of `ledger.mjs` commands, `resume` after a restart prints the same stage, open batches and blockers, a batch round above 3 is refused, a secret-looking note is refused, and no command ticks a task. Validates: TATSU-R7.1, TATSU-R7.2.
- **P13: Every agent is bounded and verdict-ending.** For each file in `.kiro/agents`, `model` is `claude-opus-5.5` for the five reviewer lanes and `auto` otherwise, no allowed shell pattern permits a commit or push, the owner-only paths are denied for writes, and the prompt names a `VERDICT:` line; each workflow step's `modelId` equals its agent's model. Validates: TATSU-R7.3.
- **P14: Only the owner signs.** `apply-review.mjs` exits non-zero without `REVIEW_AS_OWNER=1`, and for any decisions file it never writes `complete` or a reviewer other than the named owner; `checkpoint.sh` refuses `main` and `master`. Validates: TATSU-R7.5, TATSU-R7.6.

## Error handling

- A script that cannot read its input exits 2 (usage or read error); a rule violation exits 1; success exits 0. Hooks use 0 allow, 2 block (see `docs/interfaces.md` section 10).
- The gate prints every failing script and exits non-zero; it never stops at the first failure.

## Testing strategy

Red first. Property tests (P1 to P10) use a pinned property library or seeded generators in `tests/support/gen.ts` that print the seed on failure (TATSU-SI-22). Script tests use `node:test` under `scripts/tests/`. App tests use Vitest; layout tests use Playwright at 360x800, 390x844 and 1440x900. Hook tests are `.kiro/hooks/tests/run.mjs`.
