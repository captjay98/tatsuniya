---
name: "spitch-narration"
description: "Generate synthetic Hausa narration for a tale through the Spitch adapter, name and encode the audio, label it honestly and keep cost and keys under control. Use when a tale has no human narration, or when changing the SpeechAdapter."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Spitch narration (synthetic voice)

Status: `spikes/spitch/` called the API directly and produced listening panels. `scripts/narrate.mjs` (18 Nov 2026) is the pipeline: dry run, fake provider, hash cache, manifest, rate limiting; use the `narrate-tale` skill to run it. It has had no live call (no `SPITCH_API_KEY` exists yet). The `SpeechAdapter` in `docs/interfaces.md` section 9 as a separate module is still not built. Read section 9 first. Everything about the live API below was observed in `spikes/spitch/run.mjs` and not re-verified: check Spitch's current docs (and the Context7 or web result) for endpoint paths, fields and voices before the first paid call, and record the date.

Inputs: the tale's compiled JSON (beats with `ha`). Narration is generated from `ha` (modern Boko), never from the print and never from English.

Steps
1. Gate: the tale's `ha` exists and `review.needsNativeReview` is known. Synthetic audio of an unreviewed `ha` is allowed only with the label below, and the owner decides whether it ships (TATSU-SI-36).
2. Key: `SPITCH_API_KEY` from the environment only. Never print it, read `.env`, or put it in a file, log or error. `SpeechError` carries status and at most 300 body characters, never the key.
3. Dry run first with the fake adapter (deterministic bytes, evenly spaced words) to prove naming and timing logic.
4. Cost: count characters before calling, send one beat at a time, cache by SHA-256 of (text, voice, speed, format) so a retry never pays twice (`scripts/narrate.mjs` does this), and stop at an owner-set cap. Raw responses and WAV masters stay out of the bundle (`.kiroignore`, `.gitignore`).
5. Voices (D17): two voices, provisional male `aliyu` and female `amina`, mapped per tale in `config/voices.json` (default: odd build order male, even female, counted in the D22 order: male `auta-dodo`, `lion-leopard`, `water-of-ladi`, `baby-witch-town`; female `gizo-greedy-birds`, `dodo-magic-door`, `cheated-death`; a swap is two ids, to be confirmed by ear). Encode (D17): re-encode the API output to mono Opus, `ffmpeg -i in -ac 1 -ar 24000 -c:a libopus -b:a 28k out`, at most 100 KB per beat. Names: `public/audio/<slug>/<nn>.spitch.opus` (never `<nn>.opus`, which is human narration).
6. Align: `words: [{ w, t0, t1 }]` per beat; `durationSec >= words[last].t1 - 0.05`. If alignment is not within 150 ms, ship beat-level timing and say so.
7. Set `beat.audio` with `kind: "spitch"` only for files that exist and belong to this tale.
8. Licence: the licence gate was removed on 17 Nov 2026 by owner decision (D10); the owner pays for the generation and holds the output. Code note: `scripts/narrate.mjs` still routes real-provider output to `build/narration-review/<slug>/` because its code reads a licence file that no longer exists (TATSU-SI-54); until a build task removes that, copy the files into `public/audio/<slug>/` by hand after the listening test.
9. Listening check (`docs/narration/listening-test.md`): a Hausa reader listens and records pronunciation faults in `docs/review-packs/<slug>.md`. Until then the product says "synthetic voice (Spitch)", never "natural" and never "reviewed".

Never: use another tale's clip, mix synthetic and human narration in a tale without saying so, or call a voice Hausa-native.
