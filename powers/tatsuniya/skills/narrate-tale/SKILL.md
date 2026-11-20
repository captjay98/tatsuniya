---
name: "narrate-tale"
description: "Run or check the synthetic narration pipeline (scripts/narrate.mjs) for one tale id using the configured TTS provider (default Gemini 3.8 Flash TTS). Use to plan a run with --dry-run, prove naming and caching with the fake provider, read a manifest, or hand the owner the exact live command. It never makes a live call itself."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Narrate a tale

`scripts/narrate.mjs` is the pipeline; `scripts/tests/narrate.test.mjs` is its test (`node --test`; real-provider output goes to `public/audio/<slug>/`, fake-provider output to `build/narration-fake/<slug>/`). This skill is how an agent uses it without spending money or writing the wrong file. The spec is CORP-R5 and `docs/interfaces.md` section 9.

## What the script does

- Reads `beats[].ha` of one tale (`public/data/tales/<id>.json`, else the mock in `mocks/theater/data/tales/` matched on its `id`). It refuses a file whose `id` differs from the requested id, and a beat whose `audio.src` is under another tale.
- Review-eligible beats: tale status `reviewed` or `complete` with `review.by` and `review.date`, `review.haSha256` still matching `beats[].ha`, and the beat non-empty, free of `...` and NFC. A draft tale is eligible only with `--include-unreviewed` (listening material, SI-36); the manifest then says `ha unreviewed`.
- Provider & voices (configured in `config/voices.json`): default provider is **Gemini 3.8 Flash TTS** (`models/gemini-3.8-flash-tts`) with locked-in Voice Design primary narrator **`voice_qeanv3czt2hb`** (male storyteller) and option 2 **`voice_zv4j2l3z45uf`** (female elder/auntie). Always send exact NFC-normalized Boko `beats[].ha` (preserving `ɓ`, `ɗ`, `ƙ`, `ƴ`) with scene-aware `speechMetadata.style` for accurate Hausa pronunciation; for monster/villain dialogue (e.g., **Dodo**), use `multiSpeakerVoiceConfig` or turn-level `speechMetadata.style` with a deep, ominous, scary tone. Output is re-encoded to mono 24 kHz Ogg Opus at about 28 kbps before it enters a pack. The voice is always `synthetic` and unconfirmed until the owner's ear test.
- Cache key: SHA-256 of `JSON.stringify([provider, model, text, voice, style, speed, format])`. A repeat run calls the provider zero times.
- Output: `public/audio/<id>/<nn>.synthetic.opus` (legacy `.spitch.opus` still accepted by `audio-label`) plus `manifest.json` (label `synthetic`, provider, voice, keys, bytes, SHA-256 of each file). The fake provider writes to `build/narration-fake/<id>/` and its bytes are not audio.
- A human `<nn>.opus` (file present, or `beat.audio.kind: "human"`) makes that beat `skipped-human`; the file is never touched.
- Provider API key: read from the environment only (`GEMINI_API_KEY` for `gemini`, `SPITCH_API_KEY` for `spitch`), never printed or read from `.env`.
- Licence: the licence gate was removed on 17 Nov 2026 by owner decision (D10); the owner pays for the generation and holds the output. In an autopilot run the provider balance may be 0: run the fake provider only, record real audio as BLOCKED with the exact owner command, and never present fake bytes as audio.

## Steps for an agent

1. `node scripts/narrate.mjs --tale <id> --dry-run --include-unreviewed`. Paste the plan line.
2. If asked, `node scripts/narrate.mjs --tale <id> --provider fake --include-unreviewed` twice: the second must say `cached`, not `generated`.
3. Read `manifest.json`: label `synthetic`, every key 64 hex, no `failed` entry, no entry over 100 KB without its warning.
4. Live run: not yours. Write `LIVE RUN: BLOCKED (owner input: GEMINI_API_KEY / active TTS provider key)` and give the owner `node scripts/narrate.mjs --tale <id> --include-unreviewed --voice <name>` (add `--paid-pack` to record the intent in the manifest; it changes no behaviour).
5. After a live run, the tale JSON still needs `beat.audio` (`kind: "synthetic"`, `provider`, `src`, `durationSec`) and `words[]` from alignment. The script does not measure duration or alignment; do not invent them (CORP-R5.4).
6. End with `ASK tale-auditor`.

## Never

Read `.env` or print the key; run ffmpeg; write `<nn>.opus`; write another tale's folder; set `review` or `narrator`; call the voice natural, native or reviewed; claim a live call happened without the owner's pasted output.
