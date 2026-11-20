---
name: "synthetic-narration"
description: "Generate synthetic Hausa narration for a tale through the SpeechAdapter (target default Gemini 3.8 Flash TTS; the script today is Spitch only), name and encode the audio, label it honestly and keep cost and keys under control. Use when a tale has no human narration, or when changing the SpeechAdapter or provider in config/voices.json."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Synthetic narration (one skill for every provider)

This skill replaces `spitch-narration` (merged 20 Nov 2026). To run or check the script, use `narrate-tale`; this skill holds the rules that do not change with the provider.

## State today versus target (read first, TATSU-SI-61)

- **Code today:** `scripts/narrate.mjs` accepts `--provider spitch|fake` only, reads `SPITCH_API_KEY`, writes `public/audio/<slug>/<nn>.spitch.opus` and sets `beat.audio.kind: "spitch"`. It has no Gemini adapter. `config/voices.json` does not exist yet. The pipeline has had no live call. The `SpeechAdapter` module of `docs/interfaces.md` section 9 is not built.
- **Target (owner decision D26, 20 Nov 2026: Gemini is the default, Spitch stays as a fallback, Jamal is the Hausa reviewer):** a provider-neutral `SpeechAdapter` configured by `config/voices.json`, default `gemini` with `models/gemini-3.8-flash-tts`, `spitch` as fallback, files named `<nn>.synthetic.opus`, `beat.audio.kind: "synthetic"` with an optional `provider`.
- Until a build task closes TATSU-SI-61, follow the **code** for file names and kinds, follow this skill for everything else, and never invent a voice id: the voice ids below disagree between sources and the owner settles them.

## Rules (all providers)

Inputs: the tale's compiled JSON (beats with `ha`). Narration is generated from `ha` (modern Boko), never from the print and never from English. Preserve NFC and the hooked letters `ɓ ɗ ƙ ƴ`.

1. Gate: the tale's `ha` exists and `review.needsNativeReview` is known. Synthetic audio of an unreviewed `ha` is allowed only with the label below; the owner decides whether it ships (TATSU-SI-36).
2. Key: read the active provider's key from the environment only (`SPITCH_API_KEY` today; `GEMINI_API_KEY` once the Gemini adapter exists). Never print it, read `.env`, or put it in a file, log or error. `SpeechError` carries status and at most 300 body characters, never the key.
3. Dry run first with the fake provider (deterministic bytes, evenly spaced words) to prove naming and timing logic.
4. Cost: count characters (or tokens) before calling, send one beat at a time, cache by SHA-256 of the request (text, voice, speed, format, and provider and model once there are two) so a retry never pays twice (`scripts/narrate.mjs` does this), and stop at an owner-set cap. Raw responses and WAV masters stay out of the bundle (`.kiroignore`, `.gitignore`).
5. Voices (D17): two voices, provisional male `aliyu` and female `amina`, mapped per tale in `config/voices.json` (default alternation in D22 order: male `auta-dodo`, `lion-leopard`, `water-of-ladi`, `baby-witch-town`; female `gizo-greedy-birds`, `dodo-magic-door`, `cheated-death`; a swap is two ids, confirmed by ear). An earlier note named Gemini Voice Design ids (`voice_qeanv3czt2hb`, `voice_zv4j2l3z45uf`); they are unconfirmed and belong in SI-61, not in a config until the owner picks. Per-character voices (for example the dodo) need adapter support: `narrate.mjs` takes one `--voice` per run today.
6. Encode (D17): re-encode provider output to mono Opus, `ffmpeg -i in -ac 1 -ar 24000 -c:a libopus -b:a 28k out`, at most 100 KB per beat. A name ending `<nn>.opus` with no provider suffix is human narration and is never touched or written by this pipeline.
7. Align: `words: [{ w, t0, t1 }]` per beat; `durationSec >= words[last].t1 - 0.05`. If alignment is not within 150 ms, ship beat-level timing and say so.
8. Set `beat.audio` only for files that exist and belong to this tale.
9. Licence: the Spitch licence gate was removed on 17 Nov 2026 by owner decision (D10); the owner pays for the generation and holds the output. Check `scripts/narrate.mjs` for any leftover read of the removed licence file before the first paid call (TATSU-SI-54 was closed by patch 8; confirm in the code, not here). For any other provider, record its commercial-use terms and the date where the files live.
10. Listening check (`docs/narration/listening-test.md`): a Hausa reader listens and records pronunciation faults in `docs/review-packs/<slug>.md`. Until then the product says "synthetic voice" (with the provider in brackets from config or from the file kind, for example "synthetic voice (Spitch)"), never "natural" and never "reviewed". Synthetic Hausa is not a native speaker's voice unless a Hausa reviewer verifies it.

Never: use another tale's clip, mix synthetic and human narration in a tale without saying so, call a voice Hausa-native, or hardcode a vendor key or vendor-only schema in hooks.
