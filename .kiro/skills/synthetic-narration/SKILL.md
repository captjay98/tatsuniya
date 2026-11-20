---
name: synthetic-narration
description: Generate synthetic Hausa narration for a tale through the configured SpeechAdapter (default Gemini 3.8 Flash TTS), name and encode the audio, label it honestly and keep cost and keys under control. Use when a tale has no human narration, or when changing the SpeechAdapter or provider in config/voices.json.
---
# Synthetic narration (pluggable TTS — Gemini 3.8 Flash TTS default)

Status: `scripts/narrate.mjs` is the pipeline: dry run, fake provider, hash cache, manifest, rate limiting; use the `narrate-tale` skill to run it. The `SpeechAdapter` in `docs/interfaces.md` section 9 is configured via `config/voices.json` so switching TTS providers (default `gemini` using `models/gemini-3.8-flash-tts`, or fallback `spitch`) never requires changing `.kiro` schemas or hooks.

Inputs: the tale's compiled JSON (beats with `ha`). Narration is generated from `ha` (modern Boko), never from the print and never from English.

Steps
1. Gate: the tale's `ha` exists and `review.needsNativeReview` is known. Synthetic audio of an unreviewed `ha` is allowed only with the label below, and the owner decides whether it ships (TATSU-SI-36).
2. Key: read the active provider's key from the environment only (`GEMINI_API_KEY` for `gemini`; `SPITCH_API_KEY` for `spitch`). Never print it, read `.env`, or put it in a file, log or error. `SpeechError` carries status and at most 300 body characters, never the key.
3. Dry run first with the fake adapter (deterministic bytes, evenly spaced words) to prove naming and timing logic.
4. Cost: count characters/tokens before calling, cache by SHA-256 of `(provider, model, text, voice, style, speed, format)` so a retry never pays twice (`scripts/narrate.mjs` does this), and stop at an owner-set cap. For `gemini-3.8-flash-tts`, prefer `batchGenerateContent` for full-catalog runs. Raw responses and WAV masters stay out of the bundle (`.kiroignore`, `.gitignore`).
5. Voices & dialogue acting: configured in `config/voices.json` per tale/speaker — default Gemini 3.8 Voice Design primary narrator **`voice_qeanv3czt2hb`** (male storyteller) and option 2 **`voice_zv4j2l3z45uf`** (female elder/auntie). Pass exact NFC-normalized Boko `beats[].ha` (preserving `ɓ`, `ɗ`, `ƙ`, `ƴ`) with scene-aware `speechMetadata.style` for Northern Nigerian Hausa pronunciation; for monster/villain dialogue (e.g., **Dodo**), use `multiSpeakerVoiceConfig` or turn-level `speechMetadata.style` with a deep, ominous, scary tone and `<short pause>` cues. Encode (D17): re-encode provider output to mono Opus, `ffmpeg -i in -ac 1 -ar 24000 -c:a libopus -b:a 28k out`, at most 100 KB per beat. Names: `public/audio/<slug>/<nn>.synthetic.opus` (never `<nn>.opus`, which is human narration).
6. Align: `words: [{ w, t0, t1 }]` per beat; `durationSec >= words[last].t1 - 0.05`. If alignment is not within 150 ms, ship beat-level timing and say so.
7. Set `beat.audio` with `kind: "synthetic"` (and optional `provider`, e.g. `"gemini"`) only for files that exist and belong to this tale.
8. Listening check (`docs/narration/listening-test.md`): a Hausa reader listens and records pronunciation faults in `docs/review-packs/<slug>.md`. Until then the product says `"synthetic voice"` (or `"synthetic voice (Gemini)"` from config), never `"natural"` and never `"reviewed"`.

Never: use another tale's clip, mix synthetic and human narration in a tale without saying so, or hardcode a vendor key or vendor-only schema in hooks.
