# Implementation Plan: Fright engine

Implements `requirements.md` (FRIGHT-R1 to FRIGHT-R12) per `design.md` (properties FRIGHT-P1 to FRIGHT-P23). Conventions: red first; a task is ticked only after its test is green and the gate passes. Order: the owner's hook gate, then pure policy and budget, then effects, then content rules, then the hook check. Build rule: port the mock code (`mocks/theater/`, `mocks/monster-compare/`), do not regenerate it. Rule in force until task 0.1 is recorded: the old one-shock hook rule (FRIGHT-R7.1, R7.2).

## 0. Gate

- [x] 0.1 Owner applies `docs/hook-patches.md` (the dread-budget replacement of `fright-budget` and `silence-check`, the fixtures and the manifest) with `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`, then runs the hook tests; the owner records the result in `docs/hook-patches.md`, or records that the patch is consciously deferred and that tales stay inside the old one-shock rule. This task precedes every fright task below. An agent never edits a hook, script, fixture, test or the manifest.
  - _Requirements: FRIGHT-R7.5, FRIGHT-R7.6_
  - _Properties: FRIGHT-P16, FRIGHT-P17_
  - _Test: result file `docs/hook-patches.md` (owner entry with the hook test output); `scripts/tests/fright-gate-order.test.mjs` asserts that this task is the first task of this file_

## 1. Policy and pure state

- [x] 1.1 Test then implement `effectiveMode` and `effectsFor` in `src/stage/fright-policy.js` (narrow, silence, cap, night mode, ladder, `maxIntensity` thresholds).
  - _Requirements: FRIGHT-R1.1, FRIGHT-R1.2, FRIGHT-R1.3, FRIGHT-R1.4, FRIGHT-R9.2, FRIGHT-R9.3, FRIGHT-R9.4_
  - _Properties: FRIGHT-P1, FRIGHT-P2, FRIGHT-P4, FRIGHT-P23_
  - _Test: `tests/property/FrightPolicyPropertyTest.ts`_
- [x] 1.2 Test then implement `stepCreep` in `src/stage/creep.js`.
  - _Requirements: FRIGHT-R2.1, FRIGHT-R2.2, FRIGHT-R2.3_
  - _Properties: FRIGHT-P5_
  - _Test: `tests/property/CreepPropertyTest.ts`_
- [x] 1.3 Test then implement the Seven Stones reducer in `src/stage/stones.js`.
  - _Requirements: FRIGHT-R3.2, FRIGHT-R3.3, FRIGHT-R3.4, FRIGHT-R3.5_
  - _Properties: FRIGHT-P7_
  - _Test: `tests/property/StonesMachinePropertyTest.ts`_
- [x] 1.4 Test then implement `heartbeatBpm`.
  - _Requirements: FRIGHT-R4.1_
  - _Properties: FRIGHT-P9_
  - _Test: `tests/property/HeartbeatPropertyTest.ts`_
- [x] 1.5 Test then implement `checkBudget` and `mayPlay` in `src/stage/dread-budget.js` (scored events, peaks, total score, recovery, quiet start and close, drop not queue, once per read-through), with every number read from config.
  - _Requirements: FRIGHT-R8.1, FRIGHT-R8.2, FRIGHT-R8.3, FRIGHT-R8.4, FRIGHT-R8.6, FRIGHT-R8.7_
  - _Properties: FRIGHT-P3, FRIGHT-P18_
  - _Test: `tests/property/DreadBudgetPropertyTest.ts`_
- [x] 1.6 Test then implement `config/fright.json` loading: global `maxIntensity`, site ceilings, Nightmare switch (`topLevelEnabled`), first-run start at Night (`firstRunLevel`, D16), Reduced Motion forcing Gentle, and the reader-can-only-lower rule. Red first.
  - _Requirements: FRIGHT-R9.4, FRIGHT-R9.5, FRIGHT-R9.6, FRIGHT-R8.5_
  - _Properties: FRIGHT-P18, FRIGHT-P19_
  - _Test: `tests/property/MaxIntensityPropertyTest.ts`_
- [x] 1.7 Test then implement `vibrationFor` in `src/stage/haptics.js` (peak only, switch on, pulse budget, 400 ms, no replay, hidden without `navigator.vibrate`).
  - _Requirements: FRIGHT-R11.1, FRIGHT-R11.2, FRIGHT-R11.3, FRIGHT-R11.4_
  - _Properties: FRIGHT-P21_
  - _Test: `tests/property/VibrationPropertyTest.ts`, `tests/unit/HapticsSwitchTest.ts` (spy on `navigator.vibrate`)_
- [x] 1.8 Test then implement `dropPlan` in `src/stage/words.js` (at most `maxDroppedWords`, dread of at least 0.7, no node removed).
  - _Requirements: FRIGHT-R12.3_
  - _Properties: FRIGHT-P22_
  - _Test: `tests/property/WordDropPropertyTest.ts`_

## 2. Effects in the stage

- [x] 2.1 Test then implement the frame loop with its stop conditions (Gentle, reduced motion, hidden tab, destroy) and `--creep` writes.
  - _Requirements: FRIGHT-R2.1, FRIGHT-R2.4, FRIGHT-R5.1_
  - _Properties: FRIGHT-P6_
  - _Test: `tests/unit/CreepLoopTest.ts` (fake `requestAnimationFrame`)_
- [x] 2.2 Test then implement `#stones-bar` with the dots, throw, skip, hint text, "n of 7" text, 44 px targets and resume persistence.
  - _Requirements: FRIGHT-R3.1, FRIGHT-R3.6, FRIGHT-R3.7_
  - _Properties: FRIGHT-P8_
  - _Test: `tests/e2e/seven-stones.spec.ts`, `tests/unit/StonesBarTest.ts`_
- [x] 2.3 Test then implement the WebAudio bed with ramps, the silence ramp, the missing-WebAudio branch, no network fetch and no copyrighted audio file.
  - _Requirements: FRIGHT-R4.2, FRIGHT-R4.3, FRIGHT-R4.4_
  - _Properties: FRIGHT-P10_
  - _Test: `tests/unit/AudioBedTest.ts` (fake `AudioContext`)_
- [x] 2.4 Test then implement the reduced-motion and Gentle switches, live toggling, the flash-rate limit, the no-sound-before-gesture rule, the `Skip to story` button and the still-monster fallback.
  - _Requirements: FRIGHT-R5.1, FRIGHT-R5.2, FRIGHT-R5.3, FRIGHT-R5.4, FRIGHT-R5.6_
  - _Properties: FRIGHT-P11_
  - _Test: `tests/e2e/reduced-motion.spec.ts`, `tests/property/FlashRatePropertyTest.ts`_
- [x] 2.5 Port `monster-25d.js` and its sprite (and the atlas path of READ-R18) and measure its gzipped size and the absence of WebGL.
  - _Requirements: FRIGHT-R6.5_
  - _Properties: FRIGHT-P15_
  - _Test: `scripts/tests/bundle-budget.test.mjs`, `tests/unit/MonsterRendererTest.ts`_
- [x] 2.6 Test then implement the sound-first layer: the "Best with headphones" prompt, breath, footsteps outside the lamp with a panner, held silences, voice and bed independence, sound and vibration switches that persist, and the sound counterpart of every peak.
  - _Requirements: FRIGHT-R10.1, FRIGHT-R10.2, FRIGHT-R10.3, FRIGHT-R10.4, FRIGHT-R10.5, FRIGHT-R10.6_
  - _Properties: FRIGHT-P20_
  - _Test: `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts`_
- [x] 2.7 Test then implement the lamp that flickers, shrinks and dies, the "Light the lamp" control (44x44 px), the ambient floor, and the fade or drop of words with "Show text" restore.
  - _Requirements: FRIGHT-R12.1, FRIGHT-R12.2, FRIGHT-R12.4, FRIGHT-R12.5_
  - _Properties: FRIGHT-P22_
  - _Test: `tests/unit/LampDeathTest.ts`, `tests/e2e/lamp-and-words.spec.ts` (360x800)_
- [x] 2.8 Wire the peak events through `mayPlay` to the lamp, sound, creature and haptic effects and emit the `dread` event with its `peak` flag (`docs/interfaces.md` section 4); nothing plays a scare outside this path.
  - _Requirements: FRIGHT-R8.6, FRIGHT-R11.1, FRIGHT-R1.4_
  - _Properties: FRIGHT-P3, FRIGHT-P21, FRIGHT-P23_
  - _Test: `tests/unit/PeakWiringTest.ts`_
- [x] 2.9 Test then implement the Nightmare level (id `nightmare`, label "Nightmare (tsoro)", D15) in the stage: the fourth value of the reader mode, the score cap 5, the 0.9 `maxIntensity` threshold, the effects of Full Dark plus the extra peak score, and the "Nightmare is unavailable because ..." reason when the tale does not declare it or `maxIntensity` is below the threshold. Red first.
  - _Requirements: FRIGHT-R9.1, FRIGHT-R9.2, FRIGHT-R9.3, FRIGHT-R9.6_
  - _Properties: FRIGHT-P19_
  - _Test: `tests/unit/NightmareLevelTest.ts`, `tests/property/MaxIntensityPropertyTest.ts`_

## 3. Content and shelf rules

- [x] 3.1 Test then implement Family Mode: hiding `full-dark` and `nightmare` tales, capping opened tales at Gentle, and keeping Gentle selectable.
  - _Requirements: FRIGHT-R5.5, FRIGHT-R5.7_
  - _Properties: FRIGHT-P12_
  - _Test: `tests/property/FamilyModePropertyTest.ts`_
- [x] 3.2 Add the `baby-witch-town` staging check to `verify-tales` (plates, clips, sprites, hotspots, notes at every level) and write the art brief for each creature.
  - _Requirements: FRIGHT-R6.1, FRIGHT-R6.2, FRIGHT-R6.4, TATSU-R6.3_
  - _Properties: FRIGHT-P13_
  - _Test: `scripts/tests/baby-witch-staging.test.mjs`_
- [x] 3.3 Test then implement the content-notes notice on the landing page and on first entry to a `full-dark` or `nightmare` tale.
  - _Requirements: FRIGHT-R6.3_
  - _Properties: FRIGHT-P14_
  - _Test: `tests/e2e/content-notes.spec.ts`_
- [x] 3.4 Add the dread-budget check to `verify-tales` and the compiler (fail on a tale over its own budget or the site ceiling) and a fixture pair of tale JSON.
  - _Requirements: FRIGHT-R8.5, FRIGHT-R8.1, FRIGHT-R8.2_
  - _Properties: FRIGHT-P18_
  - _Test: `scripts/tests/dread-budget-verify.test.mjs`_
- [ ] 3.5 Owner tunes the dread-budget numbers (the D19 table in `docs/decisions.md` is the starting point), the `maxIntensity` thresholds and the Nightmare level by playing the first tale (`auta-dodo`) at each level; the tuned values are recorded in `docs/decisions.md`.
  - _Requirements: FRIGHT-R8.7, FRIGHT-R9.1_
  - _Test: result file `docs/decisions.md` (owner play-through entry) and `docs/evidence/qa/fright-tuning.md`_

## 4. Hooks

- [x] 4.1 After the gate (0.1), run the hook test runner and confirm the fright, silence and reduced-motion rules agree with the budget: violating fixture exits 2, compliant fixture exits 0, a write that fixes an existing violation exits 0. The agent only runs the runner and reports; it edits nothing under the hooks.
  - _Requirements: FRIGHT-R7.1, FRIGHT-R7.2, FRIGHT-R7.3, FRIGHT-R7.4, FRIGHT-R7.5_
  - _Properties: FRIGHT-P16_
  - _Test: `.kiro/hooks/tests/run.mjs` (read-only run; result in `docs/hook-patches.md`)_
