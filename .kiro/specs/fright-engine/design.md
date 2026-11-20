# Design: Fright engine

Implements `requirements.md` (FRIGHT-R1 to FRIGHT-R12). Cites TATSU-R6, READ-R3, READ-R9, READ-R11 to READ-R13, READ-R18, CORP-R3, `docs/decisions.md` D4 to D7, `docs/spec-issues.md` TATSU-SI-5, SI-24, SI-31, SI-37, SI-41, SI-42, SI-57, `.kiro/steering/fright-and-safety.md`.

## Overview

Fright is a pure policy layer (`src/stage/fright-policy.js`) plus a pure dread-budget evaluator (`src/stage/dread-budget.js`) and the effect modules. The policy answers, for a tale, a beat, the reader setting, the global `maxIntensity` and the motion preference: what effects are allowed and with what strength. The budget evaluator answers whether a given scare event may play now. The effect modules (lamp and creep in `stage.js`, sound in `audio.js`, creatures in `monster-25d.js`, haptics in `haptics.js`, word recession in `words.js`) obey the policy and never decide on their own. This keeps the budget testable without a browser.

**Rule in force.** Until the owner applies `docs/hook-patches.md`, the old hook rule (one shock, FRIGHT-R7.1 and R7.2) is what blocks a tale write; tales written before the patch carry at most one scare event at or above `peakThreshold` and one legacy `shock`, so they pass both the old hooks and the new budget (the new rule is a superset in permission, not in strictness for such a tale). The dread budget code and its compiler check are built behind the hook gate (task 0.1) and tested by their own tests, not by the hooks.

**Why the limits are config.** The Kiroween rules contain no content restriction beyond a generic ban on inappropriate content, so every number is the owner's choice. Nothing in code hard-codes a cap except the WCAG flash limit (FRIGHT-R5.3), which is seizure safety.

## Architecture

```mermaid
flowchart LR
  TALE[tale.fright: level, dread, events, budget] --> POL[fright-policy.js]
  CFG[config/fright.json maxIntensity, ceilings] --> POL
  SET[reader setting + reducedMotion + vibration switch + clock] --> POL
  POL --> BUD[dread-budget.js: may this event play now?]
  BUD -->|effects{narrow, creepRate, silenceMs, events, vibrate, bed, lampOut, wordDrop}| STAGE[stage.js lamp + creep]
  BUD --> AUDIO[audio.js bed, breath, footsteps, panner]
  BUD --> HAP[haptics.js]
  BUD --> WORDS[words.js fade or drop]
  BUD --> MON[monster-25d.js]
  STONES[stones.js Seven Stones state machine] --> STAGE
  STONES --> AUDIO
```

## Components

- **`fright-policy.js`**: `effectiveMode(taleLevel, readerMode, maxIntensity) -> mode` (the lowest of the three, with the `maxIntensity` thresholds), `effectsFor({tale, beatIdx, mode, reducedMotion, played, maxIntensity}) -> { narrow, creepRate, silenceMs, events, vibrate, bed, lampOut, wordDrop }`. Pure.
- **`dread-budget.js`**: `checkBudget(tale) -> { ok, errors[] }` (the compile-time check used by `verify-tales`: peaks, total score, recovery, quiet start, quiet close, ceiling), and `mayPlay(budget, played, event, nowSeconds) -> { play, reason }` (the runtime gate; an event that breaks the budget is dropped, never queued). Pure.
- **`stones.js`**: state machine `{ thrown, lamped, done }` with events `throw`, `skip`, `lampOn`, `lampOff`; pure reducer.
- **`creep.js`**: `stepCreep(creep, dt, lit, rate) -> creep`, pure, clamped to `[0, 1]`.
- **`audio.js`**: bed graph, `heartbeatBpm(dread) -> 50..140`, `gainRamp`, breath and footsteps through a `StereoPannerNode` or `PannerNode` placed toward the unseen threat, the headphones prompt hook.
- **`haptics.js`**: `vibrationFor(event, mode, reducedMotion, switchOn, pulsesUsed, maxPulses) -> pattern | null`; calls `navigator.vibrate` only through it.
- **`words.js`**: `dropPlan(words, dread, maxDropped) -> indices`, pure; applies fade or placeholder classes only, never removes a node.
- **Hooks**: the `.mjs` rules, see TATSU-R4, `docs/interfaces.md` section 10 and `docs/hook-patches.md`.

## Data models

`fright` block and hotspot shape: `docs/interfaces.md` section 1.1, extended by the owner-decisions run with `events[]`, `budget` and the `nightmare` level (the interfaces step carries the schema; where it and this file differ, `docs/spec-issues.md` records it). Config: `config/fright.json` `{ maxIntensity, topLevelEnabled, ceilings: { peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }, levelThresholds, firstRunLevel, lampOutMs, maxDroppedWords }` (starting values: the D19 table in `docs/decisions.md`, also `docs/interfaces.md` section 1.5; `peakThreshold` and `minRecoverySeconds` are floors, the other ceilings are maxima). Reader settings: section 3, with `vibration` and `maxIntensity` (lower only). Events (`stone`, `peak`, `dawn`): section 4.

Level ladder and score caps:

| Level | Hausa | Highest score played | Peaks |
|---|---|---|---|
| Gentle | sauƙi | 0 (ambient only) | none |
| Night | dare | 3 | none |
| Full Dark | duhu | 4 | up to `maxPeaks` |
| Nightmare (`nightmare`) | tsoro (pending the Hausa reviewer's glance) | 5 | up to `maxPeaks` |

## Correctness properties

- **P1: Narrowing is exactly the high-dread beats.** For any `dread` array, `effectsFor(...).narrow` is true if and only if mode is `fulldark` or `nightmare`, reduced motion is off and `dread[i] >= 0.7`. Validates: FRIGHT-R1.1.
- **P2: Silence is exactly the listed beats.** `silenceMs` is 900 when the beat number is in `silenceBefore` and the mode is not Gentle with reduced motion off, and 0 otherwise. Validates: FRIGHT-R1.2.
- **P3: Peaks stay inside the budget.** For any tale, any sequence of beat visits, revisits, seeks and skips, the played events satisfy: peaks at most `maxPeaks`, summed scores at most `maxTotalScore`, at least `minRecoverySeconds` and 2 beats after a peak with no event of score 2 or more, no peak in the first 20 percent or the last beat, each event played at most once per read-through, and a dropped event is never replayed later. Validates: FRIGHT-R8.3, FRIGHT-R8.4, FRIGHT-R8.6, FRIGHT-R1.4.
- **P4: The tale caps the reader.** For any tale level, reader mode and `maxIntensity`, `effectiveMode` is the lowest of the three in the order gentle < night < full-dark < top, and a `gentle` result yields no narrowing, creep, scare event, lamp-out, word drop or vibration. Validates: FRIGHT-R1.3, FRIGHT-R9.2, FRIGHT-R9.3, FRIGHT-R9.4.
- **P5: Creep stays in range and follows the lamp.** For any sequence of lit and unlit steps, `stepCreep` stays in `[0, 1]`, is non-decreasing while unlit and non-increasing while lit, and the unlit rate is 1.35 times the base rate. Validates: FRIGHT-R2.1, FRIGHT-R2.2, FRIGHT-R2.3.
- **P6: The loop is off when it must be.** With Gentle, reduced motion, a hidden tab or a destroyed stage, no frame is requested and `--creep` reads 0. Validates: FRIGHT-R2.4, FRIGHT-R5.1.
- **P7: Seven Stones is a closed machine.** For any event sequence, `thrown` never exceeds 7, a throw without the lamp on the monster leaves `thrown` unchanged and shows the hint, `skip` always reaches `done` with `thrown = 7` and no fright effect, and `--dawn` becomes 1 exactly when `done`. Validates: FRIGHT-R3.1, FRIGHT-R3.2, FRIGHT-R3.3, FRIGHT-R3.4, FRIGHT-R3.5.
- **P8: Stones are accessible and resumable.** The throw and skip buttons measure at least 44x44 px, are reachable by Tab, expose "n of 7" text, and the count round-trips through the resume record. Validates: FRIGHT-R3.6, FRIGHT-R3.7.
- **P9: Heartbeat maps dread monotonically.** `heartbeatBpm` is non-decreasing in dread over `[0, 1]`, equals 50 at 0 and 140 at 1. Validates: FRIGHT-R4.1.
- **P10: Sound is synthesised and click-free.** Starting the bed fetches no audio file; every gain change goes through a ramp with a non-zero time constant; the silence beat ramps to 0; a browser without WebAudio hides the sound switch and the tale completes; no copyrighted audio file is referenced. Validates: FRIGHT-R4.2, FRIGHT-R4.3, FRIGHT-R4.4.
- **P11: Reduced motion works both ways and live.** Toggling the media query or the in-app switch applies and removes every effect without a reload, flash rate is below 3 per second at every level, the monster remains visible as a still, and no sound starts before a gesture. Validates: FRIGHT-R5.1, FRIGHT-R5.2, FRIGHT-R5.3, FRIGHT-R5.4, FRIGHT-R5.6.
- **P12: Family Mode caps everything.** With Family Mode on, no `full-dark` or `nightmare` tale is listed and any opened tale is capped at `gentle`; Gentle is always selectable and content notes show before the tale. Validates: FRIGHT-R5.5, FRIGHT-R5.7.
- **P13: Baby-witch staging.** For the `baby-witch-town` tale, no scene `alt`, plate description, clip description, hotspot label or note, or sprite name matches the deny list (throat, cut, eyes in the milk, boiled), at every level including the top, and the art brief exists. Validates: FRIGHT-R6.1, FRIGHT-R6.2, FRIGHT-R6.4.
- **P14: Notes are shown.** For any tale, `contentNotes` appears on the landing page and the first entry to a `full-dark` or `nightmare` tale shows the notice once and records it. Validates: FRIGHT-R6.3.
- **P15: Creature weight.** The built cutout renderer is at most 5 KB gzipped, creates no WebGL context, and each creature adds one WebP sprite or one atlas of 8 to 24 frames. Validates: FRIGHT-R6.5.
- **P16: Hooks agree with the rule in force.** While the old rule is in force, for each fright-hook fixture pair the violating fixture exits 2 and the compliant fixture exits 0, and a write that fixes an existing violation exits 0; after the owner's patch the same holds for the dread-budget fixtures. Validates: FRIGHT-R7.1, FRIGHT-R7.2, FRIGHT-R7.3, FRIGHT-R7.4, FRIGHT-R7.5.
- **P17: The owner gate comes first.** In `tasks.md` task 0.1 precedes every other task and names `docs/hook-patches.md`; no task or script in this spec edits a hook, a hook script, a fixture, a hook test or the manifest. Validates: FRIGHT-R7.6.
- **P18: The budget check is exact and config-driven.** For any generated tale, `checkBudget` fails exactly when the events exceed the declared `maxPeaks`, `maxTotalScore`, recovery or quiet-start and quiet-close rules or the site ceiling, scores and kinds outside range are rejected, and changing a budget number in config changes the verdict with no code change. Validates: FRIGHT-R8.1, FRIGHT-R8.2, FRIGHT-R8.5, FRIGHT-R8.7.
- **P19: The ladder is ordered and gated by max intensity.** The score cap is 0, 3, 4, 5 for the four levels; `nightmare` is selectable only when the tale declares it and `maxIntensity` is at least its threshold; the reader cannot raise `maxIntensity` above config; the first-ever open starts at the lower of Night and the tale's level, later opens use the tale's own level capped by `maxIntensity`, and Reduced Motion forces Gentle (D16). Validates: FRIGHT-R9.1, FRIGHT-R9.5, FRIGHT-R9.6.
- **P20: Sound leads and degrades.** The headphones prompt shows before any `night`-or-above tale and no audio node starts before its button; footsteps and breath are panned; every peak has a sound component and a non-sound counterpart; muting the voice keeps the bed and the reverse; sound and vibration switches persist. Validates: FRIGHT-R10.1, FRIGHT-R10.2, FRIGHT-R10.3, FRIGHT-R10.4, FRIGHT-R10.5, FRIGHT-R10.6.
- **P21: Vibration is rare, opt-in and bounded.** `vibrationFor` returns a pattern only for a peak at `fulldark` or top with the switch on and reduced motion off, at most `maxVibrationPulses` per tale, each at most 400 ms, never on a replay, and the switch is hidden without `navigator.vibrate`. Validates: FRIGHT-R11.1, FRIGHT-R11.2, FRIGHT-R11.3, FRIGHT-R11.4.
- **P22: The lamp and words fail safely.** The lamp is out for at most `lampOutMs`, relights at once on input, the "Light the lamp" control is at least 44x44 px, the ambient floor keeps the plate above black, `dropPlan` returns at most `maxDroppedWords` indices and only at dread of at least 0.7, every word remains in the DOM, "Show text" restores the line, and flicker stays under 3 per second. Validates: FRIGHT-R12.1, FRIGHT-R12.2, FRIGHT-R12.3, FRIGHT-R12.4, FRIGHT-R12.5.
- **P23: Night plays no peaks.** At reader setting `night`, no event above score 3, no flash and no vibration fires for any tale. Validates: FRIGHT-R1.4.

## Error handling

- A tale with no `fright` block is treated as `gentle`, no effects; `verify-tales` still fails it if its level is `full-dark` or higher.
- A tale that fails `checkBudget` does not compile; the reader never receives it. At runtime an event that would break the budget is dropped, not queued, and the beat still plays.
- If `requestAnimationFrame`, `AudioContext` or `navigator.vibrate` is unavailable the effect is skipped; no error reaches the reader.
- Throwing a stone while a throw is animating is ignored, not queued.
- A lamp that fails to relight is covered by the always-present "Light the lamp" control and the ambient floor.

## Testing strategy

`fright-policy`, `dread-budget`, `stones`, `creep`, `heartbeatBpm`, `vibrationFor` and `dropPlan` are property-tested without a DOM. The frame loop, audio graph and vibration are tested with fakes (fake `requestAnimationFrame`, fake `AudioContext`, spy on `navigator.vibrate`). Playwright checks the reader at 360x800 in Full Dark and with `prefers-reduced-motion`. Hook behaviour is the hook test runner, run by the owner after the patch (never edited by an agent). Numeric defaults are untested proposals until the owner has played each tale.
