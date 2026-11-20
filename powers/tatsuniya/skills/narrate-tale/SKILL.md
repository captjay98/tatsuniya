---
name: "narrate-tale"
description: "Run or check the Spitch narration pipeline (scripts/narrate.mjs) for one tale id. Use to plan a run with --dry-run, prove naming and caching with the fake provider, read a manifest, or hand the owner the exact live command. It never makes a live call itself."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Narrate a tale

`scripts/narrate.mjs` is the pipeline; `scripts/tests/narrate.test.mjs` is its test (20 tests on 18 Nov 2026, `node --test`; real-provider output goes to `public/audio/<slug>/`, fake-provider output to `build/narration-fake/<slug>/`). This skill is how an agent uses it without spending money or writing the wrong file. The spec is CORP-R5 and `docs/interfaces.md` section 9.

## What the script does

- Reads `beats[].ha` of one tale (`public/data/tales/<id>.json`, else the mock in `mocks/theater/data/tales/` matched on its `id`). It refuses a file whose `id` differs from the requested id, and a beat whose `audio.src` is under another tale.
- Review-eligible beats: tale status `reviewed` or `complete` with `review.by` and `review.date`, `review.haSha256` still matching `beats[].ha`, and the beat non-empty, free of `...` and NFC. A draft tale is eligible only with `--include-unreviewed` (listening material, SI-36); the manifest then says `ha unreviewed`.
- Voices and size (D17): the provisional pair is `aliyu` (male) and `amina` (female), chosen per tale by `config/voices.json`; the API output is re-encoded to mono 24 kHz at about 28 kbps before it enters a pack. The voice is always `synthetic` and unconfirmed until the owner's ear test.
- Cache key: SHA-256 of `JSON.stringify([text, voice, speed, format])`. A repeat run calls the provider zero times.
- Output: `public/audio/<id>/<nn>.spitch.opus` plus `manifest.json` (label `synthetic`, provider, voice, keys, bytes, SHA-256 of each file, the licence status). The fake provider writes to `build/narration-fake/<id>/` and its bytes are not audio.
- A human `<nn>.opus` (file present, or `beat.audio.kind: "human"`) makes that beat `skipped-human`; the file is never touched.
- Spitch client: `POST https://api.spitch.app/v1/speech` with `{ text, voice, language: "ha", speed, format: "ogg_opus" }`, `Authorization: Bearer $SPITCH_API_KEY`, `X-Data-Retention: false`; at most 3 in flight and 180 estimated TTS seconds per minute; on 429 waits `Retry-After` and retries up to 3 times. Endpoint, header and voice names come from the spike and the originality report and were not re-verified: check Spitch's current docs before the first live run.
- Licence: the licence gate was removed on 17 Nov 2026 by owner decision (D10); the owner pays for the generation and holds the output. There is no licence check to report, and the script no longer reads a licence file (patch 8, applied 18 Nov 2026). In an autopilot run the Spitch balance may be 0: run the fake provider only, record real audio as BLOCKED with the exact owner command, and never present fake bytes as audio.

## Steps for an agent

1. `node scripts/narrate.mjs --tale <id> --dry-run --include-unreviewed`. Paste the plan line.
2. If asked, `node scripts/narrate.mjs --tale <id> --provider fake --include-unreviewed` twice: the second must say `cached`, not `generated`.
3. Read `manifest.json`: label `synthetic`, every key 64 hex, no `failed` entry, no entry over 100 KB without its warning.
4. Live run: not yours. Write `LIVE RUN: BLOCKED (owner input: SPITCH_API_KEY)` and give the owner `node scripts/narrate.mjs --tale <id> --include-unreviewed --voice <name>` (add `--paid-pack` to record the intent in the manifest; it changes no behaviour).
5. After a live run, the tale JSON still needs `beat.audio` (`kind: "spitch"`, `src`, `durationSec`) and `words[]` from alignment. The script does not measure duration or alignment; do not invent them (CORP-R5.4).
6. End with `ASK tale-auditor`.

## Never

Read `.env` or print the key; run ffmpeg; write `<nn>.opus`; write another tale's folder; set `review` or `narrator`; call the voice natural, native or reviewed; claim a live call happened without the owner's pasted output.
