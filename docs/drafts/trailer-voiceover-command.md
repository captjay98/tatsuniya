# Trailer voice-over: owner command (marketing-site 5.3, generation half)

Status: NOT RUN and NOT RUNNABLE past step 2 (see step 3). No live call was made by any agent. Task 5.3 is PARTIAL: the synthesised cues and the voice-over plan are done and tested; the audio is absent and the page says "Voice-over not recorded yet: captions only."

Ruling used (conductor, 24 Nov 2026, owner to confirm at S10): D26 (Gemini default, label from `config/voices.json` `providers[0]`) wins over MKT-R3.3 (Spitch). The label is therefore "synthetic voice (Gemini)", and it is shown only once real files exist.

## Lines (from `config/trailer.json`, 5 lines)
1. "Hausa folk-tales, as they were first written down." (s2)
2. "Ga ta nan." (Hausa, s3, `earCheck: pending`; a Hausa reader must listen before it ships, D18)
3. "You choose how dark." (s4)
4. "Every word traced to the page it came from." (s6)
5. "Tatsuniya." (s9)

## Steps (run in your own shell, with the key in your own environment; never paste it anywhere)
1. Plan, no call: `node scripts/trailer-voiceover.mjs --provider fake --dry-run`
2. Probe first (one cheap call). A 400 (key rejected) or 429 (quota) ends the run: do not loop (PL-8, NA-2).
   `node scripts/narrate.mjs --provider gemini --probe --voice male`
3. NOT RUNNABLE AS WRITTEN (review R-4, 24 Nov 2026). `scripts/narrate.mjs` does read `--tale-file`, but it expects a compiled tale (beats with a reviewed `ha`, or `--include-unreviewed`), and nothing makes the trailer's five lines into one. No command in this file has been run. The owner or a later task must first add a lines mode that goes through the same `SpeechAdapter` path (NA-1), then this step becomes: `node scripts/narrate.mjs --provider gemini --lines build/trailer-vo/lines.json --voice male --dry-run --max-usd 0.10` (flag `--lines` does not exist yet).
4. Live run, capped: the same command without `--dry-run`, keeping `--max-usd 0.10`. The five lines are 22 words, under 15 s of speech (the 40 s is the film, not the voice; the plan times the Hausa line at about 1 s). `usdPerSecond` is 0.000225 in `config/voices.json`, so the real cost is a fraction of a cent; the cap is a safety stop. Stop on HTTP 400 or 429.

## Open points before step 3 works (not verified, no agent ran it)
- `scripts/narrate.mjs` reads a tale file. The trailer's five lines are not a tale, so a tale-shaped file (or a `--lines` mode) must be made first, through the `SpeechAdapter` path only (NA-1). `scripts/trailer-voiceover.mjs` plans the lines with the fake provider and refuses live providers (exit 2).
- Output goes under `build/`, never straight into `public/`. After listening, a person moves the files in and sets `VOICE_OVER.audio` in `src/content/marketing/trailer.ts`; only then does the end card show the voice label.
- The Hausa line needs a native listener before it is called anything but "synthetic".
