# Demo script: the 3-minute Kiroween video

Updated 4 Dec 2026 to the state re-counted that day. A shot list and voice-over to film against the RUNNING app and to rehearse with the `demo-rehearsal` workflow (input `script`: this file). There is no copyrighted music: all sound is the app's own synthesised WebAudio, and the narration is the synthetic voice, labelled "synthetic voice (AI)". There is no human narration. Say only what exists on the day of filming; if a moment cannot be shown, cut it and its line rather than fake it. The app is live at https://tatsuniya.jamalibrahim.dev (Cloudflare Workers + D1; last deployed 4 Dec 2026 evening, version `1787e802`, `docs/deploy-log.md`); film from it or from the local build. The rehearsal records PASS or FAIL per moment; none has been recorded yet.

What the app looks like and sounds like now (4 Dec 2026): the plates share one unified `void` horror look, and the Dodo has horns. The sound bed is a low, eerie WebAudio synthesis: a drone, wind, a cello swell and sparse thumps, and the bed ducks under the narration. The trailer is a fast cut of about 20 seconds with no scan shot. Plates are AI-assisted and their commercial-use terms are not confirmed. The Hausa is a Modern Boko draft; owner-ruled spelling edits from Jamal Ibrahim Umar were applied on 3 Dec 2026 and no Hausa reader has signed it.

Total 2:50: the rules say the video must be less than three minutes, so keep it under 2:55. Phone moments are at 360x800; the `.kiro` segment is a screen capture of the repository.

| # | Time | Moment (what is on screen) | Voice-over | Pass when |
| --- | --- | --- | --- | --- |
| 1 | 0:00 to 0:15 | Hook with the lamp: black, then the lamp lights the first plate of `auta-dodo` on a phone; the lamp follows the finger. | "A folk-tale told in Hausa, in the dark, by lamplight." | Lamp visible and draggable within 3 s of load, no console error. |
| 2 | 0:15 to 0:32 | The `auta-dodo` opening beat: Hausa line with its English one tap away, the player bar, the plate at least half the screen (READ-R19). | "Auta da Dodo, from Tremearne's 1913 and 1914 books. The Hausa is respelled in modern Boko, and marked as a draft." | Plate share at least 50 percent; "Modern Boko draft" kicker shown; English collapsed; "AI-assisted art" label visible. |
| 3 | 0:32 to 0:49 | Tap a line, then the Source sheet: the 1913 or 1914 page the beat came from. | "Tap any line and see the page it came from." | Source sheet opens with the scan image and citation in two taps or fewer. On Rattray tales check the sheet before filming: the d41 reader review has an open finding (F3) about a scan shown twice. |
| 4 | 0:49 to 1:06 | The fright level choice: Gentle, Night, Full Dark; pick Full Dark, then the content note and the "best with headphones" prompt. | "You choose how scared to be. Sound never starts by itself." | Level picker reachable from the first screen; headphone prompt before any sound; no autoplay. |
| 5 | 1:06 to 1:31 | Full Dark: the lamp shrinks, a held silence, then the scored scare; Seven Stones moment. | "In Full Dark the lamp shrinks, and the silence is part of the story." | Silence of at least 1.5 s before the scare; peaks within the tale's dread budget; fewer than 3 flashes per second. |
| 6 | 1:31 to 1:46 | Nightmare (tsoro): the top level, shown once, then Reduced Motion or Gentle switched on. | "And a level above that, for the brave. Reduced Motion always wins." | Nightmare selectable only after the content note; Reduced Motion shows no flicker. |
| 7 | 1:46 to 2:01 | Listen mode on the phone: screen quiet, the narration plays with the word highlight, one-line header. | "Or just listen. The voice is synthetic, and it says so." | Starts on a tap; "synthetic voice (AI)" label visible; do not call the highlight aligned: it is duration-estimated from each clip's length. |
| 8 | 2:01 to 2:16 | The review gate: the "Modern Boko draft" label; the review packs in `docs/review-packs/`; `review.by` is `null`. | "Agents prepared the text, and an agent audit passed all seven tales. Only a native Hausa reader can sign it. Until then it stays a draft, and no one has signed it." | No tale is shown as reviewed or complete; the audit is called an agent check; the packs are shown as unsigned. |
| 9 | 2:16 to 2:41 | The `.kiro` evidence segment: specs (237 of 281 tasks ticked, `grep` of `- [x]` over `.kiro/specs/*/tasks.md`, 4 Dec), hooks refusing writes (`blocks.jsonl`, 163 lines, `wc -l`, 4 Dec), 16 agents, the run ledger, the independent reviewer lanes, `npm run verify` at 20 passed, 0 failed, 0 skipped (log of 3 Dec: 1,950 unit tests, 912 e2e, 1,089 script tests). | "Built with Kiro: specs for every feature, hooks that refuse what must not happen, agents that build and agents that only check." | Re-measure each number on the day (`wc -l`, `npm run verify`) and say it from the screen; a workflow is called run only if its id is in `docs/RUN-LEDGER.json`. |
| 10 | 2:41 to 2:50 | Closing line over the end card with the honest labels. | "Tatsuniya: seven tales, with more to come." | End card shows "AI-assisted art" and "synthetic voice (AI)"; the tale count matches the catalogue on the day. Show the live URL https://tatsuniya.jamalibrahim.dev. |

## The Kiro write-up points to say or show (from `docs/kiro-writeup.md`)

- Specs first: requirements, design and tasks for every feature, ticked only by an independent auditor and the `tick-gate` hook.
- Hooks as guardrails: they refuse writes; `blocks.jsonl` is the proof. Say the limit too: the shell guard matches text and can be bypassed, and the hash manifest only makes an edit visible.
- Reviewers on a stronger model (claude-opus-5.5), builders on auto; a builder never reviews or ticks its own work.
- The honest record: what ran, what did not, and the owner-only steps (the Hausa review, the deploy).
- Two gates, agent-checked: the marketing visual gate is APPROVED; the reader visual gate is not approved after two rounds (should-fix items open). Say both.

## Rules for filming

- No copyrighted music, no third-party footage. Narration is the synthetic voice only; do not imply a person narrates.
- Show the app as it is on the day; a moment that fails the rehearsal is fixed or cut, never faked.
- Content note and Gentle level shown before any scare; the trailer's own safety rules (MKT-R3.6) apply to this video.
- Name the teller and collectors correctly: Malam Shaihu told the Rattray tales (1913), R. S. Rattray translated and collected them; A. J. N. Tremearne collected the others (1913, 1914).
