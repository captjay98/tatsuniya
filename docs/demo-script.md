# Demo script: the 3-minute Kiroween video

Written 18 Nov 2026 from the specs (`reader-engine`, `fright-engine`, `corpus-and-tale-pipeline`, `marketing-site` trailer, `tatsuniya` R7) and `docs/kiro-writeup.md`. A shot list and voice-over to film and to rehearse against the RUNNING app with the `demo-rehearsal` workflow (input `script`: this file). No copyrighted music: all sound is the app's own synthesised WebAudio, and the voice is either the owner's or a Spitch voice labelled "synthetic voice (Spitch)". Say only what exists on the day of filming; if a moment cannot be shown, cut it and its line rather than fake it. The rehearsal records PASS or FAIL for each moment below.

Total 3:00. Phone moments are at 360x800; the `.kiro` segment is a screen capture of the repository.

| # | Time | Moment (what is on screen) | Voice-over | Pass when |
| --- | --- | --- | --- | --- |
| 1 | 0:00 to 0:15 | Hook with the lamp: black, then the lamp lights the first plate of `auta-dodo` on a phone; the lamp follows the finger. | "A folk-tale told in Hausa, in the dark, by lamplight." | Lamp visible and draggable within 3 s of load, no console error. |
| 2 | 0:15 to 0:35 | The `auta-dodo` opening beat: Hausa line with its English one tap away, the player bar, the plate at least half the screen (READ-R19). | "Auta da Dodo, from Tremearne's 1913 collection. The Hausa is respelled in modern Boko, and marked as a draft." | Plate share at least 50 percent; "Modern Boko draft" kicker shown; English collapsed. |
| 3 | 0:35 to 0:55 | Tap a word, then the 1913 scan: the Source sheet opens at the page the beat came from. | "Tap any line and see the page it came from." | Source sheet opens with the scan image and citation in two taps or fewer. |
| 4 | 0:55 to 1:15 | The fright level choice: Gentle, Night, Full Dark; pick Full Dark, then the content note and the "best with headphones" prompt. | "You choose how scared to be. Sound never starts by itself." | Level picker reachable from the first screen; headphone prompt before any sound; no autoplay. |
| 5 | 1:15 to 1:40 | Full Dark reveal: the lamp shrinks, a held silence, then the scored scare; Seven Stones moment. | "In Full Dark the lamp shrinks, and the silence is part of the story." | Silence of at least 1.5 s before the scare; at most one peak; fewer than 3 flashes per second. |
| 6 | 1:40 to 1:55 | Nightmare (tsoro): the top level, shown once, then Reduced Motion or Gentle switched on to show the Calm version. | "And a level above that, for the brave. Reduced Motion always wins." | Nightmare selectable only after the content note; Calm version has no flicker. |
| 7 | 1:55 to 2:10 | Listen mode on the phone: screen quiet, the narration (synthetic, labelled) plays, one-line header. | "Or just listen. The voice is synthetic and says so." | Listen mode starts on a tap; the "synthetic voice (Spitch)" label is visible; if narration is the fake provider, this moment is cut. |
| 8 | 2:10 to 2:25 | The review gate: `review/index.html` and the "Modern Boko draft" label; the native-review record exists only for Jamal Ibrahim Umar to sign. | "Agents prepare the text. Only a native reader signs it. Until then it stays a draft." | No tale is shown as reviewed or complete without a named reviewer. |
| 9 | 2:25 to 2:50 | The `.kiro` evidence segment: specs, hooks blocking a bad write, the 16 agents, the eight workflows, the run ledger, the independent opus reviewers. | "Built with Kiro: specs for every feature, hooks that block what must not happen, agents that build and agents that only review." | Every claim on screen is a file or a log line in the repository; a workflow that has not run is said to be `not run`. |
| 10 | 2:50 to 3:00 | Closing line over the end card with the honest labels. | "Tatsuniya: seven tales, with more to come. Free to start." | End card shows the labels; the count of tales matches the catalogue on the day. |

## The Kiro write-up points to say or show (from `docs/kiro-writeup.md`)

- Specs first: requirements, design and tasks for every feature, ticked only by an independent auditor.
- Hooks as guardrails: tick-gate, protect-owner-files, secrets guard; they block, they do not advise.
- Reviewers on a stronger model (claude-opus-5.5), builders on auto; a builder never reviews or ticks its own work.
- The honest record: what ran, what did not, and the owner-only steps (the Hausa review, the real deploy).

## Rules for filming

- Use no copyrighted music and no third-party footage; no real-person voice other than the owner's own.
- Show the app as it is on the day; a moment that fails the rehearsal is fixed or cut, never faked.
- Content note and Gentle level shown before any scare; the trailer's own safety rules (MKT-R3.6) apply to this video.
