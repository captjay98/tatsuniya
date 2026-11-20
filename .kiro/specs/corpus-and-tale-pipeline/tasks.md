# Implementation Plan: Corpus and tale pipeline

Implements `requirements.md` (CORP-R1 to CORP-R13) per `design.md` (properties CORP-P1 to CORP-P23). Conventions: red first; a task is ticked only after its test is green and the gate passes. Maps `docs/build-plan.md` Groups 3, 4 and 8. Group 1.1 to 1.2 of the build plan (lead tale in the mock) is not ticked: tasks 1.1 to 1.7 re-prove it.

**Order across the whole build (owner decisions D2, D5, D14).** 1) The owner applies `docs/hook-patches.md` (FRIGHT 0.1, or records that it is deferred). 2) The local scaffold: DEPLOY 1.1 to 1.3 (`package.json`, TanStack Start per `docs/framework-pins.md`; no remote repository yet). 3) Everything else. In this spec: sections 1 to 7 first (shared module, gate, cleanup, audio plumbing, scene and pack rules, animation assets, voices), then section 8 (art test), then section 9, one tale per task, strictly in the D2 order; a tale task that has a fright-config item does not start before FRIGHT 0.1.

## 1. Shared tale module and the existing mock tale

- [ ] 1.1 Test then implement `tokenise`, `haHash` and `joinGolden` in `src/lib/tale-core.js`; `haHash` trims each beat and joins with `\n`.
  - _Requirements: CORP-R3.2, CORP-R2.6_
  - _Properties: CORP-P6, CORP-P3_
  - _Test: `tests/property/HaHashPropertyTest.ts`, `tests/property/GoldenJoinPropertyTest.ts`_
- [ ] 1.2 Add the schema v2 validator (Zod) for the keys and enums of `docs/interfaces.md` section 1.1; it accepts `mocks/theater/data/tales/86-auta-da-dodo.json` and rejects each one-key mutation.
  - _Requirements: CORP-R3.1, CORP-R3.6_
  - _Properties: CORP-P9_
  - _Test: `tests/unit/TaleSchemaTest.ts`, `tests/property/ReviewStatusGatePropertyTest.ts`_
- [ ] 1.3 Add the numbering and index-base checks (beats from 1, `dread` zero-based, `silenceBefore` and `shock.beat` one-based).
  - _Requirements: CORP-R3.3_
  - _Properties: CORP-P7_
  - _Test: `tests/property/BeatNumberingPropertyTest.ts`_
- [ ] 1.4 Add the word-parity and timing check (`words` one per token, non-decreasing times).
  - _Requirements: CORP-R3.4_
  - _Properties: CORP-P6_
  - _Test: `tests/property/WordParityPropertyTest.ts`_
- [ ] 1.5 Add the NFC and hooked-letter check.
  - _Requirements: CORP-R3.5_
  - _Properties: CORP-P8_
  - _Test: `tests/property/NfcPropertyTest.ts`_
- [ ] 1.6 Add the two-text rule check and the Ajami flag rule per collection.
  - _Requirements: CORP-R3.7, CORP-R3.8_
  - _Properties: CORP-P10_
  - _Test: `tests/unit/TwoTextRuleTest.ts`_
- [ ] 1.7 Change `scripts/check-tale-sync.mjs` to the CORP-R3.2 hash rule and to cover every tale file; test that one changed byte fails.
  - _Requirements: CORP-R7.8, CORP-R3.2_
  - _Properties: CORP-P14_
  - _Test: `scripts/tests/check-tale-sync.test.mjs`_

## 2. Verify-tales gate

- [ ] 2.1 Test then implement `scripts/verify-tales.mjs` checks 1 to 5 (schema, parity, hash, fright budget, audio, NFC and glyphs) with the exit codes of CORP-R7.7.
  - _Requirements: CORP-R7.1, CORP-R7.2, CORP-R7.3, CORP-R7.4, CORP-R7.5, CORP-R7.7_
  - _Properties: CORP-P13_
  - _Test: `scripts/tests/verify-tales.test.mjs` (one mutation per check)_
- [ ] 2.2 Add `--viewport`: the Playwright hotspot bounds check at 360x800 and 1440x900, and the skip message when it is not requested.
  - _Requirements: CORP-R7.6_
  - _Test: `tests/e2e/hotspot-bounds.spec.ts`_
- [ ] 2.3 Add the fonts check: the self-hosted woff2 files contain `ɓ ɗ ƙ ƴ` and the capitals.
  - _Requirements: CORP-R7.5_
  - _Test: `scripts/tests/font-glyphs.test.mjs`_

## 3. Cleanup and compile

- [ ] 3.1 Test then implement the five cleanup rules (apparatus, OCR noise, headers and hyphens and footnotes, age to level and notes, coverage) as pure functions with the preserved-spelling list.
  - _Requirements: CORP-R2.1, CORP-R2.2, CORP-R2.3, CORP-R2.4, CORP-R2.5_
  - _Properties: CORP-P4, CORP-P5_
  - _Test: `tests/property/CleanupPropertyTest.ts`, `tests/property/LevelReplacesAgePropertyTest.ts`_
- [ ] 3.2 Test then implement `scripts/compile-tales.mjs` for one tale: golden join, beats of 1 to 3 sentences, hash, fright block, change list.
  - _Requirements: CORP-R2.6, CORP-R2.7, CORP-R3.2, CORP-R3.7_
  - _Properties: CORP-P2, CORP-P3, CORP-P10_
  - _Test: `scripts/tests/compile-tales.test.mjs`, `tests/property/CompileDeterminismPropertyTest.ts`_
- [ ] 3.3 Test then implement the catalogue builder and the locked-set checks.
  - _Requirements: CORP-R1.1, CORP-R1.2, CORP-R1.3, CORP-R1.4, CORP-R1.5, CORP-R1.6_
  - _Properties: CORP-P1, CORP-P2_
  - _Test: `tests/property/CatalogueEqualsLockedSetPropertyTest.ts`_
- [ ] 3.4 Run the catalogue build and `verify-tales` green over every finished tale; the last run, after task 9.7, covers all seven launch tales (each tale is compiled in its own section-9 task, one at a time).
  - _Requirements: CORP-R1.1, CORP-R1.7, CORP-R2.5, CORP-R7.1_
  - _Test: result file `docs/corpus-run.md` (command output of `compile-tales` and `verify-tales`) and `scripts/tests/verify-tales.test.mjs`_

## 4. Status, audio and narration

- [ ] 4.1 Test then implement the review-status gate in `provenanceLabel` and the "Modern Boko draft" kicker.
  - _Requirements: CORP-R4.1_
  - _Properties: CORP-P9_
  - _Test: `tests/unit/provenanceLabel.test.ts`_
- [ ] 4.2 Test then implement `audioBadge(tale)` and the silent text-cadence preview data.
  - _Requirements: CORP-R4.2, CORP-R4.3, CORP-R5.6_
  - _Properties: CORP-P11_
  - _Test: `tests/property/AudioBadgePropertyTest.ts`_
- [ ] 4.3 Test then implement the audio asset check (size, name pattern, duration, `beat.audio` shape).
  - _Requirements: CORP-R5.2, CORP-R5.3, CORP-R5.4, CORP-R5.5_
  - _Properties: CORP-P12_
  - _Test: `tests/property/AudioAssetsPropertyTest.ts`_
- [ ] 4.4 Test then implement the `SpeechAdapter` with the Spitch implementation and a fake; the key comes only from `SPITCH_API_KEY` and never appears in an error.
  - _Requirements: CORP-R5.1_
  - _Test: `tests/unit/SpeechAdapterTest.ts`_
- [ ] 4.5 Run the Spitch listening and alignment test on `auta-dodo` clips A to D and record the outcome.
  - _Requirements: CORP-R4.5_
  - _Test: result file `docs/narration/spitch-listening-test.md` (dated, with the blind-panel scores of `spikes/spitch/results.json`)_
- [ ] 4.6 Generate synthetic narration for each tale, in its section-9 task, with the voice pair and the map of CORP-R11 recorded by the listening test; a tale whose audio does not exist yet stays "Text preview".
  - _Requirements: CORP-R4.5, CORP-R5.5_
  - _Test: result file `docs/narration/spitch-run.md` and `scripts/tests/verify-tales.test.mjs`_
- [ ] 4.7 Write the narration agreement template and the handoff check that refuses a recording without `docs/narration/<slug>.md`.
  - _Requirements: CORP-R6.1, CORP-R6.3_
  - _Test: `scripts/tests/narration-rights.test.mjs`_
- [ ] 4.8 Integrate the human narration of `auta-dodo` with alignment within 150 ms and the narrator block.
  - _Requirements: CORP-R4.4, CORP-R6.2, CORP-R6.4_
  - _Test: result file `docs/narration/auta-dodo.md` (aligner version and measured offsets) and `scripts/tests/verify-tales.test.mjs`_
- [ ] 4.9 After the owner has chosen the two voices (listening test) and `SPITCH_API_KEY` is set in the owner's shell, run `scripts/narrate.mjs` live for one tale and keep the manifest (label `synthetic`), duration and the dated listening score.
  - _Requirements: CORP-R5.1, CORP-R5.5_
  - _Test: result file `docs/narration/spitch-run.md` and `scripts/tests/narrate.test.mjs`_
- [ ] 4.11 Remove the licence-file read from `scripts/narrate.mjs` so real-provider output is written to `public/audio/<slug>/` (the owner's decision D10 removed the gate; TATSU-SI-54), and update `scripts/tests/narrate.test.mjs` to match (the tests that write `docs/licences/spitch-permission.md` and loop over non-confirmed statuses are replaced by one test that a real-provider run writes to the shipped folder). Red first.
  - _Requirements: CORP-R5.1, CORP-R5.5_
  - _Test: `scripts/tests/narrate.test.mjs`_
- [ ] 4.12 Add the narration cost cap and key probe to `scripts/narrate.mjs` (D24): `--max-usd` (default 2.50 dollars per tale per run, live provider only, nothing sent above it), `--probe` (one GET `/v1/voices`, status only) and exit 3 with BLOCKED on a 402. Red first: the five new tests in `scripts/tests/narrate.test.mjs` failed before the flags existed.
  - _Requirements: CORP-R5.1, CORP-R5.5_
  - _Test: `scripts/tests/narrate.test.mjs` (cap, default cap, fake not capped, 402 blocked without the key, probe)_
- [ ] 4.10 Run `scripts/check-provenance.mjs --all`, fill `sourcePage` for the UNCITED and LOW rows in `scripts/provenance-citations.json`, and record each FAIL as a `docs/spec-issues.md` entry.
  - _Requirements: CORP-R3.1_
  - _Test: result file `docs/evidence/provenance/all.txt` and `scripts/tests/provenance.test.mjs`_

## 5. Scene rule and pack budget (D3)

- [ ] 5.1 Test then implement the scene rule in `scripts/lib/scene-rules.mjs`: no cap, `reason` on a scene change, missing and unused scenes, scene per paragraph, `artSize` 1376x768, and the 5 to 9 guideline as a warning only.
  - _Requirements: CORP-R8.1, CORP-R8.2, CORP-R8.3, CORP-R8.4, CORP-R8.5_
  - _Properties: CORP-P15_
  - _Test: `tests/property/SceneRulePropertyTest.ts`, `scripts/tests/scene-rules.test.mjs` (one mutation per rule; a 12-scene monster tale passes with a warning-free run)_
- [ ] 5.2 Test then implement `config/pack.json` and `scripts/lib/pack-config.mjs`: the seven keys with their defaults, refusal of a missing, non-integer or inconsistent key, and no limit constant anywhere in the compiler, verifier or budget script.
  - _Requirements: CORP-R9.1, CORP-R9.3_
  - _Properties: CORP-P16_
  - _Test: `scripts/tests/pack-config.test.mjs`, `scripts/tests/no-hardcoded-limits.test.mjs` (greps the scripts for the literals 8000000, 250000, 1000000)_
- [ ] 5.3 Enforce the configured pack numbers in `compile-tales` and `verify-tales`: pack sum, plate target, clip size, clip count and clip total, each failure printing the file, its size and the limit; changing the config changes the verdict with no code change.
  - _Requirements: CORP-R9.2, CORP-R7.9_
  - _Properties: CORP-P16_
  - _Test: `scripts/tests/pack-budget.test.mjs`, `tests/property/PackBudgetPropertyTest.ts`_
- [ ] 5.4 Make `scripts/bundle-budget.mjs` read `config/pack.json` for the pack, scan and audio limits and count lazy shader, atlas and clip modules as their own entries beside the 200 KB reader bundle.
  - _Requirements: CORP-R9.1, CORP-R9.5_
  - _Properties: CORP-P16_
  - _Test: `scripts/tests/bundle-budget.test.mjs`_
- [ ] 5.5 After the first tale's pack is measured, record the measured size and the owner's decision on the defaults (8 MB, 250 KB, the clip numbers) in `docs/decisions.md`.
  - _Requirements: CORP-R9.4_
  - _Test: result file `docs/tales/auta-dodo.md` (measured pack bytes) and `docs/decisions.md` (dated owner entry)_

## 6. Animation assets in the schema (D4)

- [ ] 6.1 Extend the schema validator with the scene keys `reason`, `brief`, `aiAssisted`, `layers`, `atlas`, `effects`, `clips` and the beat key `speaker`, pinned in `docs/interfaces.md` section 1.1; the mock tale validates in `--mock` mode (it carries the legacy `shock` and no `reason`, `brief`, `events` or `budget`), the strict mode rejects the legacy `shock`, and each one-key mutation is rejected.
  - _Requirements: CORP-R10.1, CORP-R10.8, CORP-R3.1_
  - _Properties: CORP-P17, CORP-P19_
  - _Test: `tests/unit/TaleSchemaTest.ts`, `tests/property/SpeakerDisplayPropertyTest.ts`_
- [ ] 6.2 Test then implement the animation asset checks: atlas frames 8 to 24 with `stillFrame`, clip poster, `maskedByLamp`, no audio track, `clipMaxSeconds`, effect refs, missing files and the one-interactive-moment rule with `skipLabel`.
  - _Requirements: CORP-R10.2, CORP-R10.3, CORP-R10.4_
  - _Properties: CORP-P17_
  - _Test: `scripts/tests/animation-assets.test.mjs`, `tests/property/AnimationAssetsPropertyTest.ts`_
- [ ] 6.3 Add the baby-witch and flash-rate checks: no atlas or clip on the scenes named in FRIGHT-R6.1, and an asset flagged `flashes` needs a recorded rate under three per second.
  - _Requirements: CORP-R10.5_
  - _Properties: CORP-P18_
  - _Test: `scripts/tests/baby-witch-assets.test.mjs`_
- [ ] 6.4 Require `fright.events` and `fright.budget` on every tale, reject the legacy `fright.shock`, and list clips, atlas and effect modules in `packs.json` with kinds `clip`, `sprite` and `shader`.
  - _Requirements: CORP-R10.6, CORP-R10.7, CORP-R3.3_
  - _Properties: CORP-P19_
  - _Test: `scripts/tests/verify-tales.test.mjs` (legacy shock and missing budget mutations), `scripts/tests/packs-json.test.mjs`_

## 7. Narration voices (D10)

- [ ] 7.1 Test then implement `config/voices.json` and `scripts/lib/voice-map.mjs` (D17): narrator-male `aliyu` and narrator-female `amina` (provisional, swappable by editing the two ids), the default alternation by build order (odd-numbered tales male, even-numbered female), closed pair, resolution order speaker then tale then default, catalogue coverage, and the voice passed to `scripts/narrate.mjs --voice` and written to `beat.audio.voice`. Red first: the test fails before the file and the module exist.
  - _Requirements: CORP-R11.1, CORP-R11.3, CORP-R11.4, CORP-R11.6_
  - _Properties: CORP-P20_
  - _Test: `scripts/tests/voice-map.test.mjs`, `tests/property/VoiceMapPropertyTest.ts`_
- [ ] 7.2 Test then implement the re-encode step (D17): every Spitch output is re-encoded to ogg_opus, mono, 24 kHz, about 28 kbps (`ffmpeg -ac 1 -ar 24000 -c:a libopus -b:a 28k`, settings read from `config/voices.json` `encode`) before it reaches `public/audio/<slug>/`, and a shipped file above `audioBeatMaxBytes` or above 32 kbps (measured with `ffprobe`) fails. Red first: a fixture at the API's raw rate fails the check before the step exists.
  - _Requirements: CORP-R11.5_
  - _Properties: CORP-P20_
  - _Test: `scripts/tests/audio-reencode.test.mjs`_
- [ ] 7.3 The owner listens to `docs/narration/voice-samples/{aliyu,hasan,amina,hana,zainab}.opus` and runs the listening test per `docs/narration/listening-test.md`, then records the scores, the confirmed (or swapped) male and female pair and the date in `docs/narration/spitch-listening-test.md`; if the pair changes, only the two ids in `config/voices.json` change.
  - _Requirements: CORP-R11.1, CORP-R11.2, CORP-R11.6_
  - _Test: result file `docs/narration/spitch-listening-test.md` (scores by Jamal Ibrahim Umar, chosen pair, dated) and `scripts/tests/voice-map.test.mjs`_
- [ ] 7.4 Check that no licence-gate or warning-only wording about the Spitch output remains in the narration scripts' docs, skills and steering, and that the key is read only from `SPITCH_API_KEY`.
  - _Requirements: CORP-R11.7_
  - _Test: `scripts/tests/no-licence-gate.test.mjs`_
- [ ] 7.5 Test then implement per-character voices at beat granularity in `scripts/narrate.mjs` (D17): each beat's voice comes from `scripts/lib/voice-map.mjs` (`beat.speaker` then the tale voice then default) instead of one `--voice` for the run, `--voice` stays as an override for the whole run, the cache key keeps the voice, and the manifest lists the voice per beat. Then set `speaker` on the `auta-dodo` beats that are wholly the Old Woman's lines, so they use the female voice. Red first: a test with a two-voice map fails because every beat gets the same voice.
  - _Requirements: CORP-R11.4, CORP-R11.6, CORP-R10.8_
  - _Properties: CORP-P20_
  - _Test: `scripts/tests/narrate.test.mjs` (per-beat voice cases), `scripts/tests/voice-map.test.mjs`_

## 8. Plates and art provenance (D11)

- [ ] 8.1 Test the `agy` CLI (`gemini-4-hydrogen-medium`, `--effort medium`) with one plate and save the command, the date and the result in `docs/evidence/art/`; write that it works only if an image file was produced, otherwise name the fallback tool.
  - _Requirements: CORP-R13.3_
  - _Properties: CORP-P23_
  - _Test: result file `docs/evidence/art/agy-test.md` and `scripts/tests/art-evidence.test.mjs` (an "it works" claim fails without an image file)_
- [ ] 8.2 Test then implement the brief and provenance checks: each scene's `brief` path exists in `art/briefs/<slug>.md`, `aiAssisted` is set, a flagged plate fails and the owner's review result is required.
  - _Requirements: CORP-R13.1, CORP-R13.2, CORP-R13.4_
  - _Properties: CORP-P23_
  - _Test: `scripts/tests/art-briefs.test.mjs`_

- [ ] 8.3 Run the `render-plates` workflow (D24) once on `auta-dodo` and record the manifest and gallery (`review/plates/auta-dodo/`): an EMPTY plate and a transparent creature cutout per scene, within `config/pack.json`, tool, prompt, date and terms recorded, rejected scenes listed as 'owner decision'. The workflow's shape is proved by a test; its first run is a result file.
  - _Requirements: CORP-R13.1, CORP-R13.3, CORP-R13.4_
  - _Test: `scripts/tests/workflows.test.mjs` (render-plates) and result file `review/plates/auta-dodo/manifest.json`_

## 9. The seven launch tales, one at a time, then the stretch tales (D2, D22)

Each task below is one tale and nothing else starts until its checklist is complete. The checklist is nine items, recorded with evidence in `docs/tales/<slug>.md`: (1) transcript proofread (`proofread-transcript`, Hausa reviewed); (2) compile (`compile-tale`, `verify-tales` green); (3) scenes and plates (scene rule, plates in budget, brief per plate, owner's review); (4) creature set (sprites and atlas where the tale has a creature, none for the baby-witch acts); (5) sound design (synthesised bed and cues, held silences, headphone prompt text); (6) narration with the two voices (map entry, generated, re-encoded, timed); (7) fright config (`fright.level`, `events`, `budget`, content notes, within the ceilings); (8) QA matrix (`browser-qa-matrix`, 360, 390 and 1440, offline pack, reduced motion, Gentle); (9) owner review sign-off (Jamal Ibrahim Umar, date, `review` fields set).

- [ ] 9.0 Test then implement `scripts/check-tale-done.mjs <slug>`: exit 0 only when the nine items are recorded, `verify-tales` passes for the tale, its pack is within the configured budget, the sign-off names the reviewer and a date, and the previous tale in the D22 build order is done; otherwise exit 1 naming the first gap.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.3, CORP-R12.5_
  - _Properties: CORP-P21_
  - _Test: `scripts/tests/check-tale-done.test.mjs` (a checklist with one item removed, a missing sign-off, an over-budget pack and a tale out of order each exit 1)_
- [ ] 9.1 Build `auta-dodo` (Tremearne 86, `full-dark`, Seven Stones, the lead tale and the model for the others): the nine-item checklist, including the first measured pack size.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6, CORP-R1.7_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/auta-dodo.md`, proved by `node scripts/check-tale-done.mjs auta-dodo` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.2 Build `gizo-greedy-birds` (free tier, `gentle`): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/gizo-greedy-birds.md`, proved by `node scripts/check-tale-done.mjs gizo-greedy-birds` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.3 Build `lion-leopard` (free tier, `gentle`, `isChant`, Rattray with the Ajami leaf): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/lion-leopard.md`, proved by `node scripts/check-tale-done.mjs lion-leopard` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.4 Build `dodo-magic-door` (`full-dark`, monster tale; launch tale 4): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/dodo-magic-door.md`, proved by `node scripts/check-tale-done.mjs dodo-magic-door` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.5 Build `water-of-ladi` (Rattray Vol. 2 No. 23, `night`, sung refrain; launch tale 5): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/water-of-ladi.md`, proved by `node scripts/check-tale-done.mjs water-of-ladi` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.6 Build `cheated-death` (Tremearne, `full-dark`, monster tale, 1,255 words; launch tale 6, built late because it is heavy): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/cheated-death.md`, proved by `node scripts/check-tale-done.mjs cheated-death` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.7 Build `baby-witch-town` (Rattray Vol. 1 No. 8, `full-dark`, 1,380 words, the last launch tale; the violence told through darkness and sound and never drawn, FRIGHT-R6): the nine-item checklist, with the staging rule checked in the plates and the creature set, then run the catalogue build with all seven launch tales playable and none replaced by a card.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6, CORP-R10.5, CORP-R1.7_
  - _Properties: CORP-P21, CORP-P18, CORP-P22_
  - _Test: result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs`_
- [ ] 9.8 Build `goat-hyena` (STRETCH, Tremearne 23, `night`, call-and-response; only if time remains, never advertised as a launch tale): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/goat-hyena.md`, proved by `node scripts/check-tale-done.mjs goat-hyena` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.9 Build `gizo-hyena-cubs` (STRETCH, Tremearne 18, `night`): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/gizo-hyena-cubs.md`, proved by `node scripts/check-tale-done.mjs gizo-hyena-cubs` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.10 Build `gizo-lion` (STRETCH, Rattray Vol. 2 No. 27, `night`): the nine-item checklist.
  - _Requirements: CORP-R12.1, CORP-R12.2, CORP-R12.4, CORP-R12.6_
  - _Properties: CORP-P21_
  - _Test: result file `docs/tales/gizo-lion.md`, proved by `node scripts/check-tale-done.mjs gizo-lion` and `scripts/tests/check-tale-done.test.mjs`_
- [ ] 9.11 Add the stretch status to the catalogue builder (D22): a failing test first, then `index.json` entries for `launch: "stretch"` tales carry `launch: "stretch"` and no Read pack until their checklist is done, are listed after the seven in the stretch order, and are never counted in the launch set; extend the catalogue test for the launch order and the free tier.
  - _Requirements: CORP-R1.1, CORP-R1.4, CORP-R1.7_
  - _Properties: CORP-P1, CORP-P22_
  - _Test: `scripts/tests/catalogue.test.mjs` (data, exists) and `scripts/tests/build-catalogue.test.mjs` (stretch ids last, launch set, no pack, launch count exactly seven)_
