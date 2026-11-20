---
name: "sound-design"
description: "Build the synthesised WebAudio sound design for a Tatsuniya tale (heartbeat, breath, footsteps outside the lamp, held silences, spatial cues, headphones prompt, haptics) driven by the fright dread budget and the intensity ladder Gentle, Night, Full Dark, Nightmare (tsoro). Use when writing or reviewing audio.js, haptics.js, a tale's sound events, or their tests."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Sound design (synthesised, budget-driven)

Sources: `.kiro/steering/fright-and-safety.md`, `.kiro/specs/fright-engine/{requirements,design,tasks}.md` (P9, P10, P20, P21, P23), `.kiro/specs/reader-engine/requirements.md` (no sound before the first gesture, tale complete with sound off) and the reference graph in `mocks/theater/tatsuniya-audio.js`. Where a spec and this file differ, the spec wins; say so in the report.

## Hard rules

- All sound is synthesised WebAudio plus the Spitch voice. No sample, no music file, no copyrighted music, no audio fetched for effects. Starting the bed fetches nothing.
- No audio node is created or resumed before the reader's first tap or click (`AudioContext` made inside the gesture handler). A browser without WebAudio hides the sound switch and the tale still reads complete.
- The flash limit is untouched: this work never changes the lamp, flicker or flash code; every flash stays under 3 per second.
- Every gain change goes through a ramp with a non-zero time constant (`gainRamp`); no click, no `gain.value =` jumps. The silence beat ramps to 0.
- Sound never carries the story alone: every peak has a sound part and a non-sound counterpart (lamp, text or creature), so Sound Off still works.
- `destroy()` removes every node, timer and listener (READ-R17 style cleanup).
- Hooks and `docs/interfaces.md` are not edited by this work. Owner-only paths stay untouched.

## The layers (each is a function of the effective mode and the tale's dread)

| Layer | Build | Driven by |
|---|---|---|
| Bed | looped filtered noise (wind, ember crackle) from a generated buffer, low gain | the tale's `bed`, mode |
| Heartbeat | two short low sine or triangle thumps per beat through an envelope | `heartbeatBpm(dread)`: non-decreasing in dread, 50 at 0, 140 at 1 (P9) |
| Breath | band-passed noise, slow in and out envelope, panned toward the threat | threat nearness |
| Footsteps outside the lamp | soft low-passed noise bursts at an irregular interval, panned or placed with `StereoPannerNode` or `PannerNode` toward the unseen side; fewer and farther when the lamp is wide | `lampX`, creep |
| Held silence | `silenceMs` 900 on the beats in `silenceBefore`: bed and heartbeat ramp down, then the peak | fright-policy `effectsFor` (P2) |
| Peak cue | a short synthesised hit or swell for the event | event score >= `peakThreshold`, only if `mayPlay` says so |
| Reverb | generated impulse response for the place (courtyard, grain-bin, underground) | beat's acoustic space |
| Headphones prompt | "best with headphones" shown once before any tale at Night or above, with a button that starts audio; skippable | gesture gate (P20) |
| Haptics | `vibrationFor(event, mode, reducedMotion, switchOn, pulsesUsed, maxPulses)`; `navigator.vibrate` is called only through it | P21 |

## Driven by the budget and the ladder

- The policy is pure: `effectiveMode(taleLevel, readerMode, maxIntensity)` is the lowest of the three. Audio reads `effectsFor(...)`; it never decides intensity itself.
- Events play only if `mayPlay(budget, played, event, now)` returns play. An event that would break the budget is dropped, not queued, and the beat still plays.
- Starting values (D19; the table in `docs/decisions.md` is the source): monster tales `peakThreshold` 4, `maxPeaks` 3, `maxTotalScore` 18, `minRecoverySeconds` 8; other tales 1 / 8 / 8; vibration at most 2 pulses per tale, each at most 400 ms.
- Ladder:
  - **Gentle (sauƙi):** quiet bed and the voice only. No timed cues, no peaks, no footsteps closing in, no vibration, no Nightmare. Heartbeat off or barely audible.
  - **Night (dare):** bed, heartbeat, breath, footsteps; no event above score 3, no vibration, no flash (P23).
  - **Full Dark (duhu):** adds held silences and peaks up to score 4, up to `maxPeaks`; vibration only on a peak with the switch on.
  - **Nightmare (tsoro):** score 5 peaks, up to `maxPeaks`; the same budget, silence and recovery rules. The Hausa label `tsoro` awaits the reviewer's glance; the id `nightmare` does not change. Off when `maxIntensity` or `topLevelEnabled` says so.
- Recovery: after a peak, at least `minRecoverySeconds` and 2 beats with nothing scoring 2 or more; quiet start (first 20 percent) and quiet close (last beat). The `hikima` is quiet.
- Reduced Motion forces Gentle behaviour for sound too: no peak cue, no heartbeat rise, no vibration, no spatial sweep. It works live (toggle without reload, P11).
- First open on a device starts at Night (or the tale's level if lower).

## Steps

1. Read the tale's `fright` block (`level`, `dread`, `events[]`, `budget`, `silenceBefore`) and the beats. If the block is missing or fails `checkBudget`, report BLOCKED; do not invent events.
2. Write the failing tests first (below), watch them fail, then implement `audio.js` and `haptics.js` pieces to make them pass.
3. Keep the audio code in the reader's module sizes (the reader JavaScript stays under 200 KB gzipped).
4. Report the layer list, the tests run with their output, and what you could not hear (no ears in CI: say `listening check: not run`; the owner or `device-dogfood` does it on a phone with headphones).

## Tests to write (pure functions without a DOM; the graph with fakes)

- `heartbeatBpm`: 50 at 0, 140 at 1, non-decreasing over generated dread values (seeded generator, prints the seed on failure).
- Gesture gate: with a fake `AudioContext`, no node is created until the first gesture; none after `destroy()`.
- Silence: `silenceMs` is 900 exactly on `silenceBefore` beats outside Gentle, 0 otherwise; the gain ramp reaches 0 and no `gain.value =` assignment appears.
- Budget: any sequence of visits, revisits, seeks and skips keeps peaks <= `maxPeaks`, total <= `maxTotalScore`, with recovery respected; a dropped event leaves the beat playing.
- Ladder: at `night` no event above 3 plays; at `gentle` none above 1 and no vibration; at `nightmare` score 5 plays only within the budget.
- Reduced Motion on and off, live, in both directions.
- Panning: footsteps and breath use a panner and its position follows the threat side.
- Haptics: `vibrationFor` returns a pattern only for a peak at Full Dark or above, with the switch on, reduced motion off, within `maxVibrationPulses`, each pulse <= 400 ms; never on a revisit.
- No file fetch: the bed starts with `fetch` stubbed to throw.
- Headphones prompt shown before a Night-or-above tale, not before Gentle.
