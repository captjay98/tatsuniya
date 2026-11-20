# Requirements: Tatsuniya (umbrella)

Ids: `TATSU-R<n>`, criteria `TATSU-R<n>.<m>`. Source: `docs/build-plan.md` (Part A intro, R8.2, R10.2), `docs/product-and-architecture-plan.md`, `.kiro/steering/*`. **After 17 Nov 2026 these specs win over `docs/build-plan.md` wherever the two disagree** (see `docs/spec-issues.md`; the build plan is now a historical source). The focused specs are `corpus-and-tale-pipeline` (CORP), `reader-engine` (READ), `fright-engine` (FRIGHT), `library-offline-pwa` (LIB), `class-packet-and-exam-mode` (PACK), `judges-tour-and-pricing` (JUDGE), `deploy` (DEPLOY) and `interfaces` (IFACE).

## Introduction

Tatsuniya is an offline-first, mobile-first bilingual Hausa/English nocturnal theater and scholarly edition of public-domain folk-tales (seven launch tales, with more to come; D22) from R. S. Rattray, *Hausa Folk-Lore* (1913, from Malam Shaihu) and A. J. N. Tremearne, *Hausa Superstitions and Customs* (1913) and *Hausa Folk-Tales* (1914). It is a Kiroween 2026 Costume Contest entry (deadline 4 Dec 2026, 2:00 pm PT; Kiro credits request deadline 1 Dec 2026, 12:00 PT), MIT licensed. This umbrella holds the rules that cut across the other specs: what the product is, what it may and may not claim, how change is controlled, and how "done" is proven.

## Glossary

- **Tale**: one of the seven launch tales listed in `corpus/candidates.json` with `launch: "locked"`. A **stretch tale** has `launch: "stretch"` (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`): kept in the corpus and the catalogue data, built only if time remains, never advertised as a launch tale (D22).
- **Schema v2**: the tale JSON shape fixed by `CORP-R3` and `docs/interfaces.md` section 1.
- **Stage contract**: `contract/stage-contract.json`, the locked DOM ids and CSS tokens of the reader.
- **Gate**: the set of commands in `TATSU-R5.1`. A task is done only when the gate is green.
- **Modern Boko draft**: the label shown while `review.needsNativeReview` is `true`.
- **Owner**: Jamal Ibrahim Umar.

## Requirements

### TATSU-R1: Product identity and scope

_User story: As a reader, teacher or judge, I want exactly the tales the product claims, whole and unaltered, and a plain label on the ones not ready yet, so I can trust the edition._

1. THE SYSTEM SHALL ship exactly the seven tales whose `launch` is `"locked"` in `corpus/candidates.json` as playable tales, in the build order `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`, each unabridged and fully playable, and no other tale as playable (D22).
2. THE SYSTEM SHALL take every tale title, collection and number from `corpus/candidates.json` only and SHALL NOT hard-code a title elsewhere.
3. THE SYSTEM SHALL keep the reserve tales (`jerboa-lion`, `gizo-guinea-fowl`) out of the catalogue, the shelf, the sitemap and the offline packs.
4. THE SYSTEM SHALL work with no account, no payment and no analytics, and SHALL collect nothing beyond what a visitor types into the waitlist or mistake-report forms.
5. THE SYSTEM SHALL be reachable at a public HTTPS URL, at no more than near-zero cost, until at least 29 Jan 2027.
6. THE SYSTEM SHALL ship under the MIT licence with the 1913 and 1914 source texts credited as public domain.
7. THE SYSTEM SHALL list the three stretch tales (`launch: "stretch"`) in the catalogue data after the seven, in the order `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`, show each on the shelf only as "Coming" with no Read link until its pack is complete, and SHALL NOT call any of them a launch tale, count it in "seven tales", or include it in a free tier, the Night Edition bundle copy or the class packet counts before it is built (D22).
8. THE SYSTEM SHALL word every public claim of the tale count as "seven tales, with more to come" or an equivalent that names only what is complete, and SHALL NOT say "ten tales" (D22).

### TATSU-R2: Honesty and provenance

_User story: As a scholar, I want the product never to claim more than it has, so that its labels are evidence and not decoration._

1. IF a tale's `review.needsNativeReview` is `true` THEN THE SYSTEM SHALL show "Modern Boko draft" in the provenance kicker and SHALL NOT show "Complete" or "Reviewed" for it.
2. THE SYSTEM SHALL set `review.status` to a reviewed value only when `review.by` names a person and `review.date` is set.
3. THE SYSTEM SHALL label synthetic narration "synthetic voice (Spitch)" and human narration with the narrator's credit, and SHALL NOT attach one tale's audio to another tale.
4. THE SYSTEM SHALL NOT contain a folk-tale plot sentence that is not in the printed source or its recorded cleanup; no AI-written or "improved" tale text is allowed.
5. THE SYSTEM SHALL state on the Sources page which texts and scans are public domain and which parts of the repository are MIT.
6. THE SYSTEM SHALL NOT claim in any doc, label or write-up that a hook, workflow, agent or test ran live unless a log file or a recorded command output shows it.
7. THE SYSTEM SHALL label every painted plate and creature sprite "AI-assisted art" in the reader credits and on `/sources`.
8. THE SYSTEM SHALL call a transcript "proofread" only when it has a record (who, which page, when), SHALL label an agent check "agent-checked", never "reviewed", and SHALL call a tale complete only when every beat names its source page and a named human reviewer has signed it.

### TATSU-R3: Source of truth and change control

_User story: As the owner, I want one place to look when documents disagree, so that work does not fork._

1. THE SYSTEM SHALL treat `.kiro/specs/*` as the source of truth over `docs/build-plan.md` and `docs/product-and-architecture-plan.md`, and each of those two files SHALL carry a header saying so.
2. THE SYSTEM SHALL record every contradiction or gap found across plan, specs, steering, contract and mocks in `docs/spec-issues.md` with the reading the specs use.
3. THE SYSTEM SHALL NOT remove or rename a DOM id or CSS token listed in `contract/stage-contract.json`, and SHALL change the contract only with the owner's approval recorded under `amendments`.
4. THE SYSTEM SHALL keep every interface in `docs/interfaces.md` and change the document and the code in the same task.
5. WHEN a decision is reversed THEN THE SYSTEM SHALL record the reversal as a dated amendment and SHALL correct every stale statement of the old decision.

### TATSU-R4: Enforced process in `.kiro`

_User story: As the owner, I want the rules the agents must obey to be enforced by hooks and tests, so that they do not depend on an agent remembering._

1. THE SYSTEM SHALL block, through `PreToolUse` hooks that exit 2, a write that breaks the fright budget, the silence rule, the reduced-motion fallback, the provenance rules, the no-external-request rule, the bundle budget or the 44 px target rule.
2. THE SYSTEM SHALL cover every write tool name (`write`, `fs_write`, `fsWrite`, `create_file`, `str_replace`, `strReplace`, `fs_append`, `fsAppend`, `edit_file`, `apply_patch`) and shell writes in each hook matcher.
3. THE SYSTEM SHALL ship, for every hook rule, one violating and one compliant fixture, and `node .kiro/hooks/tests/run.mjs` SHALL exit 0 only if all fixtures behave as named.
4. THE SYSTEM SHALL let a task in any `tasks.md` be ticked only after its named test is green.
5. THE SYSTEM SHALL protect `.kiro/hooks`, their scripts, fixtures and tests from agent edits, and SHALL back the shell-text guard with a hash manifest checked at the stop gate.
6. THE SYSTEM SHALL be run with `tatsuniya/` as the workspace root, because hook commands and file matchers resolve from it.

### TATSU-R5: Reproducible verification

_User story: As a maintainer or judge, I want one list of commands that proves the repository is sound, so that I can run it myself._

1. WHEN the gate is run THEN THE SYSTEM SHALL run `node .kiro/hooks/tests/run.mjs`, `node scripts/verify-tales.mjs`, `node scripts/check-tale-sync.mjs`, `node scripts/traceability.mjs --check`, `node scripts/verify-interfaces.mjs`, `node scripts/bundle-budget.mjs` and `node scripts/kiro-ready.mjs`, and SHALL exit non-zero if any of them does.
2. THE SYSTEM SHALL run each script directly with `node` from the repository root with no installed dependency, until the app scaffold adds a `package.json`.
3. THE SYSTEM SHALL pin every dependency and the Node version exactly, and SHALL record the date each pin was checked.
4. THE SYSTEM SHALL run the gate in CI on every push.

### TATSU-R6: Safety and cultural respect

_User story: As a reader, including a parent or a Hausa speaker, I want frightening material handled with care and the culture shown accurately, so that I am not surprised or misrepresented._

1. THE SYSTEM SHALL show each tale's `contentNotes` and fright level on the tale landing page before the reader opens it.
2. THE SYSTEM SHALL provide a Gentle mode and a Family Mode that remove every shock, vibration and creeping motion and hide `full-dark` tales from the shelf.
3. THE SYSTEM SHALL tell the `baby-witch-town` violence through darkness, sound and narration only and SHALL NOT draw it (see `FRIGHT-R6`).
4. THE SYSTEM SHALL NOT use a real person's likeness, a sacred Hausa text or a religious image as monster or décor art.
5. THE SYSTEM SHALL credit the narrator, the reviewer and the collectors by name wherever their work is shown.
6. THE SYSTEM SHALL NOT use third-party runtime requests, third-party fonts or payment scripts, so no reader's activity leaves the origin.

### TATSU-R7: Hands-off build and end-of-run review

_User story: As the owner, I want the build to run inside one interactive Kiro session without me and to hand me one review pack at the end, so that my only job is the Hausa review and the sign-off._

1. THE SYSTEM SHALL keep the run state in `docs/RUN-LEDGER.json`, written only through `scripts/ledger.mjs`, and SHALL let a restarted or compacted session continue from it with `node scripts/ledger.mjs resume`.
2. THE SYSTEM SHALL stop the run when `.autopilot-stop` exists, check between delegations, and SHALL record any item that needs the owner as BLOCKED with its exact owner command and continue with independent work.
3. THE SYSTEM SHALL give every agent in `.kiro/agents` a `model` (`claude-opus-5.5` for the four reviewer lanes, `auto` for the rest), bound skills and MCP servers, explicit deny rules for commits, owner-only paths and secrets, and a final `VERDICT:` line, and SHALL set the same model on each matching workflow step.
4. THE SYSTEM SHALL generate a static review site under `review/` and `docs/MORNING-REPORT.md` from the ledger and the logs, listing the Hausa proofreading queue, plates, narration status, QA screenshots, fright curves, defects, owner decisions and every BLOCKED item with its command.
5. THE SYSTEM SHALL write a review record into a tale only through `scripts/apply-review.mjs`, only when the owner sets `REVIEW_AS_OWNER=1`, and SHALL never set `complete` or "Reviewed" from an agent record.
6. THE SYSTEM SHALL write a local checkpoint commit only through `scripts/checkpoint.sh`, on a branch other than `main` and `master`, without pushing.

