# Spec issues

Written 17 Nov 2026 while splitting `docs/build-plan.md` into `.kiro/specs/*` and writing `docs/interfaces.md` and `docs/ui/screens.md`. Each entry is a contradiction or a gap found across the plan (`docs/build-plan.md`, `docs/product-and-architecture-plan.md`), the specs, the steering files, `contract/stage-contract.json`, the mocks and the scripts. Each carries the reading the specs use, the criteria that depend on it and a status. The owner can overrule any reading; the affected criteria are named so a change is easy to find. Ids are written `TATSU-SI-n` and are cited by the specs.

**Which document wins.** After this run, `.kiro/specs/*` win over `docs/build-plan.md` and `docs/product-and-architecture-plan.md` wherever they disagree (TATSU-R3.1). Both plan files carry a header saying so. Where a steering file and a spec disagree, fix one so they agree and record it here.

**What was checked.** Entries below were found by reading the files named in each entry; counts and quotes were taken from those files on 17 Nov 2026. Nothing was run in a browser. Entries marked "needs the owner" are decisions, not facts.

---

## TATSU-SI-1: Dual-text decision is recorded two opposite ways

- **Where.** `docs/kiro-usage-log.md` row 1 (15 Nov) says one Hausa transcript with six dual-text ids retired (amendment 1). `.kiro/steering/stage-contract.md` still has an "Amendment 1" section saying those ids may be removed. `contract/stage-contract.json` has amendment 2 (2026-11-15, "approvedBy": "Jamal (stated in chat, 20:00)") which supersedes amendment 1 and restores the six ids. `scripts/kiro-ready.mjs` checks for the two-text model and a restoring amendment. `.kiro/steering/tale-pipeline.md` and `orthography-and-provenance.md` follow the two-text model.
- **Reading used.** Amendment 2 is current: `beat.ha` is modern Boko and leads, `beat.colonial1913` is the proofread print beside it, and the six ids are required (READ-R1.2, CORP-R3.7).
- **To fix (not done in this run).** Correct the stale usage-log row and the "Amendment 1" section of `stage-contract.md` (an owner or `.kiro` task, TATSU-R3.5); the specs do not edit steering.
- **Status.** Resolved in the specs; the stale statements remain in two files.

## TATSU-SI-2: Where a tale is compiled from

- **Where.** `docs/build-plan.md` R1.2 and design §3.2 compile `public/data/tales/<slug>.json` from `corpus/candidates/*.md` by five cleanup rules. `.kiro/steering/tale-pipeline.md` says the source is the proofread transcript `corpus/clean/<tale-id>.json` with a golden join. `corpus/clean/` does not exist; the candidates README says "Nothing here is checked or modernised yet".
- **Reading used.** Two stages: the cleanup rules turn raw candidates into a clean transcript that a person proofreads; `compile-tales` reads only the clean transcript and verifies the golden join (CORP-R2.5, CORP-R2.6). A tale with no clean transcript cannot compile.
- **Criteria.** CORP-R2, CORP-R7. **Status.** Needs the owner to confirm the proofreading step is in scope before 4 Dec (see TATSU-SI-36).
- **Update (owner decision, 17 Nov 2026).** D2. The clean transcript is still the only compile source; the owner is the reviewer and every tale will be proofread, so no tale compiles from raw candidates. Status unchanged: open until `corpus/clean/` exists per tale, built in the D2 order.

## TATSU-SI-3: `haSha256` is computed two ways

- **Where.** `docs/build-plan.md` R1.3 and §3.2 hash `beats.map(b => b.ha.trim()).join("\n")`. `scripts/check-tale-sync.mjs` hashes `tale.beats.map((b) => b.ha).join("\n")` with no `trim()`.
- **Reading used.** The `trim()` form. The two agree only while no beat has leading or trailing space. CORP 1.7 changes the script.
- **Criteria.** CORP-R3.2, CORP-R7.8. **Status.** Open until the script is changed.

## TATSU-SI-4: Two ids in the plan are not in the mock or the contract

- **Where.** R2.3 and R2.4 name `#player-bar` and `#threshold-gate`. `mocks/theater/index.html` has neither: the bottom bar is `footer.bottom-bar`, and the opening custom is `#ritual-dialog`. `contract/stage-contract.json` (102 ids) has neither.
- **Reading used.** Both are added ids (adding is allowed by the contract rule) and require the owner's recorded approval when added (READ-R1.3). Until then the mock's `.bottom-bar` and `#ritual-dialog` stand in. Screens S3 and S4 list them as **new**.
- **Criteria.** READ-R1.3, READ-R3.4, READ-R4.1. **Status.** Needs the owner's contract approval at build time.

## TATSU-SI-5: Shelf tiers and fright levels are conflated

- **Where.** R5.1 filters `Dusk · Gentle`, `Evening · Night`, `Late Night · Full Dark`, as if the tier number (`night` 1, 2, 3) and `fright.level` were the same. They are not: `water-of-ladi` is `night: 3` with level `night`, and `gizo-lion` is `night: 2` with level `night`. The design table prints "`night` (Night 3)" and "`night` (Night 2)".
- **Reading used.** The shelf groups by the `night` number (Dusk, Evening, Late Night). The fright level is a separate badge. Family Mode hides exactly the `full-dark` tales (LIB-R1.1, LIB-R1.4, FRIGHT glossary).
- **Status.** Resolved in the specs; the build plan's filter labels are retired.
- **Update (owner decision, 17 Nov 2026).** D5. The new top intensity level is a fright level, not a shelf tier; the shelf still groups by `night`. Family Mode hides `full-dark` and `nightmare` tales.
- **Update (18 Nov 2026, D15).** The top level is named Nightmare (tsoro), id `nightmare`; the Hausa word is pending the Hausa reviewer's glance and does not block.

## TATSU-SI-6: Free tier is 2, 3 or nobody-locked

- **Where.** R9.3 says "free 3-tale tier". R1.1 tags two tales free (`gizo-greedy-birds`, `lion-leopard`). `docs/product-and-architecture-plan.md` §3C says "post-judging free tier = `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`" and "all tales unlocked for judges during judging". `.kiro/steering/product-and-scope.md` marks only `gizo-greedy-birds` and `lion-leopard` free. `corpus/candidates.json` has no `free` field. There is no accounts or payment system, so nothing can lock a tale.
- **Reading used.** The free three are `auta-dodo`, `gizo-greedy-birds` and `lion-leopard` (the master plan, the latest and most specific), stored in `corpus/launch.json` (CORP-R1.6). `free` is a marker on the shelf and the pricing page only. This build never locks a tale. Whether and how non-free tales are gated after judging is not specified anywhere and is the owner's call.
- **Criteria.** CORP-R1.6, LIB-R1.3, JUDGE-R3.1. **Status.** Needs the owner (the steering line should add `auta-dodo`).
- **Update (owner decision, 17 Nov 2026).** D2. The free-tier set is still the owner's call; D2 does not change it. Default stays `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`.

## TATSU-SI-7: Share card size

- **Where.** R6.3 says a `1080x1350` canvas. The mock `#share-canvas` is `width="900" height="1125"` (the same 4:5 ratio).
- **Reading used.** The download is 1080x1350; the on-screen preview is the scaled canvas (PACK-R4.1).
- **Status.** Resolved in the specs.

## TATSU-SI-8: Mistake-report types and the mock's label

- **Where.** R6.3 gives the fields `{ tale, beat, sourcePage, type, note }` and a D1 `type` column but no list. The mock `#report-kind` has five options (`spelling`, `meaning`, `audio`, `hotspot`, `content`). The mock submit button says "Queue Feedback Locally (Mock)".
- **Reading used.** The five mock values are the closed list (PACK glossary, `iface:server-functions`); the button says "Send".
- **Status.** Resolved in the specs.

## TATSU-SI-9: Reader JS budget threshold and unit

- **Where.** `.kiro/steering/tech-and-budgets.md`: "at most 200 KB gzipped". The brief says "< 200 KB". The master plan says `<= 200 KB` gzipped. `docs/build-plan.md` has no number for reader JS.
- **Reading used.** At most 200 KB gzipped, counting the engine, audio, shadows and island glue (`iface:cli`, `scripts/bundle-budget.mjs`). The `bundle-budget` hook and the script use the same limit.
- **Status.** Resolved in the specs.
- **Update (owner decision, 17 Nov 2026).** D4. The 200 KB gzipped reader JS budget stays. Shader, sprite and clip code must be lazy-loaded or counted inside it.

## TATSU-SI-10: Pack size

- **Where.** R7 says `~3-5 MB` per pack. The steering caps a scan at 140 KB and Opus audio at 24 to 32 kbps; the build plan's example button says "~3.4 MB". `auta-dodo` has about ten minutes of text and, at 28 kbps, about 2 MB of audio on its own.
- **Reading used.** A pack is at most 5 MB, enforced by `bundle-budget` (LIB-R6.4); a pack over it is reported, and the owner decides whether to trim art or move audio to a second tier.
- **Status.** Resolved as a limit; the real sizes are unmeasured until assets exist.
- **Update (owner decision, 17 Nov 2026).** D3 (17 Nov 2026). The 5 MB limit is replaced by a configured budget: `pack.maxBytes` default 8 MB per tale pack, `pack.plateTargetBytes` default 250 KB per plate. The compiler and `bundle-budget` read the config; the number is not hard-coded. Clip bytes count inside the pack (open point on a per-tale clip budget).

## TATSU-SI-11: The offline report outbox has no contract

- **Where.** R6.3 says a report waits locally when offline and is sent when the connection returns. Design §5 lists `tatsuniya.reports.v2` as an outbox. Neither says when it retries, how it avoids a duplicate, or what it does on 400 or 429.
- **Reading used.** The outbox state machine of PACK-R5.3 to R5.6 and `iface:server-functions`: network error or 5xx keeps the entry, 429 keeps it and retries at most once a minute, 400 drops it, one successful send per entry.
- **Status.** Resolved in the specs; there is no idempotency key, so a send that succeeds but whose response is lost can duplicate a report (accepted, rare).

## TATSU-SI-12: Rate limiting and R10.3 are Cloudflare-only

- **Where.** Design §5.1 names the `WRITE_LIMITER` Workers binding keyed on `cf-connecting-ip`; R10.3 and Group 9 are Cloudflare only. The hosting choice is open (`docs/hosting-options.md`).
- **Reading used.** The deploy spec is target-agnostic (DEPLOY-R3); the limiter is `DeployTarget.limiter` (`iface:deploy-target`); R10.3 becomes DEPLOY-R4, conditional on Cloudflare being chosen. The limiter fails closed.
- **Status.** Needs the owner (host).
- **Update (owner decision, 17 Nov 2026).** D12 (17 Nov 2026). Hosting is decided: Cloudflare Workers with static assets and D1. The host half is closed; the limiter stays a `DeployTarget` member and R10.3 / DEPLOY-R4 now apply unconditionally to the Cloudflare implementation.

## TATSU-SI-13: `npm run verify` has no `package.json`

- **Where.** `.kiro/steering/tech-and-budgets.md` says "done means `npm run verify` is green". There is no `package.json`, and the brief says not to scaffold the app and to prefer running node scripts directly.
- **Reading used.** The gate is a list of `node scripts/...` commands (TATSU-R5.1); `npm run verify` is defined as the same list when the scaffold lands (DEPLOY-R2.1). The creation of `package.json` needs the owner's approval first (an open point in the deploy tasks).
- **Status.** Resolved in the specs.
- **Update (owner decision, 17 Nov 2026).** D14 (17 Nov 2026). The first build task is the local scaffold (`package.json`, TanStack Start per `docs/framework-pins.md`) with the hook patch applied first; no remote repo yet. `npm run verify` becomes defined by that task.

## TATSU-SI-14: Audio path naming

- **Where.** `docs/build-plan.md` Group 8: `public/audio/86/*.opus` (by story number). The master plan example: `audio/29/02.opus`. `.kiro/skills/narration-handoff`: `audio/<tale-id>/<nn>.wav` then `out/<nn>.opus`. The mock tale has `audio: null` on every beat, so no real path exists. The steering warns against attaching `audio/29/02.wav` to another tale, a leftover of an earlier story-29 mock.
- **Reading used.** `public/audio/<slug>/<nn>.opus` for human narration and `<nn>.spitch.opus` for synthetic, with `<nn>` two digits (CORP-R5.3, `iface:audio-names`). The beat's audio is an object with `src` and `kind`.
- **Status.** Resolved in the specs; the skill should be updated to the slug form.
- **Update (owner decision, 17 Nov 2026).** D10. Voice files stay `<nn>.spitch.opus` for synthetic narration; with two voices the manifest records the voice id per file (mapping is config). Path naming unchanged.

## TATSU-SI-15: Spitch outcome is not recorded, and its output format differs

- **Where.** R1.4 says the nine other tales are labelled "Text + synthetic audio (Spitch)" or "Text preview" "according to the Spitch listening test outcome". The master plan §9 and `spikes/spitch/results.json` (dated 2026-11-15) exist, but no document states the decision. The spike requests `mp3` at `https://api.spitch.app/v1`; production needs Opus at 24 to 32 kbps. The API details are observed from `spikes/spitch/run.mjs`, not re-checked against Spitch's current docs.
- **Reading used.** The decision is a recorded result file (`docs/narration/spitch-listening-test.md`, CORP 4.5); until it exists every tale except `auta-dodo` shows "Text preview". Conversion to Opus is an encode step (CORP-R5.2).
- **Status.** Voices decided (D17, 18 Nov 2026): provisional pair `aliyu` (male) and `amina` (female), default mapping and re-encode target set. Still open: the recorded listening test that decides each tale's audio badge (CORP 4.5, 7.3).
- **Update (owner decision, 17 Nov 2026).** D10 (17 Nov 2026). Spitch is the narrator with two voices (one female, one male, chosen by an owner listening test) and the licence gate is removed. The listening-test outcome still decides the label ("Text preview" versus synthetic) for each tale; the result file is still `docs/narration/spitch-listening-test.md`. Output is Ogg Opus 200 from Spitch (23 KB for about 1.5 s), re-encoded to about 28 kbps.

## TATSU-SI-16: Word-token markup and the Ajami ids

- **Where.** R4.1 says every token is `<button class="word-token">`. The mock renders `span.sub-word` (`motion-theater.js` line 674). The contract ids `src-ajami-img` and `src-ajami-box` are locked as "proof of origin Ajami", but for a Tremearne tale (no Ajami) the mock puts the 1914 Roman Hausa leaf in them (`alt="1914 Hausa Folk-Tales p. 151 Roman-script Hausa scan"`).
- **Reading used.** Classes are not part of the contract, so the port renames the class and makes tokens buttons (READ-R5.1). The ids stay for the left scan leaf; a rename would need an amendment, so the build keeps the ids and documents the naming in `docs/interfaces.md` 1.1.
- **Status.** Resolved in the specs; the misleading id names are accepted.

## TATSU-SI-17: What `verify-tales` checks, and when

- **Where.** R8.1 checks `public/data/tales/*.json` and `mocks/theater/data/tales/86-auta-da-dodo.json`; Group 3 names only the first; Group 8.2 runs it before the compiled set exists. The mock JSON is one file with a `-inline.js` twin.
- **Reading used.** Both globs, `index.json` excluded (CORP-R7.1). The mock tale is checked from day one, so the gate is meaningful before the seven launch tales compile (D22; the text said "ten").
- **Status.** Resolved in the specs.

## TATSU-SI-18: The viewport check needs a browser

- **Where.** R8.1 point 6 (hotspot bounds at 360x800 and 1440x900) is listed as part of a Node script that runs with no installed dependency.
- **Reading used.** `verify-tales` runs points 1 to 5 in plain Node and runs point 6 only with `--viewport`, through Playwright, and says so when skipped (CORP-R7.6). The always-on proof of bounds is the pure `clampPin` property test (READ-P4) plus the e2e test.
- **Status.** Resolved in the specs.
- **Update (owner decision, 17 Nov 2026).** D7, D8. The viewport check still needs a browser; the visual review gate (360, 390, 1440 px) now makes it a task.

## TATSU-SI-19: Hook description, trigger names and coverage

- **Where.** R8.2 and design §6.1 describe three hooks and tests "across all 5 Kiro payload shapes". The brief and the specs need more rules and every write tool name plus shell. `scripts/kiro-ready.mjs` (working tree, 17 Nov 2026) lists `PreToolUse, PostToolUse, Stop, SessionStart, PostCompact, PreTaskExec, PostTaskExec, PostFileSave, PostFileCreate, UserPromptSubmit, AgentSpawn`; the first eight but `PostToolUse` are the names the working hooks of warden-kobo and kira use, and `PostToolUse`, `UserPromptSubmit` and `AgentSpawn` were not seen in a working hook and are unverified. (An earlier read of this file saw different names; the file has since changed, and this entry records only what it says now.) Hook commands are relative (`node .kiro/hooks/scripts/...`), so they work only with `tatsuniya/` as the workspace root. No hook of this repository has been shown firing in a live session (`.kiro/hooks/logs/blocks.jsonl` does not exist).
- **Reading used.** The full rule set and process hooks are TATSU-R4 and `iface:hooks`; trigger names are the ones seen in working hooks; commands use `git rev-parse --show-toplevel`; the build is run with `tatsuniya/` as the workspace (TATSU-R4.6). Hooks are implemented in the `.kiro` phase, not by these specs' app tasks.
- **Status.** Open; the three extra trigger names are verified or removed in the hooks phase with evidence in `docs/hook-patches.md`.

## TATSU-SI-20: Framework pins and steering drift

- **Where.** `.kiro/steering/start-on-cloudflare.md` was checked 2026-11-15; `docs/framework-pins.md` (2026-11-17) says only two lines moved and that TanStack Start 1.0 is stable (13 Oct 2026, `@tanstack/react-start` 1.169.5), not an RC. The build plan's Group 2B.4 uses `.validator(schema)`; `docs/framework-pins.md` says `.inputValidator()` was removed in favour of `.validator()`. These are the pins file's claims; they were not re-checked against the registry in this run.
- **Reading used.** DEPLOY-R6.1 requires a re-check against the registry on the day of scaffolding and a stable release; `.validator` is used and marked `(verify with Context7)`.
- **Status.** Open until scaffolding.
- **Update (owner decision, 17 Nov 2026).** D14. Still open until the day the scaffold is made; the re-check against the registry is part of the first build task.

## TATSU-SI-21: `review.status` has no closed list, and is stored twice

- **Where.** The mock tale has top-level `status: "retelling-draft"` and `review.status: "retelling-draft"`. The master plan example has `status: "complete"` and `review.status: "reviewed"`. R1.4 says "SHALL NOT claim Complete"; the steering says nothing is complete without a named reviewer. No document lists the allowed values.
- **Reading used.** `retelling-draft | proofread | reviewed | complete`, with `status` mirroring `review.status`; `reviewed` and `complete` require `review.by` and `review.date`, and `complete` requires `needsNativeReview: false` (CORP-R3.6). **Assumption.**
- **Status.** Needs the owner to confirm the list.

## TATSU-SI-22: The property-test library is not pinned

- **Where.** The workspace rule says property tests use a pinned library if one supports the runtime, else seeded generators that print the seed on failure. Tatsuniya's steering names Vitest only.
- **Reading used.** Decided at scaffold time (DEPLOY 1.2): pin `fast-check` (verify with Context7) or write `tests/support/gen.ts` seeded generators. Either way the seed is printed on failure.
- **Status.** Open until scaffolding.

## TATSU-SI-23: When the gate shows Tsinke

- **Where.** R2.4: "before `18:00` local time" show the Tsinke notice; it says nothing for midnight to 06:00, nothing about a tester setting the clock, and says the stage stays inert "until the gate is answered". The mock treats `06:00 <= hour < 18:00` as day, makes the ritual an optional dialog opened from a header pill, and never makes the stage inert.
- **Reading used.** Day is `06 <= hour < 18` (the mock); the gate is shown on entry, always skippable ("Enter without ritual") and the clock is injectable (READ-R4).
- **Status.** Resolved in the specs; confirm the skip is wanted.

## TATSU-SI-24: Default fright mode

- **Where.** `.kiro/steering/fright-and-safety.md`: each tale's `fright.level` sets the initial lighting on load unless Reduced Motion is active. The mock opens in Full Dark (`data-fright="fulldark"`). The product is "adult-first" and a Gentle path must always exist; R3.4 only reduces on selection.
- **Reading used.** The tale's level is the initial mode, capped by it, and reduced motion removes effects (FRIGHT-R1.4, `iface:mount-stage`). Whether an adult-first first-run should instead start at `night` was the open question; D16 decided it (yes).
- **Status.** CLOSED 18 Nov 2026 by D16 (see the last update).
- **Update (owner decision, 17 Nov 2026, D7).** Full Dark first-run behaviour (drifting lamp, drag hint, idle sweep) is required wherever Full Dark is shown.
- **Update (18 Nov 2026, D16, closes this entry).** Decided by the assistant under the owner's delegation: the first-ever open on a device uses Night (or the tale's level if lower); afterwards each tale applies its own declared level, capped by the reader's global max intensity; Reduced Motion forces Gentle. Config key `firstRunLevel` (default `night`) in `config/fright.json`; FRIGHT-R9.5, READ-R13.

## TATSU-SI-25: The resume record is wider than the plan's

- **Where.** R5.2 persists `{ taleId, beatIdx, frightMode, updatedAt }`; design §5 stores `{ lastTaleId, tales: { [slug]: { beatIdx, frightMode, completed, updatedAt } } }`. Seven Stones has no persisted state in either.
- **Reading used.** The design §5 shape plus `stonesThrown` (LIB-R2.1, FRIGHT-R3.7, `iface:stores`).
- **Status.** Resolved in the specs.

## TATSU-SI-26: Class-packet prompts and the Rattray column

- **Where.** R6.1 requires "3 comprehension/discussion prompts" with no source for them, and the tale schema has no field. The mock's packet table has columns "1914 Printed Hausa", "Modern Kano Boko", "1913 English"; for Rattray tales the 1914 print column is not meaningful (their print is 1913 Romanised).
- **Reading used.** Prompts are a `prompts` array of the tale (0 or 3, written by a person, never generated; PACK-R1.3); the first column is the tale's printed Hausa, titled by collection.
- **Status.** Needs the owner to supply or approve the prompts (they are folk-tale-adjacent text, see TATSU-R2.4).
- **Update (owner decision, 17 Nov 2026).** D8. Class-packet prompts are inner-page copy and fall under the visual review gate; the wording question stays the owner's.

## TATSU-SI-27: The judge tour has two different step lists, and no data source

- **Where.** R9.1 lists four steps (gate and clamped hotspots, word gloss and diff, two-up source, Full Dark and Seven Stones). The mock's `#judge-drawer` has four different steps (one-to-many scenes, word cadence and diff, Full Dark and stones, course packet and share card). R9.1 also asks for a "read-only summary of the R8 quality gate and `.kiro/` artifacts" without saying where the numbers come from.
- **Reading used.** The spec's four steps; the summary is built from `public/data/judge-facts.json`, produced from the filesystem and the last recorded gate run, and says "not run" otherwise (JUDGE-R1.3, JUDGE-R1.4).
- **Status.** Resolved in the specs.
- **Update (owner decision, 17 Nov 2026).** D9. The judge tour is one of the marketing-site surfaces (`marketing-site` spec); the two step lists are still to be unified by the judges spec.

## TATSU-SI-28: Facts the catalogue needs that `candidates.json` lacks

- **Where.** `corpus/candidates.json` has English `title`, `night`, `launch`, `flags`, `minutes`, `age` and no Hausa title, no `fright.level`, no `isChant`, no free flag. R1.1 says titles come "from that file only" yet the schema needs `title.ha`; R1.1 mentions `isChant` for `lion-leopard`; the plan table gives levels.
- **Reading used.** `title.en` comes from `candidates.json`; everything else comes from the new `corpus/launch.json` (`iface:launch-config`, CORP-R1.6). The five `Age` tags are never shipped (CORP-R2.4).
- **Status.** Resolved in the specs.

## TATSU-SI-29: Plate size

- **Where.** Design §2.2 says plates are `1200x900` (4:3). The mock tale and HTML use `1376x768` (16:9) and `motion-theater.js` line 444 sets `imgW = 1376`.
- **Reading used.** 1376x768, from the mock and the tale JSON `artSize`; the clamp does not depend on the aspect ratio (`iface:hotspot-position`).
- **Status.** Resolved in the specs.
- **Update (owner decision, 17 Nov 2026).** D3, D11. 1376x768 stays. The per-plate byte target is the configured `pack.plateTargetBytes` (250 KB). The art tool is decided by the one-plate `agy` test (`docs/evidence/art/`); until an image file exists, no document says `agy` makes images.

## TATSU-SI-30: Task numbering of the build plan

- **Where.** Part C uses "Group n" with sub-numbers such as `2B.1`, and ticks Groups 1 and 2 done. The traceability parser needs plain `n.m` ids with `_Requirements:`, `_Properties:` and `_Test:` lines.
- **Reading used.** Re-numbered per spec; nothing is ticked, because a tick needs a recorded green run (TATSU-R4.4). Mapping:

| Build plan | Where it went |
|---|---|
| Group 1 (mock, lead tale, fonts, 44 px, Option B) | Re-proven by READ 2.1 to 2.3, 3.2, CORP 1.x; not ticked |
| Group 2 (repo hygiene, hooks) | TATSU 1.7, 1.8, FRIGHT 4.1; the broader hook set is the `.kiro` phase |
| Group 2B (scaffold) | DEPLOY 1.2, 2.1, 3.2, 3.4; READ 4.2 |
| Group 3 (verify-tales) | CORP 2.1 to 2.3 |
| Group 4 (compile) | CORP 3.1 to 3.4 |
| Group 5 (shelf, packs) | LIB 2.1, 2.2, 3.x, 4.x |
| Group 6 (wordbook, packet, share, report) | LIB 1.4, 1.5; PACK 1.x to 4.x |
| Group 7 (judges, sources, pricing) | JUDGE 1.x, 2.x |
| Group 8 (narration, Spitch, final check) | CORP 4.4 to 4.8; DEPLOY 5.1 |
| Group 9 (deploy) | DEPLOY 4.3, 5.2 to 5.4 |

- **Status.** Resolved.

## TATSU-SI-31: Fright thresholds are not the same everywhere

- **Where.** R3.1 narrows the beam when `dread[i] >= 0.7`; design §4 runs the creep loop when `dread[i] >= 0.5`; R3.3 vibrates when `dread > 0.6`; the `silence-check` hook requires a silence beat only for a run of `dread > 0.7` longer than four beats (strictly greater, and a run length). R3.1 says to hold silence on beats in `silenceBefore`; no rule says which beats must be listed.
- **Reading used.** Narrow at `>= 0.7`, creep at `>= 0.5`, vibrate above `0.6`, each as its own requirement (FRIGHT-R1.1, R2.1, R4.2); the hook's run rule is the minimum for a listed silence (FRIGHT-R7.2). The three thresholds are distinct on purpose.
- **Status.** Resolved in the specs. The dread-budget numbers are set as starting values by D19 (18 Nov 2026; one table in `docs/decisions.md`), owner-tunable per tale.
- **Update (owner decision, 17 Nov 2026).** D5. Thresholds are now fields of the dread budget (peak threshold score, minimum recovery silence, maximum peaks), configurable per tale and clamped by the global maximum intensity; the old `> 0.7 for > 4 beats` silence rule is replaced when the hook patch is applied.

## TATSU-SI-32: Three shapes of the tale schema

- **Where.** Master plan §5 (the "canonical schema v2") shows `id: "29-gizo-da-dodo"`, `colonialText`, `sourceImages { leftLeaf, rightLeaf, leftBox, rightBox }`, a string `audio`, `status: "complete"` and Rattray story 29. The mock tale (story 86) uses `id: "auta-dodo"`, `colonial1913`, `sourceSpread { ajamiImg, textImg, ajamiBox, textBox, captions }` and `audio: null`. R1.3 lists the keys but omits `shortId` and `hikima`, which the mock has. Mock art files are still named `tale-29-cow.jpg`, `tale-29-dodo.jpg`, `tale-29-ember.jpg`.
- **Reading used.** The mock tale is the reference (`iface:tale-v2`), plus `source.editorialNotes`, `prompts` and the object form of `audio`. The master plan's example is superseded.
- **Status.** Resolved in the specs; the art files should be renamed when the plates are regenerated (not in this run).

## TATSU-SI-33: "Hear word" depends on a Hausa voice

- **Where.** R4.2 offers "Hear word" by seeking the beat audio or "speaking via Hausa/fallback synthesis". Browsers rarely ship a Hausa speech voice, and most tales have no audio.
- **Reading used.** The button is shown only if audio or a Hausa voice exists, otherwise hidden (READ-R6.2); "fallback synthesis" in another language is not used because it would mispronounce.
- **Status.** Resolved in the specs.
- **Update (owner decision, 17 Nov 2026).** D6, D10. Hear word stays hidden without a Hausa voice or beat audio; with Spitch narration most tales will have audio, but a word-level seek still needs alignment (open).

## TATSU-SI-34: Text below 12 px in the mock

- **Where.** `.kiro/steering/tech-and-budgets.md`: text at least 12 px and anything smaller is a defect "including in the baseline mock". `mocks/theater/motion-theater.css` has `font-size: 11px` at lines 512, 575, 705, 800 and 965.
- **Reading used.** Fixed in the port (READ-R10.2); font sizes are not part of the contract.
- **Status.** Open until the port.
- **Update (owner decision, 17 Nov 2026).** D6, D7, D8. Text under 12 px is now a requirement-level finding for the 360 px layout and the inner pages and is covered by the visual review gate.

## TATSU-SI-35: A performance claim printed in the prototype

- **Where.** `mocks/monster-compare/index.html` prints "4.2 KB JS gz + 68 KB WebP". Nothing in the repository measures it.
- **Reading used.** FRIGHT-R6.5 sets the limit (5 KB gzipped renderer) and FRIGHT 2.5 measures it; the prototype's figure is not repeated as a fact.
- **Status.** Open until measured.
- **Update (owner decision, 17 Nov 2026).** D4. The prototype's performance claim stays a claim about the mock; the shader, sprite and clip allowance does not inherit it. Measure with the real build.

## TATSU-SI-36: What a tale shows before its Hausa review is done

- **Where.** `docs/product-and-architecture-plan.md` §3C has an open owner decision: if a tale's Hausa review is not finished by about 1 Dec, either (a) playable with English and the original 1913 Hausa labelled "Modern Hausa under review", no Spitch audio, or (b) drop back to a card; (a) needs the steering rule "no text until proofread" relaxed. R1.1 says all ten are fully playable; R1.4 says show "Modern Boko draft". `.kiro/steering/product-and-scope.md` says "an unproofread tale follows the open decision in plan §3C" and "a transcript is proofread only with a record".
- **Reading used.** The specs ship every tale playable with its label (R1.4, TATSU-R2.1); they do not choose (a) or (b). A tale with no proofread transcript cannot compile (SI-2), so the owner's decision decides whether such a tale exists at launch.
- **Status.** RESOLVED 17 Nov 2026 (D2); see the update below.
- **Update (owner decision, 17 Nov 2026).** **RESOLVED (17 Nov 2026, D2).** Every tale will be finished and reviewed by the owner as Hausa reviewer, in the D2 order. Alternatives (a) "Modern Hausa under review" and (b) "drop back to a card" are removed; there is no card fallback. A tale shows its honest label until its review record exists; that is a label, not a fallback. The plan section 3C open decision is replaced.
- **Update (owner decision, 18 Nov 2026).** D22. "All ten" in R1.1 now reads "all seven launch tales"; the three stretch tales (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`) are not launch tales and show the honest label "Coming" until built and reviewed. The rule that a tale shows its honest label until its review record exists is unchanged; there is still no card fallback for a launch tale.

## TATSU-SI-37: The `baby-witch-town` staging rule is in the plans, not in the steering

- **Where.** The rule is in `docs/build-plan.md` R1.1 ("throat-cutting of the witch's daughters, the eyes in the milk, the boiled daughter") and in the master plan §3C ("the nine throats, the eyes in the milk and the boiled daughter"). `.kiro/steering/fright-and-safety.md` has "No gore" but not this rule or the tale. The two plan wordings differ ("nine throats" against "witch's daughters").
- **Reading used.** FRIGHT-R6.1 uses the build plan's wording and covers all of it; the deny list for `verify-tales` is built from both (FRIGHT 3.2). The rule should also be added to the steering in the `.kiro` phase.
- **Status.** Open (steering to update).
- **Update (owner decision, 17 Nov 2026).** D5. Kept (see SI-41).

## TATSU-SI-38: Labels the steering requires and the plan omits

- **Where.** `.kiro/steering/product-and-scope.md` requires "Painted plates are labelled AI-assisted", "agent-checked, never reviewed" for an agent proofread, and "nothing is called complete unless every beat names its source page and a named human reviewer has signed the tale". The build plan has none of these.
- **Reading used.** Added as TATSU-R2.7 and TATSU-R2.8.
- **Status.** Resolved in the specs.

## Steering, agents, skills and MCP audit (17 Nov 2026, `.kiro` pass)

Found by reading the ten steering files that existed before this pass, the seven agents, the five skills, `.kiro/settings/mcp.json` and `scripts/kiro-ready.mjs`, against the specs, `docs/interfaces.md`, the contract and the mocks. "Fixed" means the `.kiro` file was changed in this pass.

## TATSU-SI-39: Stale "Amendment 1" in `stage-contract.md` (extends SI-1)

- **Where.** `.kiro/steering/stage-contract.md` described only amendment 1 (six dual-text ids may be removed) and said "the one-transcript decision retires the two-text view". The contract's amendment 2 reverses it.
- **Fixed.** The section now lists amendments 1 and 2, says amendment 2 is current and records that `#player-bar` and `#threshold-gate` are not yet contract ids (SI-4). The stale row in `docs/kiro-usage-log.md` is not fixed: that file is the evidence log and a past row is not rewritten.
- **Status.** Steering resolved; usage-log row left as history.

## TATSU-SI-40: Free tier in `product-and-scope.md` (extends SI-6)

- **Where.** The steering marked only `gizo-greedy-birds` and `lion-leopard` free; the master plan and the specs name three, adding `auta-dodo`.
- **Fixed.** The steering now says `auta-dodo` is free after judging per the master plan, owner to confirm. No tale is ever locked in this build.
- **Status.** Needs the owner.
- **Update (owner decision, 17 Nov 2026).** D2. Free tier still the owner's.

## TATSU-SI-41: The `baby-witch-town` staging rule was missing from the steering (closes SI-37)

- **Fixed.** Added to `fright-and-safety.md` ("Staging rules for the darkest tales") and to `cultural-respect-and-content-safety.md` and the `plate-brief-art-direction` skill. The `baby-witch-staging` hook listed in `docs/interfaces.md` section 10 is not built, so the rule is carried by `verify-tales`, the agents' prompts and the reviewer.
- **Status.** Steering resolved; hook open.
- **Update (owner decision, 17 Nov 2026).** D5. The staging stays: violence told through darkness, sound and narration, never drawn. It is recorded as a cultural-respect choice as well as a fright choice (D5).

## TATSU-SI-42: Reduced-motion and sound rules written in three files

- **Where.** `fright-and-safety.md`, `domain-reader-engine.md` and `tech-and-budgets.md` each stated reduced motion, the 3-flashes rule and "no sound before the first tap".
- **Fixed.** `tech-and-budgets.md` now points to `fright-and-safety.md` as the single source. `domain-reader-engine.md` keeps its engine-specific behaviour (what the engine does), which is a different statement. Two files still overlap on the Gentle-mode description; accepted.
- **Status.** Resolved with one accepted overlap.
- **Update (owner decision, 17 Nov 2026).** D4, D5. Reduced Motion, the flash limit, Gentle and no-autoplay-audio are kept by the owner decisions; the three-file duplication is reduced when the steering is rewritten.

## TATSU-SI-43: Overlap between `domain-sources-and-orthography.md` and `orthography-and-provenance.md`

- **Where.** Both state the two Hausa texts, the print's spellings and the "never change the print" rule; both are `auto` inclusion, so a task that matches either loads both (about 7 KB).
- **Reading used.** Left as two files: the first is about the books, the OCR faults and how a tale is built; the second is the rule set. Merging would change inclusion descriptions that agents depend on. Not fixed.
- **Status.** Open, low priority.

## TATSU-SI-44: Raw candidates versus the clean transcript (extends SI-2)

- **Where.** `tale-pipeline.md` step 1 treated `corpus/clean/<tale-id>.json` as the source of a compile, but `corpus/clean/` does not exist and the candidates are raw OCR.
- **Fixed.** Added step 0 saying so and pointing at SI-2 and SI-36. Every agent that compiles or audits stops when the clean transcript is missing (`compile-and-audit-a-tale` runs a precheck).
- **Status.** Resolved in the steering; the cleanup stage is an owner decision (SI-2).
- **Update (owner decision, 17 Nov 2026).** D2. Scope of the clean transcript is now all ten tales, in the D2 order.
- **Update (owner decision, 18 Nov 2026).** D22. Scope of the clean transcript is the seven launch tales in the D22 build order; the three stretch tales are cleaned only if time remains.

## TATSU-SI-45: `start-on-cloudflare.md` pins are two lines behind the registry

- **Where.** The table says `@cloudflare/vite-plugin` 1.69.1 and `wrangler` 4.162.0; the registry on 17 Nov had 1.70.0 and 4.164.0 (`docs/framework-pins.md`).
- **Reading used.** Not edited: the pair moves together and scaffolding has not started. New steering `framework-pins.md` states the rule (stable not RC, exact pins, re-run `npm view` on the day scaffolding starts) without repeating the table.
- **Status.** Open until scaffolding.
- **Update (owner decision, 17 Nov 2026).** D12, D14. Still open until the scaffold day.

## TATSU-SI-46: No steering for honesty, interfaces, testing, cultural respect, evidence, MCP or framework pins

- **Fixed.** Added `honesty`, `cultural-respect-and-content-safety`, `evidence-and-devlog` (always); `interfaces`, `mcp-and-tools`, `framework-pins` (fileMatch); `testing` (auto). The one deliberate gap: no steering for the future `src/` layout, because there is no app yet.
- **Status.** Resolved.

## TATSU-SI-47: `tech-and-budgets.md` loads on every script and hook file

- **Where.** Its `fileMatch` is `**/*.ts`, `**/*.tsx`, `**/*.js`, `**/*.mjs`, `**/*.css`, `**/*.html`, so it loads when an agent edits a hook script or a spike file, where its budgets do not apply.
- **Reading used.** Left as is (it is short, 1.6 KB, and the rules are cheap to load).
- **Status.** Accepted.

## TATSU-SI-48: The agent permission rules in the repo used one capability

- **Where.** The seven original agents had only `shell` rules and no denial of `.env*`, raw audio or writes outside their lane (the compiler, proofreader and brief writer could write anywhere their `write` tool reached).
- **Fixed.** Every agent now has `fs_read` denials for secrets and raw audio, an explicit `fs_write` lane (or none), and shell denials for commit, push, `git add`, `rm`, `curl`, `.env` reads and the owner-edit variable. Two agents were added (`task-auditor`, `tatsuniya-reviewer`). `kiro-ready.mjs` requires a `match` array on every rule, so a "deny all writes" rule is written with `match: ["**"]`.
- **Not verified.** That Kiro enforces `fs_write` and `fs_read` capability rules for a V3 agent was not tested by running an agent (a `--live` run spends credits and was not done). `kiro-cli agent validate` accepts all nine files.
- **Status.** Resolved in the files; enforcement unverified.

## TATSU-SI-49: `kiro-ready.mjs` could not judge hosted or local-binary MCP servers or planned scripts

- **Where.** The `mcp` check required `@x.y.z` on every server; the `references` check failed paths named by skills for scripts that specs plan.
- **Fixed.** See `docs/hook-patches.md` patch 3.
- **Status.** Resolved.

## TATSU-SI-50: Workflow behaviour that was not tested

- **Where.** The four workflows in `.kiro/workflows/` use the step, parallel and repeat shapes of an earlier project's `deliver-spec-tasks` workflow, and refer to the output of a step inside a repeat loop (`{{audit.output}}`) and to ids across parallel branches. Whether the CLI resolves those references exactly this way was not run.
- **Status.** Open: no workflow has run. First run is the test.

## TATSU-SI-51: `auta-dodo` page citation: main telling is pp. 408-410 (RESOLVED, D20)

- **Where.** `docs/interfaces.md` line 62, `.kiro/steering/domain-sources-and-orthography.md` line 11, `mocks/theater/data/tales/86-auta-da-dodo.json` (`pages`), `corpus/candidates/auta-dodo.md` (`## English`), and the checker.
- **Found by.** `node scripts/check-provenance.mjs --tale auta-dodo` (18 Nov 2026): the last sentence of the candidate English was on p. 412, outside the cited 408-410.
- **Resolved by evidence (18 Nov 2026, D20).** The scan OCR (`.cache/provenance/cu31924026472278_djvu.xml`, leaves 455-459) shows the main telling begins on p. 408 and ends with "That is all." on p. 410. "A variant of this..." begins on p. 410 and runs to p. 412; the "Dodo's tail" sentence the checker flagged is the variant's ending, which the compiler strips into `editorialNotes` (R1.2). The citation "EN pp. 408-410 · HA p. 151" is correct. An earlier assistant statement that it should be 408-412 was wrong. The checker was fixed, not the citation or the corpus: `mainTellingEndsWith` probe in `scripts/provenance-citations.json`, `mainTellingEnd()` in `scripts/lib/provenance.mjs`, red-first tests in `scripts/tests/provenance.test.mjs`. Re-run: PASS 9, FAIL 0 (`docs/evidence/provenance/auta-dodo.txt`).
- **Hausa side.** Story 86 starts on p. 151 (leaf 166) and ends on p. 152 (leaf 167, "Wannan ya kare"), consistent with the steering note. "HA p. 151" is the start page; the full range is 151-152, so closing Hausa beats cite p. 152 when `sourcePage` is filled (task 4.10). The checker does not check the Hausa end. The steering line saying p. 152 is "not yet scanned" is stale (the cache has it).
- **Status.** Resolved (D20).

## TATSU-SI-52: Candidate files cite stories, not pages; only the lead tale has pages

- **Where.** All 30 `corpus/candidates/*.md` and `corpus/candidates.json` (`source` is "story N" or "vol V, no. N").
- **Found by.** `node scripts/check-provenance.mjs --all` (`docs/evidence/provenance/all.txt`): 19 PASS, 1 WARN, 1 FAIL, 82 UNCITED, 10 LOW. Every UNCITED row has the page where the text was found (score 1.00 for the first sentence in 28 of 30 tales; the other two score 0.93 and 0.70), so the pages can be filled from the report. The spec rule that every beat names its `sourcePage` (`no-ai-plot-text`) needs those pages at compile time.
- **Checker limits that matter for the reading.** The Rattray scans (`hausafolklorecus01rattuoft`, `...02...`) have no `_scandata.xml` (HTTP 404), so printed page numbers there are read from OCR folios and inferred from neighbours (`inferred` in the JSON). Rattray prints Hausa with interlinear English at the foot of the same page and formulaic endings ("Off with the rat's head") repeat, so last-sentence rows can be LOW for reasons that are not citation errors. Treat LOW as "look at it", not as an error.
- **Needs the owner.** Decide whether the citation lives in the candidate header (a `- Pages:` line) or in `scripts/provenance-citations.json` (today only `auta-dodo`).
- **Status.** Open (owner).

## TATSU-SI-53: Raw OCR in candidate `## English` sections carries stray page text

- **Where.** `baby-witch-town` (ends "i86 STORIES ABOUT PEOPLE. No. 9"), `cheated-death` (ends "THE CANNIBAL KING 447"), `beetle-thatch` and `gizo-hippo-elephant` (ends with a running head, "CUSTOMS AND ARTS"), and `gizo-hippo-elephant` starts with Hausa words ("kwando hatsi dari, in kawo mata, idan kaka") before the English.
- **Found by.** The last-sentence and first-sentence rows scoring LOW in `docs/evidence/provenance/all.txt`; the stray strings are in the "...text" shown in each row.
- **Status.** Open (owner or proofreader; candidates are marked "raw OCR, not yet checked", so this is expected until `proofread-transcript` runs).

---

## Owner decisions pass (17 Nov 2026, D1 to D14)

Entries below were found while applying `docs/decisions.md`. The Spitch licence blocker had no SI number of its own; it lived in `docs/HANDOVER.md`, `docs/devlog.md` and the narration steering, and it is closed by D10.

## TATSU-SI-54: `scripts/narrate.mjs` still reads `docs/licences/spitch-permission.md`

- **Where.** `scripts/narrate.mjs` line 161 reads the `Status:` line of that file; `scripts/tests/narrate.test.mjs` lines 34 and 35 write it into a temporary root; the test at line 253 loops over non-confirmed statuses. D10 deleted the file and removed the gate.
- **Reading used.** The script is code under test and was not touched (instruction: do not change `scripts/narrate.mjs` behaviour). With the file deleted, the script treats a missing file as not confirmed and writes real-provider output only to `build/narration-review/<slug>/`, so the gate is gone in the documents but not in the code.
- **Needed (done by patch 8).** A code task: remove the licence read so real output goes to `public/audio/<slug>/`, and update the script's tests. This is the change patch 8 records.
- **Status.** Resolved by patch 8 (`docs/hook-patches.md`), applied in the working tree on 18 Nov 2026 and verified (20 narrate tests pass). Check: `grep -n readLicenceStatus scripts/narrate.mjs` prints nothing and `node --test scripts/tests/narrate.test.mjs` passes; the corpus task 4.11 is ticked only after that check is green. No guard (including patch 5) may reintroduce a licence check.

## TATSU-SI-55: The `narration-pipeline` agent listed the deleted licence file as a resource

- **Where.** `.kiro/agents/narration-pipeline.json` resource `file://docs/licences/spitch-permission.md` and its prompt.
- **Reading used.** The resource and the prompt text about the licence are removed; the agent follows the steering.
- **Status.** Resolved (files only).

## TATSU-SI-56: Three different scene counts

- **Where.** Plan section 3A says "4 to 7 paintings"; `.kiro/steering/tale-pipeline.md` and the `compile-tale` skill say "3 to 5 scenes"; D3 says as many as the story needs (guideline 5 to 9, more for monsters).
- **Reading used.** D3. The steering and skill are edited by the specs-and-steering step; this entry lists them so none is missed.
- **Status.** Plan fixed; steering and skills named for the steering step.

## TATSU-SI-57: The fright hooks enforced the old one-shock rule (applied 18 Nov 2026)

- **Where.** `.kiro/hooks/scripts/fright-budget.mjs` (lines 66, 135), `.kiro/hooks/fright-budget.json`, `.kiro/hooks/session-rules.json`, and the silence-check script.
- **Reading used.** Hooks are owner-only. The replacement is written in `docs/hook-patches.md`; until applied, a new-style `fright` block would be blocked by the old hook, so the hook task comes before any fright task.
- **Status.** Applied by the owner on 18 Nov 2026 (patches 5 to 7, `docs/hook-patches.md`; hook runner passing, 1406 of 1406 checks on 20 Nov 2026). Still open: the owner's FRIGHT 0.1 entry with the runner output, which gates ticking the other fright tasks. The old text of this entry: needs the owner to apply patch 6. Its content is settled: the level id is `nightmare` (D15), the numbers are the D19 table, and `peakThreshold` and `minRecoverySeconds` are floors (D19).

## TATSU-SI-58: Plan section 9 gated Spitch on "verifying commercial terms" and on a score

- **Where.** `docs/product-and-architecture-plan.md` section 9: "Ship labeled synthetic voice (Spitch) (after verifying commercial terms)"; "Avg 3.0 to 3.9: free tales only, human narrator for paid Night Edition".
- **Reading used.** D10 removes the licence part. The score rule (what a low score means for a tale) is kept as the owner's call at the listening test; it no longer depends on any licence.
- **Status.** Plan updated.

## TATSU-SI-59: Plan section 8 says "at most one shock" and hook-count wording

- **Where.** Plan section 8 item 3 and the `fright` schema example (`shock`), `docs/ui/screens.md` line 77, `powers/tatsuniya` skill text.
- **Reading used.** D5 replaces `shock` with a dread budget; the plan is updated; screens and skills are named for the steering step.
- **Status.** Plan fixed; screens and power named for the steering step.

## TATSU-SI-60: The mock cannot be trusted for touch or old Chrome

- **Where.** `mocks/theater/motion-theater.js` lines 857 and 858 use pointer events with no `touch-action: none` and no pointer capture; `motion-theater.css` lines 197 and 1127 use `dvh` with no `vh` fallback (blank on Android 11, Chrome 91, `docs/evidence/device/README.md`).
- **Reading used.** D7 makes these requirements. Per D8 the app ports the mock code, so the fix must be made while porting.
- **Status.** Open until the reader build task.

## TATSU-SI-61: The narration skills describe Gemini, `scripts/narrate.mjs` is still Spitch only

- **Where.** `.kiro/skills/synthetic-narration/SKILL.md`, `.kiro/skills/narrate-tale/SKILL.md`, `docs/interfaces.md` section 9 and the memory of the owner's provider preference say the default is Gemini 3.8 Flash TTS through a `SpeechAdapter` configured by `config/voices.json`. `scripts/narrate.mjs` accepts `--provider spitch|fake` only (line 185), reads `SPITCH_API_KEY`, writes `<nn>.spitch.opus` (line 43) and `scripts/tests/narrate.test.mjs` pins those names. `config/voices.json` does not exist.
- **Second disagreement.** D17 names the voices `aliyu` and `amina`; an earlier skill text named two Gemini Voice Design ids (`voice_qeanv3czt2hb`, `voice_zv4j2l3z45uf`). Per-character voices need adapter support that the script lacks (one `--voice` per run).
- **Reading used.** The merged skill states both the code today and the target, and tells the agent to follow the code for file names and kinds. No code was changed.
- **Status.** Closed 24 Nov 2026 (agent-checked, not reviewed). `config/voices.json` exists with provider order gemini, spitch, fake and the three D30 ids; `createGeminiAdapter` is in `src/lib/speech-adapter.js`; `scripts/narrate.mjs` defaults to gemini (`GEMINI_API_KEY` in the `x-goog-api-key` header), keeps `--provider spitch|fake`, writes `<nn>.synthetic.opus` with manifest `provider: "gemini"`, and `--probe` checks the active provider's key. Tests: `scripts/tests/narrate.test.mjs`, `tests/unit/SpeechAdapterTest.ts`. No live call was made. Left open: per-character (`multiSpeakerVoiceConfig`) voices are supported by the adapter but `narrate.mjs` does not send them yet; the Gemini USD rate is an unverified secondary-source figure; automatic fallback from gemini to spitch or YarnGPT2 (D32) is not built (the owner picks `--provider`).

---

---

## Counts

50 entries (the lists on this line cover SI-1 to SI-38; the last line covers SI-39 to SI-50). Resolved in the specs: SI-5, 7, 8, 9, 10, 11, 13, 14, 16, 17, 18, 25, 27, 28, 29, 30, 31, 32, 33, 38 and the reading of 1, 23. Needs the owner: SI-1 (confirm and fix stale statements), 2, 4, 6, 12, 15 (listening test only), 21, 26. Closed later: SI-24 (D16), SI-36 (D2). Open until a later step: SI-3, 19, 20, 22, 34, 35, 37.

Added 17 Nov 2026 (`.kiro` pass): SI-39 to SI-50. Resolved: SI-39, 41, 42, 44, 46, 48 (files only), 49. Needs the owner: SI-40. Accepted: SI-43, 47. Open: SI-45, 50.

Added 17 Nov 2026 (owner decisions D1 to D14): SI-54 to SI-60. Resolved: SI-36 (D2), SI-55. Updated with the decision that touches them: SI-2, 5, 6, 9, 10, 12, 13, 14, 15, 18, 20, 24, 26, 27, 29, 31, 33, 34, 35, 37, 40, 41, 42, 44, 45. Open: SI-56, 59, 60. The Spitch licence blocker is closed by D10 and has no SI number of its own.

Delegated decisions pass (18 Nov 2026, D15 to D19, decided by the assistant under the owner's delegation: "you can decide all of these open decisions"). Closed: SI-24 (D16), SI-54 (patch 8, applied and verified 18 Nov 2026). Updated: SI-5 (D15, Nightmare), SI-15 (D17, voices decided, per-tale badge still waits on the listening test), SI-31 (D19, numbers), SI-57 (content of patch 6 settled; applying it is still the owner's action). The marketing points MKT-OP1 to MKT-OP5 (`.kiro/specs/marketing-site/design.md`, not SI entries) are closed by D18. SI-51 (the `auta-dodo` citation) is resolved by evidence in D20.

Owner decision D22 (18 Nov 2026, launch set of seven tales). Updated: SI-36 (all ten becomes all seven launch tales; stretch tales labelled "Coming"), SI-44 (clean-transcript scope) and the corpus-gate remark that named "the ten tales". No new SI entry; the two open points are in D22.

Added 20 Nov 2026 (`.kiro` trim): SI-61 (narration skills versus `scripts/narrate.mjs`). Open.

- **RESOLVED 22 Nov 2026 by owner Patch 10 (`docs/hook-patches.md`; engineer re-ran the hook suite: 1450/1450; the reviewer asks the owner to confirm who applied the patch).** Hook fixture `bundle-budget` / `heavy-dependency.json` (fsAppend) fails once a real `package.json` exists (22 Nov 2026, engineer, DEPLOY 1.2). Original report: `node .kiro/hooks/tests/run.mjs` printed `1449/1450 checks passed.`: the fsAppend variant appends the fixture to the real `package.json`, and the hook's `"dependencies"` regex reads the first (clean) block, so it exits 0. It passed before the scaffold because no `package.json` existed. The hook and fixture are owner-only and were not touched; `npm run verify` stays red on `hook-tests` until the owner patches the fixture or the hook (record in `docs/hook-patches.md`).

## TATSU-SI-62: `clampPin` cannot keep a pin inside [8, W-8] when pinW + 16 > view.w

- **Where.** `docs/interfaces.md` section 5 post-condition ("rect.left >= 8 and rect.right <= view.w - 8"); `src/stage/stage.js` `clampPin`; `tests/property/ClampPinPropertyTest.ts` (excludes those cases).
- **Reading used.** When `pinW + 16 > view.w` no centre satisfies the post-condition, so `clampPin` pins the centre at `halfW` and the pin overflows on one side. The property test excludes that case.
- **Proposed fix (owner or spec decision).** Either cap `.hotspot-pin` width in CSS to `view.w - 16` (preferred, keeps the post-condition universal), or qualify the post-condition in section 5 with "when pinW + 16 <= view.w".
- **Status.** Open (22 Nov 2026, engineer). Neither the interface text nor the code was changed.

## TATSU-SI-63: `plateToView` takes the plate size as a third argument; interfaces section 5 omits it

- **Where.** `docs/interfaces.md` section 5 lists `plateToView(hotspot{x,y}, crop) -> { px, py }`; `src/stage/stage.js` implements `plateToView(hotspot, crop, plate)` because the crop scale applies to plate pixels.
- **Reading used.** The code signature (three arguments) is correct; the plate size is needed to turn fractions into pixels.
- **Status.** Open until section 5 is amended (22 Nov 2026, engineer; `docs/interfaces.md` not edited here).

## TATSU-SI-64: Interfaces section 2 token defaults differ from the mock and `tokens.css`

- **Where.** `docs/interfaces.md` section 2 gives `--soot: #09070a` and `--lx: 50%`; `mocks/theater/motion-theater.css` and `src/styles/tokens.css` use `--soot: #0b0907` and `--lx: 52%`.
- **Reading used.** The mock values (the ported baseline, D8) are kept in the app; READ 2.1 only tests that each token is declared once.
- **Status.** Open until the owner confirms which values are the defaults and section 2 or the CSS is amended (22 Nov 2026, engineer).

## TATSU-SI-65: Reader port gaps found during READ 2.2 to 4.2 (22 Nov 2026, engineer)

- **Fonts (READ-R2.1) — RESOLVED 22 Nov 2026 by D33.** Amended `READ-R2.1` and `READ 2.3` to the mock's actual five self-hosted faces (ten `latin` + `latin-ext` `.woff2` files in `public/fonts/` and `src/styles/fonts.css`: Gentium Plus 400, 400 italic, 700; Cormorant Garamond 500, 500 italic).
- **Gate wording (READ-R4.2 against the mock).** The requirement's reply is "Ga ta nan, Let it come" (`docs/ui/screens.md` S4 says "Ga ta nan"); the mock's ritual dialog says "Reply: Ta je, ta komo!" and a different night line. The app uses the requirement text in both the gate and the ritual dialog (`src/stage/gate.js`). The Hausa wording of this product feature needs the Hausa reviewer's glance.
- **`#stage` (READ-R4.1).** The requirement makes "`#stage` and `#player-bar`" inert; no `#stage` id exists in the mock or the contract. The app masks `#theater-shell` (which holds `#stage-viewport` and `#player-bar`) and `#player-bar`.
- **Contract write (READ 2.2, READ-R1.3) — RESOLVED 22 Nov 2026.** Removed the duplicate `"contract/stage-contract.json"` line in `.kiro/agents/tatsuniya-engineer.json` (`D31`), added `player-bar` + `threshold-gate` + Amendment 3 (`D31`) to `contract/stage-contract.json`, and updated `scripts/kiro-ready.mjs` and `scripts/make-contract.mjs` to support approved `addedIds`.
- **Status.** Fonts (`D33`) and contract (`D31`) closed; gate wording (`READ-R4.2`) remains open for Hausa reviewer glance, `#stage` note stays documented.

## TATSU-SI-66: Reader config and local keys differ from `docs/interfaces.md` sections 1.5, 3 and 8 (22 Nov 2026, engineer; reader-engine 5.2 to 6.5 review round 1, B6)

- **Fixed in code.** `config/fright.json` now uses `maxIntensity` and `levelThresholds` (section 1.5) instead of the invented `maxLevel`; `idleSweepSeconds` and `ambientFloor` are read from `config/fright.json`; `settings.firstRunDone` and `settings.density` are honoured; the reader's `intensityCap` only lowers the ceiling; Nightmare is capped by the tale's own level (FRIGHT-R9.3).
- **Still open (section 8 gap).** The engine writes five `localStorage` keys that section 8 does not list: `tatsuniya_first_run_done`, `tatsuniya_fright_choice`, `tatsuniya_density`, `tatsuniya_en_open`, `tatsuniya_drag_hint_done` (plus the mock's `tatsuniya_motion_words` and `tatsuniya_motion_bookmarks`). Section 8 says they belong in `tatsuniya.settings.v2` (`firstRunDone`, `density`, `seenDragHint`) and the `savedWords` and `bookmarks` stores, owned by `library-offline-pwa`. Moving them waits for that spec (LIB 1.1).
- **Still open.** `topLevelEnabled` is read as a setting (test and judge convenience); section 3 lists it only in `config/fright.json`. `idleSweepSeconds` also remains in `config/reader.json`, unused.
- **Event numbering.** Section 4 does not say whether `beat` in `word` and `show-text` is zero- or one-based. The code now uses the beat number `n` (one-based) for `word`, `save-word` and `show-text`, and the zero-based `index` only in `beat`.
- **Status.** Open until section 8 and section 4 are amended.

## TATSU-SI-67: reader-engine 6.5 asks for shelf and landing badges that need routes another spec owns (22 Nov 2026, engineer; round 2 review B3)

- **Gap.** Task 6.5 says the shelf and landing badges name Nightmare. `src/routes/shelf/index.tsx` and `src/routes/index.tsx` are blank placeholders; the shelf belongs to `library-offline-pwa` and the landing page to `marketing-site`, which have not run. There is nothing to badge yet.
- **Done in 6.5.** The reader side: four-level segmented control, mode chip, "Go darker" to Nightmare, disabled option with its reason in text (`tests/unit/FrightLabelsTest.ts`, `tests/e2e/settings-nightmare.spec.ts`).
- **Open.** The shelf and landing badges: the task-auditor should not tick 6.5 whole. Owner decision: split it, or carry the badge requirement as a task in the shelf and marketing specs.
- **Also open (layout, reader-engine 7.5).** `tests/e2e/phone-not-too-full.spec.ts` "plate keeps its share" fails on the "reading" chrome sum (0.55 to 0.57, limit 0.505) and with the More sheet open in "listening" at 390x844 (0.438, minimum 0.495). This is the phone layout budget of 7.5, not 5.2 to 6.5.

## TATSU-SI-68: reader-engine 7.5 round 4: open items (22 Nov 2026, engineer)

- **Fixed in code.** BL1 (own `#draft-badge`; `#prov-toggle` 44 px button, `data-prov-open`), BL2 (no-Popover fallback: class `:popover-open`, `data-no-popover`), SF1 (`#mode-chip` is a button that opens Settings), SF3 (layout flags cleared in `init` and `dispose`), SF4 (`inAppReduced` OR-ed with the OS setting), N5. Tests: `tests/unit/ReaderReviewRound4Test.ts`, `tests/e2e/phone-provenance-and-sheet.spec.ts`.
- **SF1 residual.** `#mode-chip` is still about 20 px tall on a phone; a 44 px hit area needs a header-budget decision (READ-R19.1 against READ target size).
- **SF2.** `config/reader.json` (`plateShare`, `chromeShare`, `phone.*`) is not in `docs/interfaces.md`; CSS still hard-codes 48, 28, 56 and the caption cap, and `readerCfg` is unused in `engine.js`. Interfaces section needs the key list; the e2e reads the config, the CSS does not.
- **SF5, SF6.** `R3-S2` cannot fail without the guard (the cue emits no event); no demo beat has audio, so READ-R11.3 with real audio is untested. Needs a fixture beat with audio and a `dread` event.
- **SF7.** Auta-dodo values fill in for any tale; plates are JPEG, not AVIF/WebP; the stage shows no AI-assisted label. Not changed here.
- **SF8.** The production build strips the `vh` fallbacks before `dvh`; `node scripts/check-viewport-units.mjs` exits 1 on `dist/` (6 declarations). It is not in the verify gate. Needs a build-config decision (CSS minifier setting).
- **Status.** Open for the owner on SF2, SF5 to SF8 and the SF1 residual.

- **READ 7.5 round 5 (22 Nov 2026): `docs/interfaces.md:162` is weaker than the honesty rule.** The reader now shows "Modern Boko draft" unless `review.needsNativeReview === false` and `review.by` and `review.date` are set; `mountStage` already rejects a tale with no `review`. Owner to align the interfaces text. Also open: `config/reader.json` is not listed in `docs/interfaces.md` (TATSU-SI-66).

## TATSU-SI-69: reader-engine 3.2 to 3.7 review, non-blocking items (22 Nov 2026, engineer)

- **SF-1 `BeatAudio` vs `audio` type.** `src/stage/stage.js:38` types `audio` as `z.string().nullable()`; `docs/interfaces.md` section 1 has `BeatAudio | null`. No impact today (every tale has `audio: null`). Before any tale ships audio: accept `BeatAudio`, refine `src` to start with `audio/<tale.id>/`, test red first.
- **N-3** `hotspots.spec.ts` uses a fixed `waitForTimeout(250)`; prefer `expect.poll` if it flakes.
- **N-4** `playback.spec.ts` does not cover 0.75 and 1.15 speeds; `PlayerTest.ts` does.
- **Save word** needs a quota and failure test when the library spec adds storage.
- 3.4 to 3.7 tests were not mutation-tested; only 3.2 was.

## reader-engine 4.1-4.4, 5.1 review follow-ups (22 Nov 2026, non-blocking)
Review SF-1 and SF-2 were fixed (defects.md "Commit eligibility" corrected; `layout-a11y.spec.ts` now requires two distinct controls reached inside each dialog). Open, logged only:
- **N-1** `qa-matrix.mjs` names reader screenshots `reader-reader-*.jpg`.
- **N-2** `results-reader.json` records `playwrightCore: "1.65.x"`; read the installed version instead.
- **N-3** `qa-matrix.mjs` stops `vite preview` only on a normal end; port 5197 is fixed. Add an `exit` handler.
- **N-4** `revealedCount` (`src/stage/density.js:34`) assumes words sorted by start time; `verify-tales` should check it.
- **N-5** The 4.3 gate test does not assert the gate's own focus ring.
- **N-6** `qa-matrix` reader mode skips the hotspot reopen step.
- **Evidence ignored by git:** `.gitignore:23` ignores `/docs/evidence/`; owner decides un-ignore or force-add for `docs/evidence/qa/`.
- **Device:** 4.5 (Android dogfood) is not done; logged for S10.

## TATSU-SI-70: reader-engine 4.1-4.4, 5.1 round 2 review, nits N-7 and N-8 (22 Nov 2026, engineer; non-blocking)

Source: `.kiro/workflow-output/review-rules.md`, round 2 of `wf_0e1b3ae189a06da6` (verdict APPROVED). Logged only; no code changed for them.
- **N-7** `tests/e2e/layout-a11y.spec.ts:110-111`: the outer `if (wasBody || afterBody)` is redundant. If the only `body` visit is on the 12th Tab, the test fails although the trap may be fine (a possible false red, not a false pass). Fix: drop the guard and assert only when a `body` visit was followed by at least one more Tab.
- **N-8** `scripts/qa-matrix.mjs`, reader branch (`clickAttr`): fright and motion are set with a programmatic `element.click()`, so on phones the matrix never proves the buttons are reachable through the More menu, although its comment says "through the real UI". `layout-a11y.spec.ts` covers the real path. Fix: open Settings through `#btn-more` on phones, or change the comment.
- **Status.** Open, S10 or later.

## TATSU-SI-71: reader-engine 5.2, 6.2, 6.5 (reader half), 7.1, 7.2 review follow-ups (22 Nov 2026, engineer; non-blocking)

- **SF-1 fixed.** `tests/unit/ListenModeTest.ts` now saves and restores jsdom's `currentTime` and `paused` descriptors.
- **N-2 fixed.** The pre-tap cadence test asserts at most 1 word revealed (was `< 4`, which 0 also passed).
- **SF-2 open.** The hint string `(Ja fitila)` in `src/stage/stage.html` has no native-reviewer record. It is not called reviewed. Add it to the S10 Hausa review list (READ-R12.2).
- **N-1 open.** A tap at any level dismisses the "Drag the lamp" hint, so a reader who taps at Night never sees it at Full Dark. Kept as the reading of READ-R12.2 ("until the first drag or tap"); owner may narrow it.
- **N-3 open.** Reduced Motion forces Gentle (D16), so `touch-drag.spec.ts` does not separately prove the `state.reducedMotion` branch of `refreshDragHint`.
- **6.5 (T-6.5).** Task text still names the shelf and landing badges; the owner deferred them to `library-offline-pwa` and `marketing-site` on 22 Nov. The reader half is tested (`FrightLabelsTest.ts` "Go darker" reaches Nightmare from Full Dark; `settings-nightmare.spec.ts` at 360x800 and 1440x900). I cannot edit `tasks.md`; the owner or auditor must amend 6.5 before it is ticked.
- **SF-2 location.** The hint string is at `src/stage/stage.html:106`; still pending native review, not called reviewed.
- **SF-A open (should-fix, unverified).** `src/stage/engine.js:1072-1076`: `pointerdown` on `.stage-viewport` calls `setPointerCapture` for every pointer and target. The viewport contains the hotspot pins and `#btn-light-lamp`, so a captured pointer may retarget `click` away from them. No e2e test makes a real click on either (`hotspots.spec.ts` measures only; `qa-matrix` uses `element.click()`). Fix: add an e2e test (360x800 touch and 1440x900 mouse) that real-clicks a `.hotspot-pin` and, under Reduced Motion, `#btn-light-lamp`. If either fails, skip capture when `e.target.closest("button, a, [role=button]")` is set (a blocker then). Add before the S2 visual gate.
- **N-A open.** `tests/e2e/touch-drag.spec.ts:81-88`: the Reduced Motion no-hint test has no `watch` problems check and may pass on the level rule (Reduced Motion forces Gentle) rather than the `state.reducedMotion` rule. Assert `html[data-fright]` and add `watch`.
- **N-B open.** `tests/e2e/touch-drag.spec.ts:62`: named "gone for good after the first drag" but dismisses with a tap. Rename, or dismiss with the CDP drag.
- **N-C.** The ticks of 5.2, 6.2, 7.1 and 7.2 are owned by the task-auditor (audit of this batch re-verified them: 11 e2e and 20 vitest passed, post-task-verify green).
- **Status.** Source: `.kiro/workflow-output/review-rules.md` (verdict APPROVED). Logged only.

## TATSU-SI-72: reader-engine 7.3, 7.4, 8.1, 8.2 and SF-A (22 Nov 2026, engineer; non-blocking unless noted)

- **SF-A closed (was a real bug).** `tests/e2e/pointer-capture-clicks.spec.ts`: with a mouse at 1440x900 a real click on a `.hotspot-pin` never opened the note, and a real click on `#btn-light-lamp` under Reduced Motion never reached the button. Touch at 360x800 passed. Fix: `src/stage/engine.js` skips `setPointerCapture` when the pointerdown target is inside `button, a, [role=button]`. A drag that starts on a pin now does not capture; the lamp still follows `pointermove` on the stage.
- **Gap: `Atlas` has no placement.** `docs/interfaces.md` `Atlas` gives the size and frames but no position. `.atlas-frame` puts the creature bottom-centre of the mid plane at 45 % of its height. A placement field (for example `at: [x, y]` and `heightShare`) needs an interface change, which is the owner's call.
- **Gap: P32 has no scene marker.** FRIGHT-R6.1 and READ-R18.8 name the acts, but no tale field marks which `baby-witch-town` scenes show them. `layersFrozen` therefore freezes the parallax and the atlas in every scene of `baby-witch-town`. That is stricter than the spec, never looser.
- **Duplicate config.** `ambientFloor` is in both `config/reader.json` and `config/fright.json` (both 0.18). The engine reads `config/reader.json`, following READ-R16.1 and the CSS comment. Pick one owner.
- **Not mutation-tested.** The chip-contrast test in `dark-plate-legibility.spec.ts` (AA on `.hotspot-pin`, alpha at least 0.82, lit and unlit). The Full Dark floor case cannot fail at 360x800: the `--veil-edge` of 0.72 is below `1 - floor`, so only the Nightmare case catches a missing floor.
- **No real atlas or extra layer asset exists.** The 8.1 and 8.2 tests use stand-in paths in a test copy of the demo tale. Art for them is plate-renderer work.

- **Review SF-1 fixed (22 Nov 2026).** The lamp mask is now on a static `.atlas-creature` wrapper that is a sibling after `#plane-mid`; an inner `.atlas-mover.depth-plane.plane-mid` carries the camera transform, so the mask and the lit area share one point under pan and zoom. Test: `tests/unit/AtlasCreatureTest.ts` "masks on a static wrapper outside #plane-mid" (red, then green). It checks structure only; no e2e measures the circle under a camera pan.
- **Review SF-2 fixed.** While frozen (Reduced Motion, Gentle, baby-witch-town) the still frame is drawn once and a 500 ms check, with no DOM write, waits for the freeze to lift; the frame timer runs only while moving. A timer still exists while frozen, a cheap poll rather than none, because no event announces the lift. Test: "does not rewrite the frame every tick while frozen" (red, then green).
- **Review round 2 SF-B (open, should-fix, non-blocking).** The atlas creature drifts at the default mid depth (0.75), not the scene's. `applySceneLayers` sets `--layer-depth` on `#plane-mid` only, and `.atlas-mover` sits under a sibling (`src/stage/atlas.js:66`, `src/stage/engine.js:792`, `src/stage/reader.css:218-219`). With a scene mid depth of 0.5 the creature slides against its plate by about 2 px across and 1.5 px down. Fix: set `--layer-depth` on the mover, plus one assertion in `AtlasCreatureTest.ts`.
- **Review round 2 SF-C (open, should-fix, non-blocking).** The test "...and resumes when the freeze lifts" in `tests/unit/AtlasCreatureTest.ts:102-112` never lifts the freeze, so the resume path (`atlas.js:91`) is untested. Fix: call `setSettings({ reducedMotion: false })`, advance 600 ms, expect writes, or rename the test.
- **Review round 2 SF-D (process, non-blocking).** The ticks predate the SF-1 and SF-2 edits. The task-auditor's later `post-task-verify` run was green (workflow `tick` step notification); the engineer's gate for this commit is `npm run verify`, whose counts are in the commit message.
- **N-2:** device-driven drift (READ-R18.1 "with the lamp or the device") is not built; only lamp drift. **N-1** (tale id string for the freeze) left open.

- **Round 2 SF-B fixed (22 Nov 2026).** `mountAtlasCreature` takes the scene's mid depth and sets `--layer-depth` on `.atlas-mover` (`src/stage/atlas.js`, `src/stage/engine.js` passes `depths["plane-mid"]`). Test: `AtlasCreatureTest.ts` "gives the mover the scene's mid-plane depth" (red: `expected '' to be '0.6'`, then green).
- **Round 2 SF-C fixed.** The resume test now lifts Reduced Motion, sets Night (Reduced Motion had forced Gentle, D16), advances 1.2 s and expects frame writes. Green, 17 of 17.
- **Round 2 SF-D.** The `post-task-verify` run for this batch belongs to the task-auditor; the engineer's own run is reported in the 8.3 to 8.6 batch report.

## TATSU-SI-73: reader-engine 8.3 to 8.6, decisions and gaps (22 Nov 2026, engineer; non-blocking unless noted)

- **Gentle and clips: the task text and the interface differ in wording.** Task 8.4 and READ-R18.4 say "no clip in Gentle"; `docs/interfaces.md` §3 says the clip event state is `"poster"` "under Reduced Motion or Gentle". Built: in Gentle, Reduced Motion and `baby-witch-town` no video element is created, nothing is fetched except the poster, and the poster still is shown with state `"poster"`. This satisfies both texts if "no clip" means "no moving video". If the owner wants no poster in Gentle either, it is a one-line change in `syncClip` (`src/stage/engine.js`). Owner to confirm.
- **`Effect.ref` has no list of values.** `docs/interfaces.md` says only "ref names a known lazy module". `src/stage/effects.js` accepts a ref equal to its kind (`fog`, `flicker`, `embers`, `soot`), all drawn by the one lazy module. An unknown ref is refused with an `image` error. The compiler's effect-ref check (`scripts/lib/scene-rules.mjs`, CORP) should use the same list.
- **`config/pack.json` created early.** The stage needs `clipMaxBytes` from config (READ-R18.4), and the file did not exist. It holds exactly the §1.5 defaults. Its validation (CORP-R9.3: refuse missing or non-integer limits) is CORP 5.2 and is not built.
- **`bundle-budget.mjs` covers only the reader JS.** The pack, plate, clip, scan and audio limits of `config/pack.json` (CORP 5.4, LIB 4.1) are not in it yet. It reads the entry chunk from `dist/client/index.html`, adds the reader route chunk `read-*.js` and their static imports, and lists what they load through `import()` as lazy entries. If the reader route file is renamed, the `read-` prefix must follow it (the script then fails with "no reader route chunk", never passes silently).
- **`verify` now builds.** A `build` step (`vite build`) runs after `check-pins` and before `script-tests`, because `bundle-budget.test.mjs` measures the real `dist/` and fails (it does not skip) when `dist/` is missing. That makes `npm run verify` slower by one production build.
- **Seven Stones was on every monster beat (bug, fixed).** `renderStones` showed the stones bar on any beat with `monster: true`, so beat 3 of `auta-dodo` and any monster tale showed it. It now shows only on the beat that `interactive.js` `interactiveBeat` finds (the tale's `fright.interactive` and the matching `beat.interactive`, first beat only). The desktop `.stone-skip-btn` had no `min-inline-size`; it now has 44 px. The phone rule already had both.
- **`interactiveSkipLabel.ha` is not shown.** The Skip button shows the tale's `en` label or "Skip to story". The `ha` label has no review record and no field in the stage for it; left for the Hausa review list.
- **No real effect, clip or poster asset exists.** The tests use stand-in paths in a test copy of the demo tale; the shipped demo tale is unchanged. The WebGL shader is proved only against a fake context in jsdom; no e2e draws it on a real GPU.
- **Flash safety fix.** The new property test found that `flickerLevel` returned NaN for times around 1e307 (the phase overflowed). It now returns full brightness for a non-finite result. The flicker cycle is capped at 1.5 Hz in `src/stage/flash.js`; with the cap mutated to 4 Hz the property fails (counterexample rate 2.38, depth 0.6).
- **Existing CSS animations are not in the flash property test.** `spiderSway` (6.5 s) and `eyeBreath` (2.6 s) in `reader.css` are slow, eased movement rather than luminance flashes, and are outside `flash.js`.

## 22 Nov 2026, reader-engine 8.3 to 8.6 review follow-ups
- SF-1 (open, owner): Gentle shows the clip's poster (`docs/interfaces.md` section 3, TATSU-SI-73) while task 8.4 says "none in Gentle". The poster is a still and no video element exists; kept as built until the owner picks.
- SF-2 (open, CORP): `Clip.flashes` is optional in `docs/interfaces.md` (line 115), so `clipValid` accepts an undeclared value. The CORP clip check must require `flashes` and a rate per asset when a clip asset exists.
- SF-3 (fixed): e2e case added for Reduced Motion turned on mid-clip (`clips-reduced-motion.spec.ts`, 4 of 4 pass).
- N-1 (fixed): the Skip button's `aria-label` always contains "Skip to story" (`skipAriaLabel`).
- N-2 (open): `bundle-budget.test.mjs` measures the real `dist/`; run `npm run build` before the bare script-test glob.
- N-3 (fixed): `effects.js` calls `loseContext()` before building the 2D fallback canvas.
- N-4 (open): assert the chunk holding `startEngine` is in the reader set in `scripts/bundle-budget.mjs`.
- N-5 (open, nit): `src/stage/clips.js:52-55`. On dispose the video is paused and `src` removed, but `v.load()` is not called after `removeAttribute("src")`; some browsers keep the fetch or decoder until garbage collection.
- N-6 (open, test gap): `skipAriaLabel` (`interactive.js:23-26`) has no test. Add a case to `InteractiveMomentTest.ts` with a custom label that expects `aria-label` to match `/Skip to story/`.
- N-7 (open, test gap): `clips-reduced-motion.spec.ts` proves the OS media change mid-clip, not the in-app `[data-set-motion="reduce"]` switch. Add one e2e case that clicks it.
- DEPLOY 3.4 (open, blocker for the task): `.kiroignore` denies writes to `*.sql`, so the engineer cannot create `migrations/0001_waitlist_reports.sql`. `migrations/0001_waitlist_reports.sql` does not exist. The SQL is in `docs/owner-sql-0001-waitlist-reports.md`; the file-on-disk case of `tests/unit/NoPersonalDataTest.ts` is skipped (not passed) until the owner copies it, or lifts the deny for `migrations/*.sql`. The other cases check the doc's SQL and pass.
- DEPLOY 3.2 (open, should-fix): `.validator()` on both server functions takes `z.unknown()`; the strict Zod schemas (`src/server/schemas.ts`) run inside the handlers after the limiter, so the 400 body is `{ error: "invalid", fields }` and an invalid flood is rate-limited. A schema in `.validator()` would make the framework throw its own generic error instead. DEPLOY-R7.2 wording ("`.validator(schema)`") is met only in letter.
- DEPLOY 3.2 (open, nit): `beat` is capped at 500 at the server (no tale data there to know N); `TALE_SLUGS` duplicates `corpus/candidates.json`, guarded by `ServerInputPropertyTest.ts`.
- DEPLOY 3.2/4.3 (open, note): `src/server/runtime.ts` has no target registered yet, so the server functions answer 500 `{ error: "server" }` until `target/cloudflare.ts` (DEPLOY 4.3) calls `registerRuntime` with its `cf-connecting-ip` key rule. `submitWaitlist` and `submitMistakeReport` are not exercised through the TanStack runtime in any test, only through the pure handlers.
- DEPLOY 3.1-3.4 round-1 review follow-ups (22 Nov 2026): SF-1 and SF-5 are the two entries above (open). SF-2 (fixed): the on-disk migration case in `NoPersonalDataTest.ts` is `it.skipIf`, so a missing file shows as skipped, not passed. SF-3 (open): `ServerInputPropertyTest.ts` counts `createServerFn` only in `src/server/functions.ts`; widen to all of `src/` when a second server file appears. SF-4 (fixed): the 3.4 entry above now says the file case is skipped. N-1 (open): both functions share one limiter key per client (stricter than R7.3); a per-function prefix is a DEPLOY 4.3 choice. N-2 (fixed): removed the always-true filter in `ServerInputPropertyTest.ts`. N-3 (fixed, input validation): the 400 `fields` list caps unknown keys at 20, each name cut to 60 characters (`src/server/handlers.ts`). N-4 (open): the `[live]` devlog entry for DEPLOY 3.1-3.4 is written at the tick step.
- DEPLOY 3.4 (RESOLVED 22 Nov 2026): copied `docs/owner-sql-0001-waitlist-reports.md` SQL into `migrations/0001_waitlist_reports.sql` and unblocked `deploy-3.4-sql-ignore-rule`.

## 22 Nov 2026, DEPLOY 4.1 to 4.4 follow-ups (engineer; non-blocking unless noted)

- DEPLOY 4.2 (open, owner decision): the CSP in `public/_headers` allows `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'`. `dist/client/index.html` has three inline `<script>` blocks (TanStack Start hydration and stream parts) and hashes or nonces cannot cover the stream part. DEPLOY-R3.6 and R10.4 list only `media-src`, `img-src` and `worker-src` as additions. There is no `unsafe-eval` and no external origin, and `check-headers` fails on either. The owner may prefer a nonce through Start's CSP option later.
- DEPLOY 4.2/4.4 (open, assumption): `/packs/*` and `/assets/*` are served immutable, and unhashed files (`/art`, `/fonts`, `/scans`, `/audio`, `/data/*.json`) are `no-cache` (revalidated by ETag). `docs/interfaces.md` 7.2 does not fix the URL prefix of hashed pack files (they sit under `/data/tales/`, `/audio/<slug>/`, art). When CORP 5.3 settles hashed names, update `classify()` in `scripts/lib/headers.mjs` and the rules in `public/_headers`.
- DEPLOY 4.2 (open, note): `check-headers.mjs <url>` was run against no URL (no deploy). Content-Type and Accept-Ranges for real responses are proved only by the offline file check plus the pure `checkSample` tests. Cloudflare derives the type from the extension; `Accept-Ranges` is set explicitly in `_headers` for `.webm` and `.opus`.
- DEPLOY 4.3 (open, not wired): `src/server/target/cloudflare.ts` implements the target from injected bindings, but nothing calls `registerRuntime`. That needs `cloudflare()` in `vite.config.ts` and a Worker entry that reads `env` from `cloudflare:workers`. I did not add the plugin: it changes the build output and `vite preview`, which the parallel visual-gate run depends on. Until then the server functions answer 500 `{ error: "server" }` (as logged under DEPLOY 3.2/4.3).
- DEPLOY 4.3 (owner): `wrangler.jsonc` keeps two placeholders, `routes[0].pattern` (`tatsuniya.<owner-domain>`) and `database_id` (`<from-wrangler-d1-create>`). `bin/deploy` (5.2) must refuse while a `<...>` remains. The local migration-apply test is `SKIPPED-not-built` while `migrations/0001_waitlist_reports.sql` is missing (blocker `deploy-3.4-sql-ignore-rule`).
- DEPLOY 4.3 (SF-C fixed, residual risk): `src/start.ts` request middleware answers 413 `{ error: "too_large" }` to a `/_serverFn` POST whose Content-Length is over 8192 or is not a plain integer. A POST with no Content-Length (chunked) is not capped by the app; Cloudflare's own 100 MB cap and the strict Zod schemas apply. Not proved in a running Worker (no `wrangler dev` run).
- DEPLOY 4.1 (note): bandwidth for static assets is `unverified` in `docs/hosting-options.md`; the AWS rows are all unverified. The doc did not exist before this batch although several files cite it.
- DEPLOY 3.x review SF-A (open): `DeployTarget` still has no `static` member listed in `docs/interfaces.md` section 13; static headers are served from `public/_headers`, not through the interface. SF-B (runtime layer test) stays open. Nits N-A and N-B stay open.

## deploy 4.1 to 4.4 review follow-ups (22 Nov 2026, agent-checked)
- SF-1 (fixed): `src/server/bodyLimit.ts` now answers 411 `length_required` to a `/_serverFn` POST without Content-Length; red first in `tests/unit/BodyLimitTest.ts`.
- SF-2 (fixed): `scripts/lib/headers.mjs` rejects scheme-only CSP sources (`https:`); red first in `check-headers.test.mjs`.
- SF-3 open: no test runs `src/start.ts` through the Start runtime; add once the Cloudflare plugin is wired.
- SF-4 open: 4.3 R4.3 is SKIPPED-not-built until `migrations/0001_waitlist_reports.sql` exists (owner blocker deploy-3.4-sql-ignore-rule).
- SF-5 owner decision: `'unsafe-inline'` in script-src/style-src for Start hydration; a nonce is the later fix.
- N-1 `as never` cast in `src/start.ts`; N-2 line-based JSONC strip in `wrangler-config.test.mjs`; N-3 D1 row has no per-database size cap (unverified); N-5 `retryAfterSec` fixed at 60 s, one limiter key shared by both server functions.

- reader-s2 visual review F1-F6 (22 Nov 2026): the earlier "sheet within half the screen" rule (reader-s2-review F1) conflicted with the review's F2 (Source and Settings too small to use). Resolved in favour of a tall modal sheet on phones (`tests/e2e/reader-s2-review.spec.ts` now asserts 60% to full height above the player bar). The plate-share rule still governs the resting screen. Credit chip gets its own row on phones; the number and scene label show only when the provenance toggle opens. N1 (sauƙi glyph on a real phone), N2 (fright-director on Gentle), N3 (Hausa reader on the white cow) stay open.

- reader-s2-r3 R3-F5 (22 Nov 2026, owner decision open): READ-R19.1 and `src/stage/plate-share.js:38` say an open sheet is capped so the plate keeps its share, but round 2 asked for taller phone sheets (Source and Settings measure 680 of 800 px at 360, 724 of 844 at 390, about 85%). Round 1 asked for the cap; round 2 asked for the height; the builder followed the latest. Not changed in code. Owner rules whether a modal sheet counts against READ-R19.1.
- reader-s2-r3 polish, not fixed: P1 scan-box nudges and beat 2 caption, P2 Archive link cut at 390, P3 "sauƙi" shows as "sauki" at 1x, P4 confirm Dodo body/eyes in Gentle with fright-director, P5 home-bar inset unverified.
- reader-s2-r3 P6 and P7 (22 Nov 2026, not changed): the Source sheet label `1914 Hausa p. <n> | 1913 English pp. <a>-<b>` follows READ-R7.1 and `tests/unit/SourceSheetTest.ts:18`, which take the Hausa page from the beat. The review wants "1914 Hausa pp. 151–152" from the tale range. Changing it means amending READ-R7.1 and the test: owner decision. P7 (the p. 152 scan's running head reads "HAUSA SUPERSTITIONS" against a 1914 *Hausa Folk-Tales* caption) needs the provenance-checker to confirm the file; I did not run it.
- fright-engine 1.1 to 1.5 (22 Nov 2026, non-blocking): (1) `heartbeatBpm` is exported from `src/stage/audio.js` (50 to 140 from `config/fright.json` `heartbeat`) but the mock drum scheduler there still uses 54 to 92 BPM; wiring is left to the sound-bed tasks (FRIGHT-R4). (2) `docs/interfaces.md` 1.5 lists `ceilings`, `lampOutMs`, `maxDroppedWords` only; `config/fright.json` now also carries `levelScoreCap`, `silenceMs`, `narrowDread`, `creepDread`, `creepBaseRate`, `creepUnlitFactor`, `creepLitBackoff`, `quietStartShare`, `recoveryBeats`, `heartbeat` so no limit is a constant in code (FRIGHT-R8.7); section 1.5 needs the same keys. (3) The `creepLitBackoff` value 4 and `creepBaseRate` 0.025 per second come from `mocks/monster-compare/compare.js`, not from a decision; owner tunes at FRIGHT 3.5. (4) Same-beat events after a peak are allowed by `checkBudget` (matches the `fright-budget` hook, p+1 and p+2 only); `mayPlay` also drops a peak that would precede an already-played loud event within 2 beats (a seek back).
- fright-engine 1.1 review follow-up (22 Nov 2026): SF-1 fixed (`effectiveMode` now passes `maxIntensity` as `intensityCap`, so it only lowers `config/fright.json` `maxIntensity`; `effectsFor` no longer defaults it to 1; test `SF-1` in `FrightPolicyPropertyTest.ts` red then green). SF-2 stays open for the owner: events on a peak's own beat skip `minRecoverySeconds` (FRIGHT-R8.3 vs the `fright-budget` hook, which counts beats). Not changed.

- fright-engine 1.6 to 1.8 (23 Nov 2026, agent-checked): review should-fix 1 fixed. `docs/interfaces.md` section 1.4 (line 79) makes `fright.level` a required field of the tale JSON, so a well-formed tale always has it; the code now also fails closed. `normLevel` (`src/stage/first-run.js`) maps a missing or unknown level to `gentle`, not `night`; a missing reader mode in `effectiveMode` is still an explicit `night` default. Side effect, intended: an unknown `firstRunLevel` or reader choice is now Gentle. Not checked: the tale Zod schema in `scripts/verify-tales.mjs` (not read), so whether it rejects a missing level is unconfirmed. Should-fix 2 (R1.4 says Night narrows the lamp, R1.1 and P1 say only Full Dark and Nightmare; code follows P1) and should-fix 3 (same-beat event skips `minRecoverySeconds`) and nits 4 to 7 remain open for the owner. New config key used but not in `docs/interfaces.md` 1.5: optional `vibrationPulseMs` (default 300, capped at 400 in `src/stage/haptics.js`). Not wired: `createHaptics`, `dropPlan`, `loadFrightConfig` are not yet called by `engine.js` (task 2.8 wires them).

- fright-engine 1.6 to 1.8 review round 2 (23 Nov 2026, agent-checked): correction to the entry above. `scripts/verify-tales.mjs` does not exist yet; the live guard is `Tale` in `src/stage/stage.js`, which required `fright.level` but accepted any string. It is now `z.enum(["gentle","night","full-dark","nightmare"])` (interfaces 1.4), red then green in `tests/unit/ReviewFixesFrightTest.ts`. Also fixed: `vibrationFor` and `createHaptics` take the tale's `fright.budget` and use the stricter of it and the site ceiling (no budget, no pulse); the replay guard records every event passed to `fire`; `engine.js` builds its limits through `frightLimitsFrom` (fail-closed `loadFrightConfig`); `dropPlan` reads `narrowDread` and defaults `maxDroppedWords` to 3. `levelCeiling` itself stays lenient on a partial config (existing FirstRun tests pass partial configs); the fail-closed step is the loader. Open: `vibrationPulseMs` still missing from `docs/interfaces.md` 1.5. Task 2.8 must pass `effectsFor().mode` and the tale budget to `createHaptics`, and route word drop through `effectsFor().wordDrop`. Review items 5 (workflow and agent loosening, owner to record or revert) and 6 (`post-task-verify` green) are not mine to settle.

- fright-engine 1.6 to 1.8 review round 3 (23 Nov 2026, agent-checked): SF-1 and SF-2 fixed red first (`tests/unit/FrightReviewRound3Test.ts`; nits 1 and 3 too). Open gaps in `docs/interfaces.md`: `topLevelEnabled` is not a key of `Settings` in section 3 (the engine reads it from `setSettings` and mount options; it can now only lower the config value), and `vibrationPulseMs` is missing from section 1.5. Not changed here: nit 5 (word drop default 0 in `effectsFor`, 3 in `dropPlan`), SF-3 (workflow and reviewer-agent edits are owner files, to record in `docs/decisions.md` or revert).

- fright-engine 2.1 to 2.4 review round 1 (23 Nov 2026, agent-checked): B-1 (Skip dead at a stored 7 or after the dawn) and SF-1 (creep at Night) fixed red first (`tests/unit/StonesBarTest.ts`, `tests/e2e/reduced-motion.spec.ts`; creep now reads `effectsFor(...).creepRate`). Still open, not fixed here: SF-2 the stones count is stored under the private key `tatsuniya_stones_<tale>`, not in `tatsuniya.progress.v2` (`docs/interfaces.md` section 8), and the `{type:"stone"}` event (section 6) is not emitted; SF-3 `MAX_FLASH_MS` has no caller in `clips.js` (half of FRIGHT-R5.3 pending); SF-4 `audio-bed.js` is a module and an availability probe only, the live bed is still `audio.js` until 2.6 and 2.8; SF-5 and SF-7 the in-app Gentle switch has no live-toggle e2e test and the Enter key on Skip is not pressed in a test (mutation runs not run); SF-6 the workflow and reviewer config changes are not mine and need an owner record. Nits N-1 to N-6 untouched. Task 2.4 should not be ticked until SF-3, SF-5 and SF-7 are closed or the owner accepts them.

- fright-engine 2.5 to 2.7 (23 Nov 2026, agent-checked): (1) `docs/interfaces.md` §8 puts `sound` and `vibration` in `tatsuniya.settings.v2`, but that store does not exist yet (LIB 1.1). The engine remembers them as `tatsuniya_sound` and `tatsuniya_vibration` (`src/stage/sound-first.js`), like the existing `tatsuniya_fright_choice`. LIB 1.1 should move them. (2) SF-A: `src/stage/progress-store.js` writes `tatsuniya.progress.v2` only through the `localStorage` fallback of §8, from the reader route. IndexedDB and the migration remain LIB 1.1. The engine no longer reads `tatsuniya_stones_<tale>`, and a stored 7 starts a new read-through at 0. (3) §1 `Clip` now has an optional `flashMs`, limited to 150 ms (FRIGHT-R5.3); `effectValid` applies the same limit to `params.flashMs`. (4) FRIGHT-R6.5 asks for one WebP sprite per creature. The only cutout on disk is `mocks/monster-compare/art/dodo-cutout.webp`, which has no tool, prompt, date or terms in `art/briefs/auta-dodo.md`, so it cannot ship. A copy sits at `public/art/creatures/auta-dodo-cutout.webp` for the owner to delete. (5) The demo tale has no `fright.events` or `fright.budget`, so the lamp-out is proved only with test fixtures (`tests/unit/LampDeathTest.ts`, `tests/e2e/lamp-and-words.spec.ts`, injected through `page.route`).

- fright-engine 2.5 to 2.7 review round 1 (23 Nov 2026, agent-checked): fixed red first: B-2 (`safeLocalStorage` in `src/stage/progress-store.js`, used by the reader route; `tests/unit/BlockedStorageTest.ts`), SF-1 (`audio.js` gains `hold(ms)` and the engine calls it with the new bed's hold; `tests/unit/AmbientHoldTest.ts`), SF-2 (a clip with `flashes: true` must declare `flashMs`; `FlashDurationTest.ts`; the `ClipMaskTest` and `FlashRatePropertyTest` fixtures now declare `flashMs: 100`, their rate assertions are unchanged), SF-3 (Gentle holds the creature's pose and eye pulse; `MonsterRendererTest.ts`), SF-4 (`setVoiceMuted` mutes the narration element through `voiceElement`; `SoundFirstTest.ts`). Still open: B-1, the sprite `public/art/creatures/auta-dodo-cutout.webp` could not be deleted by this lane (`public/art/**` is denied to it); the owner deletes it, and the sprite part of 2.5 stays open. SF-5 (the lamp keeps its own played-events record, so the dread budget sees only lamp events, and refused events emit no `dread-dropped`) and SF-7 (the creature renderer is not imported by `src/`) are 2.8 work and are not changed here. SF-6 (workflow and reviewer-agent edits) needs an owner record in `docs/decisions.md`. The old `audio.js` bed still plays beside `audio-bed.js` (hold now silences both); merging them is left to 2.8.

- fright-engine 2.5 B-1, OWNER-BLOCKED (23 Nov 2026, agent-checked): `public/art/creatures/auta-dodo-cutout.webp` has no provenance (no tool, prompt, date or terms in `art/briefs/auta-dodo.md`; FRIGHT-R6.4, honesty rules) and shows a clear face, which the brief's negative prompt rules out. `public/art/**` is denied to the engineer lane, so it was not deleted. Nothing in `src/`, `tests/`, `scripts/`, `config/` or `contract/` references it (grep run 23 Nov; only `docs/RUN-LEDGER.json` and this file name it). The sprite half of 2.5 stays open. The owner deletes the file before any build that ships `public/`.

- fright-engine 2.8 and 2.9 (23 Nov 2026, agent-checked): (1) Task 2.8 says "emit the `peak` event of `docs/interfaces.md` section 4", but section 4 has no `peak` event. It has `dread` with a `peak: boolean` flag and `dread-dropped`. I emit those two and added no new event type; the owner should reword the task or add the event. (2) SF-8 is closed in `docs/ui/screens.md` (S3): ids `#headphones-prompt`, `#btn-headphones-on`, `#btn-headphones-skip`, `#lbl-vibration`, `#chk-vibration`; they are still absent from `docs/interfaces.md` and the stage contract (the contract is locked, so I did not touch it). (3) SF-1 audio bed, still partly open: the engine now starts the new bed on the first gesture, drives it with dread, holds silences on it and sends panned peak cues through it (`sound-first.js`). But `audio.js` (wind, crackle, drum, omens) and the voice analyser (`engine.js ensureVoiceGraph`) each still own an `AudioContext`, so three contexts exist and two wind beds sound together. Merging them is an `audio.js` change that I did not make; no listening or device check was run. (4) SF-5 closed: one played list for all event kinds, and a refused lamp event now emits `dread-dropped` with `level`, `reduced-motion` or `budget`. (5) Task 2.9: the Nightmare ladder, cap 5, 0.9 threshold and effects already existed from 1.6 to 1.8 and READ 6.5; the new part is the stage reason "Nightmare is unavailable because ..." (`nightmareWhy` in `engine.js`). The "switched off on this device" wording for `topLevelEnabled: false` is kept, because `FrightLabelsTest` asserts it. (6) The creature canvas is drawn from a scene's own `atlas`; no sprite is added, and `public/art/creatures/` is untouched (B-1 stays with the owner).
- fright-engine 2.8 review round 1 (23 Nov 2026, agent-checked): fixed red first, SF-A (`sound-first.js` queues a peak cue asked for during a held silence and plays it when the silence ends; `SoundFirstTest.ts`), SF-B (`audio.js` takes `{context, bed}`: the ambient layer borrows the bed's AudioContext, plays no wind, and does not close the shared context; the voice analyser shares it too; one AudioContext once sound is on; `AudioBedMergeTest.ts`), SF-D (a peak that made no sound sets `data-counterpart` on the stage for 1.8 s, `lamp` narrows the lamp; `text` and `still` have no extra style), SF-E (the creature canvas is dropped on a beat change and at Gentle or Reduced Motion). SF-C: the haptic wiring already worked; the new engine test with a `navigator.vibrate` spy was green on its first run, so it is a characterisation test, not red first. Still open: B-1 (sprite provenance, owner), SF-6 (owner record), N-1 to N-5. Not run: a listening check of the merged bed, a real device, a screen reader. The `peak` event wording of task 2.8 is still the owner's to settle (see the 2.8 entry above).
- fright-engine 2.8 review round 2 (23 Nov 2026, agent-checked): the earlier line that says three `AudioContext`s exist (entry at line 643) is stale. After SF-B the reader makes one, shared by the bed, the ambient layer and the voice analyser. Fixed red first in `tests/unit/ReviewRound2Test.ts`: B-2 (`audio.js` suspends only a context it owns, so the sound switch no longer silences the narration voice), S-1 (`sound-first.js` `cancelPending()`, called by `stop()`, on a beat change and when the level drops to Gentle), S-3 (`reader.css` gives `text` and `still` counterparts a visible stand-in, off under Reduced Motion and Gentle). S-2: the added Gentle and Reduced Motion canvas tests now use an atlas and pass; the older SF-E test in `PeakWiringTest.ts` has no atlas, so it still proves nothing. Still open for the owner: B-1 (creature sprite provenance), S-4 (SF-6 loosened review settings), S-5 (the `peak` event wording).

- marketing-site 1.2 (23 Nov 2026, agent-checked): the task asks for a route-table test that fails on a missing route file, but `/how-its-made`, `/faq`, `/press` and the 404 route are built by tasks 6.4, 6.6, 6.7 and 6.9, and `scripts/tests/routes.test.mjs` pins exactly the nine files of the main table in `docs/interfaces.md` 6.1. Adding the four rows to the main table would break that test or need placeholder pages. Chosen: a second block `<!-- iface:marketing-routes -->` with a Status column (`built` needs the file; `task N.M` needs the task and no file yet); `tests/unit/MarketingRoutesPinTest.ts` enforces both. When a page lands, its row must flip to `built` and move into the main table (owner of `routes.test.mjs` to approve the count change). There is no PWA manifest yet (LIB), so the `start_url` check reads the manifest only when it exists and otherwise pins the text in interfaces 6.1.
- marketing-site 1.1 (23 Nov 2026, agent-checked): `scripts/copy-lint.mjs` is not yet a step of `npm run verify` (its test is, through the script-tests glob). It checks digits and the banned phrases, not number words such as "two"; the label rule knows the AI-assisted, synthetic voice, natural voice and reviewed/proofread families only. `config/marketing.json` `origin` is the design's placeholder until the owner picks the host.
- marketing-site 1.1 to 1.3 review round 1 (23 Nov 2026, agent-checked): (1) S-1: `design.md` (route table) puts the 404 route at `src/routes/$.tsx`; `docs/interfaces.md` 6.1 said `__root.tsx`. Resolved in favour of the spec: the row now pins `$.tsx` (task 6.9) and `MarketingRoutesPinTest.ts` no longer exempts `__root.tsx`. Owner may instead choose the root layout's not-found component; then change the row and the test together. (2) S-9: `design.md` shot 9 end-card labels read "Synthetic narration (Spitch)", which the closed label list and `scripts/copy-lint.mjs` refuse (the list says `synthetic voice (Spitch)`). `config/trailer.json` now has an `endCard` field using the list's wording; the design text should be changed to match, or the list extended, by the owner. (3) N-2 (trailer schema does not enforce at most one peak sting and the 1.5 s silence, MKT-R3.6) is left to task 5.1, which owns `trailerTimeline`. (4) N-4 (`Coming · Text Preview` vs `Text preview`) is left: the first is the spelling `docs/ui/screens.md` line 53 fixes for a status badge.

- corpus-and-tale-pipeline 2.1 to 3.2 (23 Nov 2026, agent-checked): readings used, none contradicts `docs/interfaces.md` but each fills a gap. (1) CORP-R2.7 says the compiler "writes" the Boko change list, while `iface:clean-transcript` only names the file. Reading: `corpus/clean/<slug>.boko.md` is the compiler's input (authored by the tale-compiler lane), one line per beat `<n>: print -> modern; print -> modern` or `<n>: (none)`, print form one word; `compile-tales` applies only the listed re-spellings to `colonial1913` and fails on an unused change or a missing beat entry. (2) A paragraph of more than three sentences needs the same number of English sentences, otherwise the compile fails and the transcript must split the paragraph; a paragraph of up to three sentences is one beat with its whole English. (3) `corpus/launch.json` does not exist yet (`iface:launch-config`); `compile-tales` needs it for `frightLevel` and the Hausa title and exits 1 naming it when absent; its creation is CORP 3.3 or the owner. (4) The scan file naming for `sourceSpread` follows the existing `public/scans/` names for Tremearne (`hausa-folk-tales-p<HA>.webp`, `tremearne-p<EN>.webp`) and is a convention for Rattray (`rattray-v<vol>-p<page>.webp`); the boxes are page-wide placeholders. (5) `compile-tales` takes `--tale` only; no `--tale` exits 2 until CORP 3.3 builds the whole set. (6) `verify-tales --viewport` exits 2 saying CORP 2.2 is not built, so it never passes silently. (7) The `silenceBefore` rule: a run of more than four beats above `narrowDread` (0.7, `config/fright.json`) needs at least one `silenceBefore` beat inside the run; the spec does not say where. (8) The task 2.3 test `scripts/tests/font-glyphs.test.mjs` already existed from READ 2.3 and passes; CORP 2.3 added `scripts/lib/font-check.mjs`, which `verify-tales` runs on the same files.

- corpus-and-tale-pipeline 3.3, 4.1 to 4.3 (23 Nov 2026, agent-checked): (1) Audio kind and name: `requirements.md` CORP-R4.2 and R5.3 and `interfaces.md` 1.1 (`BeatAudio.kind`) say `"human" | "spitch"` and `<nn>.spitch.opus`; `interfaces.md` 9.2 says `"human" | "synthetic"` and `<nn>.synthetic.opus`, with `spitch` legacy. `audioBadge` and `checkAudioAssets` accept all three kinds and require the suffix that matches the kind (`.spitch` for `spitch`, `.synthetic` for `synthetic`, none for `human`). `scripts/narrate.mjs` still writes `.spitch.opus`. The badge text stays "Text + synthetic audio (Spitch)" for either synthetic kind; the owner should pick one spelling and delete the legacy one. (2) `corpus/launch.json` still does not exist, so `compile-tales --index` exits 1 naming it on the real repo; its creation is open (also issue 3 of task 3.2). Its `tales` map must hold `frightLevel` and `title.ha` for the three stretch tales too, because a Coming card shows the level (`docs/ui/screens.md` line 53); R1.6 says launch.json must not name a tale "that is not locked", which would forbid that, so the builder allows locked and stretch and refuses anything else. (3) An unbuilt stretch tale is written as `status: "retelling-draft"`, `audioBadge: "Text preview"`, `provenanceLabel: "Coming"`, `packBytes: 0`; the interface does not say what `provenanceLabel` is for a tale with no text. (4) A locked tale with no compiled file is left out of a working `--index` build (named on stdout) and fails `--index --release`; R1.7 forbids a stub, so no placeholder entry is written. (5) `packBytes` is the tale JSON plus `public/audio/<slug>/` only, until the pack builder of interfaces 7.2 exists. (6) `provenanceLabel` for a reviewed or complete tale ("Modern Boko", "Complete") is not fixed by the spec; it reuses `source-sheet.js` ("Modern Boko") and the `docs/ui/screens.md` "Complete" badge, and any tale without a named, dated reviewer and `needsNativeReview: false` is "Modern Boko draft". `checkAudioAssets` probes no file itself: the caller supplies `stat(src)`; `oggOpusDuration` reads the Ogg granule for the real duration, but `verify-tales` does not call either yet (task 7.x).

- auta-dodo clean transcript (23 Nov 2026, agent-checked): (1) The clean format (`docs/interfaces.md` 1.4, `iface:clean-transcript`) has `proofread: { by, date, against }` and no field saying "agent-checked, not human". Chosen without a new field: `by` starts with "agent" (`agent-checked (agent-vision)`), `src/lib/compile-tale.js` then writes "Agent-checked against the scan, not human-proofread." into `review.note`, and `provenanceLabel` (`src/lib/tale-status.js`) never lifts "Modern Boko draft" for a `review.by` starting with "agent". Owner may prefer an explicit `proofread.kind: "agent" | "human"`; that changes 1.4, the spec and the compiler together. (2) The Hausa citation for `auta-dodo` ("EN pp. 408-410 · HA p. 151", D-level owner decision) should probably read "HA pp. 151-152": paragraph 7 is on HA p. 152 (leaf 167), and the compiler derives `source.pages` from the paragraph pages, so a compiled tale will say "HA pp. 151-152" against the candidates entry. `corpus/candidates.json` not edited, owner decides. (3) `docs/evidence/provenance/auta-dodo.json` has 9 rows and none covers the Hausa last sentence on p. 152 ("Wannan ya kare."); HA p. 152 is cited by no row, so the p. 152 Hausa text is unverified by the provenance-checker (the agent-vision pass in `corpus/proofread/auta-dodo.md` is the only check of it). (4) BLOCKED: the engineer lane is denied writes to `corpus/clean/**` (deny rule `fs_write` matching `corpus/clean/**`, source subagent-profile), so `corpus/clean/auta-dodo.json` is not written. The owner approval of 23 Nov 2026 needs the owner or a lane with that permission to write it; the intended content (7 paragraphs, 6 Hausa and 3 English fixes, `mai-kissa` left, change list, open questions) is pinned by `scripts/tests/agent-checked.test.mjs`.

- fright-engine 2.8 (23 Nov 2026, agent-checked): (1) Task 2.8 says "emit the `peak` event of `docs/interfaces.md` section 4", but section 4 has no `peak` event: it has `dread` with a `peak: boolean` flag (and `dread-dropped`). Code and `interfaces.md` agree; the engine emits `dread` with the flag, per the owner's reading (23 Nov 2026). The task wording in `.kiro/specs/fright-engine/tasks.md` is still to be changed by the owner (the file is denied to the engineer). No `peak` event was added. (2) The "Cold air stirs" omen is routed through `routePeaks` as a `sound` event of score 2 (`OMEN_SCORE`, `src/stage/engine.js`). Score 2 is an engine choice, not set by the spec or `config/fright.json`; it counts toward `maxTotalScore`, is never a peak, and is refused at Gentle (level cap) and under Reduced Motion. Its played-list key is `beat:sound:2`, so a tale sound event of score 2 on the same beat would be treated as a revisit of it.

- agent-checked clean-file tests marked `todo` (23 Nov 2026): the three tests in `scripts/tests/agent-checked.test.mjs` that read `corpus/clean/auta-dodo.json` are `todo` (reported, assertions unchanged) because the owner-written file is missing (blocker `auta-dodo-clean-file`); remove the `WAITING` option when it lands.

- library-offline-pwa 1.1 to 1.5 (23 Nov 2026, agent-checked): none contradicts `docs/interfaces.md` section 8; each fills a gap. (1) Migration (LIB-R4.2): the mock saved `{ term, gloss, beat }` words and bare beat numbers, while a v2 `SavedWord` and `Bookmark` need `pos`, `diff1913`, `taleId`, `ha`, `en` and `sourcePage`. `src/lib/migrate-mock.ts` takes `taleId` (default `auta-dodo`, the mock's only tale) and an optional `resolveBeat`; without it the missing fields are `""`, never a guessed source page. Owner to confirm. (2) The Anki last column "Story & Beat" has no format in section 8; written as `<taleId>#<beat>` (the bookmark key). The mock wrote `86-<beat>`. (3) The header is written unquoted as in section 8; data fields are quoted. A field that starts with `=`, `+`, `-` or `@` is not neutralised for spreadsheets. (4) `design.md` says storage is tested with `fake-indexeddb`; it is not a dependency and Node has no IndexedDB, so `storage.ts` takes any `KV` backend, tests use an in-memory one, and `idbKV` is untested here (needs a browser run, LIB 2.x e2e). (5) Shelf: the filter names map `Dusk`, `Evening`, `Late Night` to `night` 1, 2, 3 (LIB-R1.1 gives the order only); Family Mode keeps only `gentle` and `night`, so an unknown level is hidden.

- fright-engine 3.1 to 3.4 (23 Nov 2026, agent-checked): (1) FRIGHT-R6.4 says creatures are sourced from `docs/art/<slug>.md`; the art-direction steering, the compiler (`scene.brief`) and the honesty rule all use `art/briefs/<slug>.md`. I followed `art/briefs/` (the staging check looks for `art/briefs/baby-witch-town.md`). The owner should fix R6.4's path. (2) Task 3.2 asks for "the art brief for each creature", but the engineer profile denies writes under `art/**`. Drafts are in `docs/drafts/art-briefs/` (baby-witch-town, dodo-magic-door, cheated-death); the dodo creature brief already exists in `art/briefs/auta-dodo.md`. They must be moved by the plate-brief-writer lane or the owner, and `verify-tales` fails `baby-witch-town` until `art/briefs/baby-witch-town.md` exists. (3) Task 3.3 says the notes show "on the landing page", but `src/routes/tales/$slug/index.tsx` is a placeholder owned by the library spec and no compiled tale data is served yet. I built the line (`contentNotesLine`, `src/lib/content-notes.js`) and the reader's first-entry notice only; the landing route must call the helper. (4) Task 3.4 says the compiler fails over-budget tales, but the compiler wrote an empty events list and a fixed default budget, so it could never fail. It now takes `launch.json` `tales.<slug>.fright = { events?, budget? }` (new optional key, not yet in `docs/interfaces.md` 1.x) and runs `checkBudget`. The owner should add that key to the interface doc. (5) Family Mode: the shelf half (hiding, empty-state line) is `src/lib/family-mode.js`; the shelf and the Family Mode switch UI belong to library-offline-pwa and are not wired. The reader honours `settings.familyMode`.

- library-offline-pwa 1.1 to 1.5 review fix round (23 Nov 2026, agent-checked), open items for the owner: (S-3) `src/stage/progress-store.js` writes `tatsuniya.progress.v2` to `localStorage` only, while `storage.ts` reads IndexedDB first; merge when LIB 2.2 routes progress through `storage.ts`. (S-4) `docs/interfaces.md` section 8 lists six stores; `storage.ts` has four (`progress`, `savedWords`, `bookmarks`, `reports`); `settings.v2` and `tour.v2` are not built. Owner to decide which task owns them. (S-6) `migrate-mock.ts` `resolveBeat` must only be passed when the mock's beat split matches the compiled tale's split, or it could attach the wrong source page; the matching rule needs an owner ruling. (S-7) LIB-R2.3 "mark completed at the final beat" has no code in 1.1 to 1.5; it belongs to LIB 2.2. (S-2) `idbKV` still has no executed test (`fake-indexeddb` not installed).

- fright-engine 3.1 to 3.4 review fix round (23 Nov 2026, agent-checked), open for the owner: (B1) the three creature briefs still sit in `docs/drafts/art-briefs/` because the engineer profile denies `art/**`; a second write attempt was blocked the same way. Move them unchanged (minus the first comment line), or `verify-tales` fails `baby-witch-town`. (B2) The landing-page half of 3.3 needs the library spec's landing route to call `contentNotesLine`; amend 3.3 or keep it open. (F1, F10) `checkBudget` counts recovery in beats, not in reading seconds against `minRecoverySeconds` (R8.5, P18), and a peak on beat N-1 passes. Owner rules whether build-time recovery is measured in seconds and whether the end of the tale counts as recovery. (F2) The `hikima` beat is kept quiet only when it is the last beat; owner to confirm that is the intended reading of R8.4. (F3) The compiler's default budget is 1 peak and total 8 for every tale; D19's 3 and 18 for the four monster tales must come from `launch.json` `fright.budget` per slug, not from `kind` (`baby-witch-town` is `why-story`). (F4) `docs/interfaces.md` 1.x lacks `launch.json` `tales.<slug>.fright`; the owner adds it. (F5, F6 done) The notice text is now a polite live region and the e2e checks the notice does not overlap the player; `content-notes.spec.ts` 5 passed after the change. (F12) Three `.kiro/` changes in the tree (`bundle-budget.mjs`, reviewer agent, workflow effort) are not by this lane and not recorded in `docs/hook-patches.md`; owner records or reverts. (F13) The staging check does not compare Hausa labels with Hausa terms; the terms come from the Hausa reviewer.

- fright-engine 3.4 round 2 (23 Nov 2026, agent-checked), owner rulings applied by the conductor: (F1) recovery is now measured in reading seconds at `config/fright.json` `fastReadingWps` (4 words a second, a fast reader, the cautious side) from each beat's `ha`; beats with no text at all skip the seconds check. (F10) a peak needs `recoveryBeats` beats after it. (F3) the compiler's default budget is 3 and 18 for `auta-dodo`, `baby-witch-town`, `dodo-magic-door`, `cheated-death` (by slug), 1 and 8 otherwise. All three are pinned in `scripts/tests/dread-budget-verify.test.mjs`. (F2) NOT applied: "keep the hikima quiet" read as "no event scoring 2 or more on the last beat" fails the ticked 1.5 test `DreadBudgetPropertyTest.ts:56-57` (a score 3 event on beat 10 of 10 is expected to pass). Only a peak on the last beat is refused. Owner rules whether the 1.5 test changes. The two fixtures changed: `within.json` beat 7 score 4 to 3 (a second peak at beat 7 now fails F10) and beats 5 and 6 are 17 words each (F1); `over.json` unchanged.

- library-offline-pwa 2.1 to 2.3 and the 1.1 to 1.5 carry-over (23 Nov 2026, agent-checked). Closed: (S-C) overlapping `saveWord` and `bookmarkBeat` lost a record because each read, changed and wrote with no lock; `Storage2.update` now runs one locked read-modify-write per backend (`tests/unit/StorageRaceTest.ts`, red then green, 12 overlapping saves kept 1 before). (S-B) a write to an earlier backend now removes the stale copy from later ones, best effort. (S-A) `fake-indexeddb` 6.2.8 added, exact, `--ignore-scripts`, listed in `docs/framework-pins.md`; `tests/unit/IdbStorageTest.ts` runs `idbKV` in Node. (S-3) the reader now reads and writes progress through `storage.ts` (IndexedDB first, localStorage fallback); `src/stage/progress-store.js` is no longer used by the route and is left in place with its tests. `seven-stones.spec.ts` read `localStorage` directly, so it now reads IndexedDB then `localStorage` the way the app does (same assertion, plus `expect.poll` because the write is asynchronous). Open for the owner: (1) `public/data/tales/index.json` does not exist (no tale is compiled, `corpus/launch.json` is absent), so the shelf renders from `src/lib/shelf-data.ts`, a static list checked against `corpus/candidates.json` and `scripts/lib/catalogue.mjs` by `ShelfDataTest.ts`. Fright levels in it are placeholders: the four full-dark launch tales follow `docs/ui/screens.md` S1, `water-of-ladi` is set to `night` (the Family Mode text names only four), and the three stretch tales are guesses (`goat-hyena` night, `gizo-hyena-cubs` gentle, `gizo-lion` night). `launch.json` should supply them. (2) Only `auta-dodo` has a reader (the demo draft); the six other launch cards say `Coming` with no Read link, which `screens.md` does not describe for a launch tale. (3) `screens.md` S1 asks for the Hausa title on a card; the shelf shows none, because the label guard (`marketing-labels.spec.ts`) fails any `lang="ha"` text it was not given as a catalogue line, and the only Hausa title on disk is an unreviewed draft. (4) The Download / Remove button and pack state of S1 belong to LIB 4.x and are not built. (5) Task 2.2 says "reader events"; I used `beat`, `level`, `stone` and `ended`. `completed` is set on reaching the last beat (LIB-R2.3) and cleared when the reader goes back, and a finished tale reopens at beat 1. The engine's initial `frightMode` is not restored on resume (a darker level should not return without the gate); only beat and stones are. (6) Opening a tale at beat 1 creates a progress record, so the shelf offers Continue for any tale the reader opened, even without moving. (7) The `settings` store is now in `storage.ts` with the filter and Family Mode (section 8 lists it; LIB-R4.1 names four stores, so `STORE_KEYS` stays four and `SETTINGS_KEY` is separate). Family Mode on the shelf is stored but the reader does not read `settings.familyMode` yet (carried from review S-1). (8) "Clear my data" deletes the stores, `tatsuniya-tale-*` caches and all `tatsuniya_` / `tatsuniya.` localStorage keys; the shell cache stays because it holds no reader data. The `index.json` fetch is not attempted, to avoid a 404 console error until the file exists.

- corpus-and-tale-pipeline 4.4 and 4.7 review round 1 (23 Nov 2026, agent-checked): (S-1) `scripts/narrate.mjs` still has its own Spitch client (`API_BASE`, its own `fetch` calls), so the code a live run would execute is not the `SpeechAdapter` that `tests/unit/SpeechAdapterTest.ts` tests; CORP-R5.1 says narration goes only through the adapter. Not rewired here (`narrate.mjs` has its own tests and a different voice default, `hasan`, and writes `.spitch.opus`); it needs a follow-up task with 4.11 and 4.12. The owner adds the task. (S-3) `docs/interfaces.md` section 12 lists "alignment error measured" in the narration record; the check (`scripts/lib/narration-rights.mjs`) requires "Aligner and version" (real value once human audio exists) and "Signed", which section 12 does not list, and does not require an alignment error. The template has the line "Alignment result" under Notes only. The owner decides: add "Signed" and drop or enforce "alignment error" in section 12 (4.8 owns the measured offsets). (S-8) `align(audio, text)` in section 9.1 returns `{w, t0, t1}[]` but does not say whose spelling. Chosen: one entry per `tokenise(text)` token in the source spelling; when the recogniser hears a different number of words the span is shared out by token length, so those times are estimates, not measurements (4.8 must still measure the 150 ms on the real recording). (Other) section 9.1 names Gemini the default provider and Spitch the fallback; task 4.4 asks for Spitch and a fake only, so no Gemini adapter exists. `opts` (`style`, `speakers`) is accepted and ignored by the Spitch adapter.

- library-offline-pwa 3.1 and 3.2 and the 2.1 to 2.3 should-fix round (23 Nov 2026, agent-checked). (1) `docs/interfaces.md` 7.1 says an uncached navigation offline gets "/offline.html with a link to /", while LIB-R5.5 and `docs/ui/screens.md` say a link to the shelf. `public/offline.html` (empty before) now carries both links: "Go to the shelf" (`/shelf`) and "Tatsuniya home" (`/`). The owner picks one wording for the interface. (2) 7.1's shell list names prerendered routes, fonts, `data/tales/index.json` and `data/packs.json`, but not the hashed `/assets/*` JS and CSS the pages need to run offline. They have no stable names, so `public/sw.js` keeps them cache-first on first fetch (stored in the shell cache, deleted with it). A full offline first visit needs a build step that writes the hashed file list into the worker (not built; belongs with LIB 4.1 `packs.json`). (3) 7.1 lists `/how-its-made`, `/faq`, `/press`, `data/tales/index.json` and `data/packs.json`, none of which exist yet. The worker skips a shell URL that does not answer 200 and fails the install only if `/offline.html` is missing, so the install does not break before those pages are built. (4) The client-only reader route has no entry in 7.1's per-slug list; the worker caches one reader shell (`/tales/auta-dodo/read`) and serves it for any `/tales/<slug>/read` navigation that is offline and uncached, on the assumption that a client-only route renders one empty shell for every slug. Not proved against a production build (only `vite dev` ran). (5) `public/sw.js` hard-codes the ten shelf slugs and the ten `.woff2` names; `ServiceWorkerTest.ts` fails if either list drifts. (6) The interface's registration is not specified. `src/lib/sw-register.ts` registers `/sw.js` at scope `/` in production builds only (`import.meta.env.PROD`); the e2e spec registers it by hand against `vite dev`. A real production-build offline run (`vite build` plus `vite preview`) was not run. (7) Icons: `scripts/make-icons.mjs` writes four non-figurative lamp-flame PNGs; provenance in `docs/icons-provenance.md`. A human has not judged how they look on a device. (8) Review items closed: SF-1 (tale landing page), SF-2 (`bannerCandidate`, Family Mode banner), SF-3 (credit lines now name Malam Shaihu and Hausa Folk-Tales 1914), SF-4 (`idbKV` reopens on a closed connection and on `versionchange`; after a `versionchange` upgrade by a newer build the old code gets `VersionError` and falls back to localStorage), SF-5 (`migrateMock` uses `storage.update`), SF-6 (stored once on `ready`). `SOURCE_LABEL` text changed, so the card source lines are longer; at 360 px they wrap (not checked by a screenshot).

- library-offline-pwa 3.1 and 3.2 review round 2 (23 Nov 2026, agent-checked). (B-1, closed) the shell cache name was a hand-bumped number; `scripts/stamp-sw.mjs` now writes a content hash into `dist/client/sw.js` on `npm run build` and in the `verify` step `stamp-sw`, and `docs/interfaces.md` 7.1 says so. (SF-2, closed) the hashed js and css are precached from `BUILD_ASSETS`; the production run found a second fault, a host answering `Vary: Origin` made a module request miss the precached copy, so every lookup now passes `ignoreVary`. (SF-3, open for the owner) the shelf prints the steering credit lines verbatim, so Rattray tales read "Malam Shaihu (author)", not "teller"; the steering file is the source, change it there if "teller" is wanted, then change `SOURCE_LABEL` and `ShelfDataTest` together. The book titles moved to `SOURCE_BOOK`. (SF-5, partly closed) a new `playwright.preview.config.ts` and `tests/e2e-preview/offline-production.spec.ts` run the built, stamped worker under `vite preview`; the stale `dist/` problem is that the stop gate reads `dist/client/index.html`, which exists only after `npm run build`; `verify` builds first, so only a run of single steps can see a stale or missing `dist/`. Today only `auta-dodo` has a reader, so the spec checks that `/tales/gizo-greedy-birds/read` hydrates as "not ready", not as auta-dodo; when a second tale has a reader, assert its title offline. (SF-7) the first-fright-level test exists at `tests/e2e/library-review-fixes.spec.ts` ("SF-6"). (N-1) the regex-on-source POST e2e test was deleted; `ServiceWorkerTest.ts` drives a real POST. (N-2) an unknown tale slug answers 404 through `notFound()`. (N-3, still open for LIB 4.x) `/audio/*.opus` Range requests get a full 200 from the worker; iOS needs 206. SF-6 (owner) and SF-8 (placeholder fright levels, no `index.json`) are unchanged and not touched here.

- library-offline-pwa 2.7, 4.2, 4.3 and the S-1/S-2/S-4 carry (24 Nov 2026, agent-checked). (S-4, closed in code) A downloaded pack was never refreshed: the worker answers every pack URL cache first, so a corrected tale JSON or a new `haSha256` never reached a reader who held the pack. `src/lib/packs.ts` now compares the size of each cached file with `packs.json` (`state(slug).stale`) and refetches mismatches, using `fetch(url, { cache: "reload" })`; `public/sw.js` sends a `reload` or `no-store` request to the network and never to a cache. A size check cannot see a same-length edit; a content hash per file in `packs.json` (CORP 5.3 / LIB 4.1, another lane) would. Open for the owner: add `sha256` to the `files` entries in `docs/interfaces.md` 7.2. (S-1, closed) The install now rejects on any non-404 failure of a shell file, so a flaky first visit does not leave a half-built shell; a 404 is still skipped because several listed pages are not built yet. If every listed page must exist at build, the stamp step should drop the 404 allowance. (Gap) `docs/interfaces.md` 7.2 says persistent storage is requested on the first pack request but fixes no place to remember it; `packs.ts` asks once per page session and skips the request when `persisted()` is already true. (Gap) `docs/interfaces.md` 7.2 lists five card states; LIB-R6.6 adds "Not enough space", so `stateLabel` has six. (Not wired) The card has no Download or Remove control yet: `public/data/packs.json` does not exist (LIB 4.1 waits for the auta-dodo pack), so a button would fail. `browserPackManager()` is ready for it.

## 24 Nov 2026, interfaces 1.1, 1.2, 2.1, 2.2 (engineer, agent-checked; each entry is open and needs an owner or reader ruling)
- **auta-dodo `narrator.dialect` is "Kano" because the schema forces it, not because a source says so. CLOSED 24 Nov 2026 (owner decision D35, `docs/decisions.md`): the schema and `docs/interfaces.md` 1.1 now allow `"Kano" | null`, and `auta-dodo` carries `null`. Still open: `src/lib/compile-tale.js:244` writes "Kano" for every tale, so a recompile reverts `auta-dodo`.** (original entry:) `src/lib/tale-schema.js:161` makes `narrator.dialect` the literal `"Kano"` (and `docs/interfaces.md` 1.1 repeats `dialect: "Kano"`); `src/lib/compile-tale.js:244` writes `{ name: "No narration yet", dialect: "Kano", year: 1914 }` for every tale. Neither the clean transcript, the candidates file nor the scan page states a dialect for story 86 (Tremearne's Hausa text, 1914). A tale from another teller or place could not be compiled. Pinned as it is today in `tests/unit/TaleBlockPinTest.ts` (block and validator agree). Open: the owner or the Hausa reader decides whether the field is a free string, an enum with `"unknown"`, or stays `"Kano"` with a source.
- **1913 footnotes (1) and (2) and the p. 410 variant are not in `corpus/clean/auta-dodo.json`.** The English text keeps the markers "(1)" (paragraph 1, the grain-binns) and "(2)" (the Sarikin Karma), but the committed file (ef195f2) has `editorialNotes: []`. **Update, 24 Nov 2026:** the working tree now holds two `editorialNotes` (file mtime 24 Nov 01:00): one for the endnote markers (1) and (2), which refer to Tremearne's back-of-book Notes (deferred), and one with the printed p. 410-413 variant text. They are uncommitted, their author is not recorded, they await owner confirmation, and they are not yet checked against the scan (the variant text carries unlogged OCR fixes such as "hfted" to "lifted"). Nobody has been told to revert or keep them. The paragraph that begins "A variant of this is the more common, perhaps" (EN p. 410, the Barra and Auta story that runs on after "That is all.") is also absent; `docs/interfaces.md` 1.1 (`source.editorialNotes`, "variant appendices moved out of the telling") says such text goes there. Not fixed: tale and note text come only from a proofread transcript. Open: transcript-proofreader or the owner copies the footnotes and the variant from the scan (cu31924026472278 leaves 455-457) into `editorialNotes`, labelled as the 1913 editor's.
- **clean-transcript block against `corpus/clean/auta-dodo.json` (found by `tests/unit/CatalogueBlockPinTest.ts`).** (1) The file has four keys the `iface:clean-transcript` block does not list: `status`, `note`, `changes` (the OCR fix log) and `openQuestions`; the compiler ignores them. (2) `proofread.by` is `"agent-checked (agent-vision)"`, not a person, while the block and `docs/interfaces.md` 1.4 say only `by: string`; `compile-tale.js` tells an agent from a human by a leading "agent" in that string. (3) The real file does not compile today: `compileTale` stops at "paragraph 2: English has 7 sentence(s) for 8 Hausa sentence(s)" (checked with the owner's `config/fright.json` and a stand-in launch entry; `corpus/launch.json` is not on disk, which `scripts/compile-tales.mjs` also needs, so `public/data/tales/auta-dodo.json` (untracked) was not made from this file as it stands). (4) The compiled tale's `source.pages` is "EN pp. 408-410 · HA pp. 151-152" while `docs/interfaces.md` 1.1 and the D20 note give "EN pp. 408-410 · HA p. 151". The pins hold these as named drifts so neither side moves silently. Open: owner chooses whether the block lists the four keys and the agent form of `by`, splits paragraph 2, adds `corpus/launch.json`, and rules on the HA page range.

### 24 Nov 2026, interfaces 1.4 and 16 status lines (review SF-5, SF-6)
`docs/interfaces.md` section 1.4 said `corpus/clean/` did not exist, although `corpus/clean/auta-dodo.json` is written (agent-checked). It now says `exists` and names `IFACE 2.2`. Section 16 said "Status per row" but its rows carry no status; it now says Status: `new`. Related and still open: the auta-dodo footnote entry above says `editorialNotes` is `[]`, but the file now holds two notes with no recorded author (review B-1). The footnote entry above is now corrected to say so. The owner must say who added them and confirm them; do not revert or edit the file in this lane.

### 24 Nov 2026, library-offline-pwa 4.2 review round 3: `download()` result union (engineer, agent-checked; open, needs an owner ruling)
`docs/interfaces.md` 7.2 (`iface:pack`) says `download(slug, onProgress, signal) -> Promise<"ready"|"partial"|"no-space">`, and its card-state line lists five states without "Not enough space". `src/lib/packs.ts` returns a fourth result, `"retry"`: since review N-1 when `packs.json` cannot be had, and since review round 3 when a core (non-lazy) file is not cached after the run (a failed core file used to return `"partial"`, which 7.2 and LIB-R8.5 reserve for a missing lazy file). A cancel still returns `"partial"` (pinned by `tests/unit/PackStateTest.ts`, "a cancelled download keeps what it has and reads as retry"); LIB-R6.2 ("keep what it has, show a retry action and resume") does not say what a cancel returns, and the card reads `state(slug)`, which says `retry`. `stateLabel` also has `no-space` ("Not enough space", LIB-R6.6). Not changed in `docs/interfaces.md` in this lane. Open: the owner adds `"retry"` to the 7.2 union and "Not enough space" to the card states, or rules that a core failure maps to one of the three listed results.

### 24 Nov 2026, auta-dodo fright patch and editorial notes (engineer, agent-checked; open, needs owner rulings)
- **Seven Stones is on beat 8 in the compiled tale; the spec text says beat 4. Owner to rule.** Applied the fright-director patch (24 Nov 2026): `beats[7].interactive = "seven-stones"` (n=8, "until the seven were finished"). Beat 4 is where Auta puts the seven stones in the fire; beats 6 to 8 are the throwing. I read beats 4-8 and 13-16 first: the order fits the patch (dread peaks 0.95 on beat 8, quiet close from beat 12, last beat 0). Events total 17 of 18, two peaks (beats 5 and 8) of 3, `verify-tales` 0 faults, `dread-budget-verify` 15/15. If the owner wants the interactive on beat 4, the patch events and `dread` move with it.
- **Hausa Skip label is an agent draft.** `fright.interactiveSkipLabel.ha` = "Tsallake zuwa labari" was written by an agent, not a Hausa speaker. The tale schema has no per-string draft flag, so it is covered by the tale's `needsNativeReview: true` ("Modern Boko draft") and listed here; the Hausa reviewer must check it with the other UI strings. Not reviewed.
- **HA page citation ruling (still open).** The compiled `source.pages` is "EN pp. 408-410 · HA pp. 151-152"; `docs/interfaces.md` 1.1 and D20 say "HA p. 151". Beats 13-16 cite HA p. 152, so the range is the accurate one; the owner rules whether the catalogue text changes to match. Not edited here.
- `source.editorialNotes` now holds the two 1913 editor notes (Tremearne), copied verbatim from `corpus/clean/auta-dodo.json`: endnote markers (1) and (2), and the printed variant on EN pp. 410-413. They are notes, not the telling. `colonial1913`, `ha` and `en` are byte-identical to before (checked).

- **corpus/launch.json written; `compile-tales --tale auta-dodo --check` still exits 1 (24 Nov 2026, agent-checked).** No script generates `corpus/launch.json`: `build-catalogue.js` and `compile-tales.mjs` only read and validate it (CORP 3.3 built the checker, not a writer), and `levelReplacesAge` takes `frightLevel` and `title.ha` from it, so those values cannot be derived from `candidates.json`. I wrote it by hand with only sourced values: `reviewOrder`, `stretchOrder` and `free` equal `scripts/lib/catalogue.mjs` (D22, same sets as `candidates.json`); the `auta-dodo` entry takes `frightLevel`, `title.ha`, `fright.events` and `fright.budget` from the existing `public/data/tales/auta-dodo.json` (read only, not touched). The other nine tales have no entry: their `frightLevel` and `title.ha` are not on disk except as placeholders in `src/lib/shelf-data.ts`, so `compile-tales --index` still fails for the three stretch tales (`title.ha` missing) until the owner or tale-compiler lane supplies them. With the file present, `--check` fails in the compiler: `auta-dodo: paragraph 2: English has 7 sentence(s) for 8 Hausa sentence(s); cannot align sentence for sentence (split the paragraph in the clean transcript)`. The script is right to refuse (CORP rule: more than three sentences needs equal sentence counts); the on-disk tale was assembled by hand, so it cannot match a fresh compile. Fix belongs to `corpus/clean/auta-dodo.json` (split or re-sentence paragraphs 2, 3, 6, 7, owner-only path) or to a decision to let the compiler accept a hand-assembled tale. Not overwritten.
  - **Owner options for the auta-dodo alignment fault (24 Nov 2026):** (a) the owner marks the sentence pairing for paragraph 2 (and 3, 6, 7 if they fail the same way) in `corpus/clean/auta-dodo.json`; or (b) a compiler alignment override map for paragraphs whose English and Hausa sentence counts differ (a code change in `src/lib/compile-tale.js`, needs an owner ruling). Until one is chosen, `compile-tales --tale auta-dodo --check` exits 1 and `public/data/tales/auta-dodo.json` stays as assembled by hand.

## 24 Nov 2026, judges-tour-and-pricing 2.1, 2.2, 2.4 and the S-1 to S-4 fix round (engineer, agent-checked; open items need an owner or lane ruling)
- **(S-4) `applyStep` and the missing-folder rule differ from `design.md`.** The code is `applyStep(step, ctl)` with `ctl.goTo(tale, beat)`; the design says `applyStep(handle, step)` and `StageHandle.goTo(beatIndex)` has no tale argument. The design says a missing source "prints not run"; `scripts/judge-facts.mjs` exits 1 and writes nothing when a counted folder is missing (the page then shows "facts unavailable", which `design.md` Error handling also says). Both are kept; the design text should follow the code, or the reader adapter drops the tale argument.
- **(S-3) Seven Stones is on beat 8 of the compiled `auta-dodo`; JUDGE-R1.1, screens S12 and S13 say Beat 4.** Same open question as the fright patch entry above. The tour's last step now lands on index 7 ("Beat 8"), because `TourStepsTest` reads the tale and a step that does not reach `interactive: "seven-stones"` shows no stones. If the owner rules Beat 4, move the interactive and the dread values in the tale and change `beat: 7` in `src/lib/tour.ts` back; the test follows the data.
- **(S-2) `judge-facts.json` is not generated by the build.** `package.json` `build` has no judge-facts step and this lane does not edit it. The test now compares the committed file with the files on disk, so a stale count fails; run `node scripts/judge-facts.mjs` after adding a skill, hook, agent, steering file, spec or workflow. The script also writes `src/lib/judges/judge-facts.json` because Vite refuses JavaScript imports from `public/` (warning seen in `vite dev`). Owner: add the script to `build`, or accept the manual step.
- **The reader does not read `?tour=<id>&beat=<n>` yet.** `/judges` links each step to `/tales/auta-dodo/read?tour=...&beat=...`; the reader route belongs to another lane and ignores the parameters, so today a step opens the reader at its saved place. `applyStep` is tested with a recorder but no reader calls it. Needs a reader task (`tour` search param, then `applyAll`-style control wiring through `setFright`, not a settings patch; review N-3). The crawler also prerenders these four query URLs and `/sources#privacy`; they write the one `read/index.html`.
- **Scan links are item-level.** `/sources` links each Tremearne tale to `archive.org/details/cu31924026472278` and each Rattray tale to its volume's `details` page and `stream` page. JUDGE-R2.3 asks for the Ajami and Romanised leaves; leaf-level URLs are not in `corpus/candidates.json`, and none were invented. The provenance-checker lane should supply page URLs. Page numbers are shown as "recorded when the transcript is proofread" for every tale, because the compiled `auta-dodo` citation (HA p. 151 or pp. 151-152) is an open ruling.
- **"Report" form.** The task text says "waitlist and report forms". `requirements.md` JUDGE-R3 and `screens.md` S15 describe two waitlist forms (Night Edition, Course Licence), both through `submitWaitlist`. Built as the spec says. The mistake report sheet (S11) belongs to PACK 4.3.
- **`submitWaitlist` on the client is untested against a live server.** `src/lib/pricing/waitlist-form.ts` maps a 200/400/429/500 body or a thrown error with a status (429, 5xx) or a `TypeError` (offline). Whether TanStack Start returns the body or throws on a non-200 set by `setResponseStatus` was not run; no deploy exists. Tests use a fake `send`.
- **`reader-phone.css` hides `#btn-judge-tour` at phone widths.** `/judges` re-shows it with `.pub #btn-judge-tour` (found by the 360x800 e2e). The id is shared by the reader header and this page.
- **Review nits.** N-2 closed (`docs/interfaces.md` script table row now `0 / 1 / 2`). N-4 closed (facts imported into the page). N-7 closed (pattern covers "ten folk-tales", "ten stories"). N-1 (rename `beat` to `beatIndex`) not done.

### 24 Nov 2026, library-offline-pwa 5.1 review round 1 (B-1, SF-1 to SF-4; agent-checked)
- B-1: two settings stores existed. The shelf sheet writes `tatsuniya.settings.v2` (docs/interfaces.md section 8); the engine also keeps its own `localStorage` keys (first-run flag, last choice, sound prefs in `engine.js`, `first-run.js`, `sound-first.js`). The reader route now reads the section 8 record through `storage.ts` and passes it to `mountStage` as `settings` (`src/lib/reader-settings.ts`); the engine's private keys remain for the in-reader controls, so a choice made inside the reader is not written back to `tatsuniya.settings.v2`. Owner to decide whether the engine should write back (`tests/e2e/settings-reach-reader.spec.ts` covers shelf to reader only).
- SF-1 to SF-4 fixed red first: `tests/unit/SettingsSheetTest.ts`, `ReaderSettingsTest.ts`, `LibraryComponentsTest.ts` (jsdom render tests). The landing sheet takes the tale's level; the shelf sheet has none.
- SF-5 and SF-6 are owner records (reviewer agent, workflow, `no-ai-plot-text` patch). Not touched here.

### 24 Nov 2026, judges-tour-and-pricing review round 3 (B-2, SF-1 to SF-5; engineer, agent-checked)
- **SF-5 closed in docs:** `?tour=<stepId>&beat=<n>` is now listed in `docs/interfaces.md` 6.1 (`iface:reader-query`). The reader still ignores both parameters; a reader-lane task is needed (open, owner to assign).
- **SF-3 supersedes the earlier "pages are recorded when the transcript is proofread" line above:** `/sources` now shows a compiled tale's own `source.pages` (labelled "agent-checked" while `review.by` names no human) and its two `source.scans` links, through `src/lib/sources/tale-sources.json`, written by `node scripts/sources-facts.mjs` and checked by `tests/unit/SourcesFactsTest.ts` (stale file fails). Like `judge-facts`, the script is not in `package.json` `build` (owner decision, same as S-2). The HA p. 151 versus pp. 151-152 citation ruling is still open; the page shows what the compiled tale says.
- **SF-1, the mistake report form in the reader is outside this lane:** `src/stage/stage.html:411` `<form id="report-form">` has no `method`, so a native submit (before the engine attaches) would be GET with the note in the URL. It sends no email (fields: tale, beat, page, type, note). The stage is the reader lane's (PACK 4.3); not touched here.
- **N-8 still open:** the Rattray credit line says "Malam Shaihu (author)" (steering wording) while the task text says "teller"; `/sources` prints the steering line verbatim and its prose says "Malam Shaihu told the tales". Owner to confirm which wins.

## 24 Nov 2026, auta-dodo alignment map built (D36; engineer, agent-checked)
- **Alignment fault closed by option (b).** `corpus/align/auta-dodo.json` pairs paragraphs 2, 3, 6 and 7 (all four had unequal counts, not only 2). With it `compile-tales --tale auta-dodo` compiles, and `colonial1913` and `en` of all 16 beats are byte-identical to the on-disk tale (`scripts/tests/compile-tales.test.mjs`, last test).
- **`--check` still exits 1 (open, not overwritten).** The fresh compile differs from `public/data/tales/auta-dodo.json` elsewhere, so the tale was not rewritten: (1) `ha` of beats 3, 5, 10 and 11: the change list header says the stray space after an opening quote (print `“ Wane`) is removed, but `applyBoko` only splits on spaces and keeps it, so the compiled `ha` has an extra token and no word parity; the on-disk `ha` has it removed. The compiler needs a rule for this (punctuation only) or the transcript needs it fixed (corpus/clean is owner-only). (2) `sourcePage` of beats 3, 4, 10 and 12: the compiler gives every beat of a paragraph the paragraph's page range (for example `EN pp. 408-409`); the hand-split tale narrows them (`EN p. 409`). (3) The hand-built `scenes`, `fright` (events, dread), `beats[].notes`, `monster`, `interactive`, `sourceSpread`, `words` and `review.haSha256` (follows from `ha`). A recompile would wipe all of these, so a compile must not be written over the tale until the compiler can carry them or they move into inputs.
- Ledger `auta-dodo-sentence-alignment` not touched by this step (the ledger is written only through `scripts/ledger.mjs`; the conductor records it).

### 24 Nov 2026, auta-dodo `--check` closed (conductor ruling within option b; for owner confirmation, not an owner decision)
- (1) `ha` drops the print's space after an opening quote in the compiler (`STRAY_OPEN_QUOTE`, tested). `corpus/clean/auta-dodo.boko.md` is not edited (outside the write paths); its header line already says this is applied, so it now matches the compiler.
- (2) Page breaks: `corpus/align/auta-dodo.json` carries `enPageBreak` for paragraphs 2 and 6. Paragraph 2: the scan `public/scans/auta-dodo/tremearne-p409.webp` opens with `town?" Auta said "I am."`, so the page turns inside EN sentence 1. Paragraph 6: the clean file's record `life- 4IO HAUSA SUPERSTITIONS less` puts the turn inside sentence 1, and the same scan ends `he saw that he was life-`. The compiled `sourcePage` of beats 3, 4, 10 and 12 now equals the hand tale's (checked by `--check`). Paragraphs 3 and 7 sit on single pages. Only the one scan page was read by the engineer, an agent, not a human.
- (3) `--check` compares compiler-owned fields only; enrichment is kept on write. Result: `compile-tales --tale auta-dodo --check` exits 0 and a write into a copy of the tree reproduces the tale's content (same values, different key order and line wrapping; the real file was not rewritten). `colonial1913` and `en` are unchanged.
- Open: key order and compact array formatting of the hand-built `public/data/tales/auta-dodo.json` differ from the compiler's output; the first real write will reformat it with the same content.

### 24 Nov 2026, s5-candidate-citations: the citation format is not in corpus/candidates.json (engineer, agent-checked)
- **Gap.** The approval says to add six page citations to `corpus/candidates.json` "in the auta-dodo row format". The `auta-dodo` row in `corpus/candidates.json` has no page field (keys: id, title, cast, source, archive, english_words, hausa_extracted, flags, kind, night, age, lesson, minutes, hausa_words, launch), and no `note` field exists in the file. The "EN pp. 408-410 · HA p. 151" citation lives in `scripts/provenance-citations.json` (`english.pages`, `hausa.pages`, `mainTellingEndsWith`), which is what `scripts/check-provenance.mjs` reads (line 131). A new field in `candidates.json` would not be read by the checker, so the `--tale <id>` runs could not show the new pages. The compiled tale's `source.pages` ("EN pp. 408-410 · HA pp. 151-152") is a third place.
- **Not done.** No file was changed. `scripts/` is outside the approved paths for this step.
- **Owner to choose:** (a) add the six entries to `scripts/provenance-citations.json` (the place the checker reads; the unconfirmed end pages go in a `note` string there); or (b) add a new `pages` field to `candidates.json` rows and teach the checker to read it.
- **Pages to record, as approved:** gizo-greedy-birds EN pp. 265-266 · HA pp. 88-89; lion-leopard pp. 10-12; dodo-magic-door EN pp. 209-212 · HA p. 63 (end unconfirmed); water-of-ladi pp. 14-18 (end unconfirmed, LOW 0.43); cheated-death EN pp. 441-446 · HA p. 164 (end unconfirmed); baby-witch-town pp. 162-166 (end unconfirmed).

- **Update, 24 Nov 2026 (s5-candidate-citations, done in the right file):** per the conductor's reading, the six entries were added to `scripts/provenance-citations.json` in the auta-dodo shape (no `candidates.json` field was added). Pages are exactly as approved; the Hausa archive for the Tremearne tales is `cu31924026919518` (as auta-dodo). Rattray tales cite English only (no separate Hausa scan id in their headers). Results of `node scripts/check-provenance.mjs --tale <id>`: gizo-greedy-birds PASS 9 / FAIL 0; lion-leopard PASS 6 / FAIL 0; dodo-magic-door PASS 10 / FAIL 0; water-of-ladi PASS 7 / FAIL 1; cheated-death PASS 11 / FAIL 1; baby-witch-town PASS 7 / FAIL 1. **The three FAILs are the unconfirmed end pages, left as approved, not edited:** water-of-ladi's last sentence is on p. 24 (cited 14-18); cheated-death's last-sentence best match is 0.44 near "THE CANNIBAL KING 447" (the telling probably runs to p. 447, cited 441-446); baby-witch-town's last-sentence best match is 0.38 near p. 186 "STORIES ABOUT PEOPLE. No. 9" (cited 162-166, likely a repeated Rattray formula or a longer tale). dodo-magic-door's HA end (cited p. 63) passes the checker but the Hausa end page is not checked by it, so remains unconfirmed. The transcript-proofreader must confirm the four end pages against the scans before these citations are called confirmed.

### 24 Nov 2026, class-packet-and-exam-mode 1.1 to 1.3: file name and column gaps (engineer, review F3, F14)
- **F3.** `design.md` names the packet module `workbench.ts`; the code is `src/lib/packet.ts` (tests import it by that name). Kept as `packet.ts`; no re-export added. Owner to confirm or rename the design.
- **F14.** The spec fixes four table columns (beat, printed Hausa, Modern Boko, English), so the packet table has no per-beat source page. `PacketRow.sourcePage` is carried in data but not printed. Owner to decide whether to add a column.
- Not changed here: F7 (reviewer agent resource) and F8 (hook-patches entry) are owner items outside this lane. F12 (NFC headwords) and F13 (more markdown escapes) not done; recorded as open nits.

### 24 Nov 2026, auta-dodo reader on the compiled tale (engineer, visual review auta-dodo-reader V-1 to V-10)
- **Hikima conflict (open, owner or tale-compiler).** The compiled `public/data/tales/auta-dodo.json` has no beat with `isHikima: true`, and its `hikima.ha` and `hikima.en` are byte-identical to beat 16 (`provenance`: "the closing beat of the telling, copied, not written"). The stage's `#hikima-card` is labelled "Hikima · Moral (Tatsuniya's note, not the 1913 text)" and shows only on an `isHikima` beat (`src/stage/player.js:99`). So on the compiled tale the card never shows, and setting `isHikima` on beat 16 would label 1913 text as our own note and print it twice. screens.md S3 ("end of tale (hikima shown on the last beat)") and `docs/interfaces.md` 1.1 (`hikima: { ha, en, provenance }`) do not say which it is. Not changed. Owner to decide: (a) `hikima` is our labelled moral (a new, owner-written line, never folk-tale text), or (b) `hikima` is the closing formula and the card label changes. Until then the hikima-card e2e checks run on the mock demo fixture.
- **Hotspots.** The compiled tale has `hotspots: []` on every beat; the demo had pins. The pin e2e checks run on the demo fixture until the plate-brief lane adds hotspots to the compiled tale.
- **V-9 settings rows.** The reader sheet has Text density and Nightmare rows; the landing/shelf sheet (`src/lib/ui/SettingsSheet.tsx`) has neither. Density is stored by the engine in `localStorage` key `tatsuniya_density`, not in the `settings` store of `docs/interfaces.md` section 8 (`storage.ts` has `density: z.string().optional()` but nothing writes it). Not changed: adding the row needs one place for density. Owner to choose the store.

### 24 Nov 2026, auta-dodo reader visual review round 2 (engineer, workflow wf_8f81a402aacb30c3)
- **S-1 shelf order.** `docs/ui/screens.md` S1 says "seven launch tale cards grouped by tier, in build order". `groupByTier` (`src/lib/library.ts`) groups by `night` (Dusk, Evening, Late Night), so `auta-dodo` (Late Night) is the third group, below the fold on phones. The code follows the spec; the reviewer reads "build order" as a flat list with `auta-dodo` first. Not changed. Owner to decide: flat build order, or tiers ordered Late Night first.
- **R-6 hikima, ADR2-2 stones at Gentle.** Owner decisions, not changed (the hikima conflict is in the entry above).
- **R-4 scan boxes.** The compiled tale carries one placeholder box `{10,10,80,20}` on every beat (no measured box exists). The Source sheet now draws a mark only when `sourceSpread.boxMeasured === true`; nothing sets that flag yet. Real per-beat boxes need the tale-compiler and a human check against the scan.

### 24 Nov 2026, auta-dodo reader visual review round 3 (engineer, workflow wf_8f81a402aacb30c3)
- **S-2, Free on a Coming launch card.** The reviewer reads screens.md as giving a Coming card no Free marker. `tests/e2e/shelf.spec.ts:42-43` (LIB-R1) pins 3 Free markers on the shelf, including `gizo-greedy-birds`, which is Coming today, and LIB-R1.7 forbids Free only on stretch cards. I tried hiding Free on unready cards; the pinned test failed, so I reverted it. Owner to decide which is right; the answer also covers what an unbuilt launch tale shows (plan §3C).
- **S-1, shelf order.** Still open (see the round 2 entry). `tests/e2e/shelf.spec.ts:8` pins the tier order (Dusk, Evening, Late Night). A reorder I tried broke it, so I reverted it.
- **Citation, HA p. 151 vs pp. 151-152.** AGENTS.md fixes "EN pp. 408-410 · HA p. 151". The compiled beats 13 to 16 cite HA p. 152, and the landing page cites "HA pp. 151-152". Not changed. Owner to decide.
- **Stale scene alt text.** Every compiled `auta-dodo` scene still has `alt: "Plate not yet made."`, but `public/art/auta-dodo/*.avif` exist. The alt text is the tale-compiler's or plate-renderer's job. Not changed.
- **R-6, hikima.** "Back to shelf" now shows on the last beat. The hikima card still does not show (see the conflict entry above, owner decision).
