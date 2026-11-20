# Design: Corpus and tale pipeline

Implements `requirements.md` (CORP-R1 to CORP-R13). Cites TATSU-R1, TATSU-R2, `docs/spec-issues.md` TATSU-SI-2, SI-3, SI-14 to SI-18, `docs/build-plan.md` design §3, `docs/decisions.md` D2, D3, D4, D10, D11.

## Overview

```mermaid
flowchart LR
  RAW[corpus/candidates/*.md] -->|5 cleanup rules + proofread| CLEAN[corpus/clean/slug.json + slug.boko.md]
  CLEAN --> COMP[scripts/compile-tales.mjs]
  CAND[corpus/candidates.json] --> COMP
  COMP --> TALE[public/data/tales/slug.json]
  COMP --> IDX[public/data/tales/index.json]
  TALE --> VT[scripts/verify-tales.mjs]
  SP[SpeechAdapter / human handoff] --> AUD[public/audio/slug/nn.opus]
  AUD --> COMP
```

## Components

- **`scripts/compile-tales.mjs`**: reads one clean transcript plus its candidates entry, splits into beats, computes `words` placeholders (cadence timings until real alignment), the hash, the fright block and `contentNotes`, and writes the tale JSON. Pure functions `splitBeats`, `joinGolden`, `haHash`, `tokenise` live in `src/lib/tale-core.js` so the app and the scripts share them.
- **`scripts/verify-tales.mjs`**: the six-point gate of CORP-R7; `--viewport` calls a Playwright check in `tests/e2e/hotspot-bounds.spec.ts`.
- **`scripts/check-tale-sync.mjs`**: existing; it hashes `b.ha` without `trim()` today (TATSU-SI-3) and is changed to the CORP-R3.2 rule in task 1.7.
- **`SpeechAdapter`**: `speak(text, voice) -> bytes`, `align(bytes, text) -> words[]`; the Spitch implementation reads `SPITCH_API_KEY`; a fake adapter serves tests.
- **`config/pack.json`, `config/voices.json`**: the only places the pack budget and the voice map live; `scripts/lib/pack-config.mjs` and `scripts/lib/voice-map.mjs` load and validate them and are used by the compiler, `verify-tales`, `bundle-budget` and the narration driver.
- **Scene and animation checks** (`scripts/lib/scene-rules.mjs`): `reason` on scene changes, unused or missing scenes, scene-per-paragraph, atlas frame range, clip poster and mask flag, effect refs, no animation in the baby-witch scenes of FRIGHT-R6.1.
- **`scripts/check-tale-done.mjs <slug>`**: reads `docs/tales/<slug>.md` and the compiled tale and reports the first missing item of the nine-item checklist (CORP-R12).
- **`art/briefs/<slug>.md`**: one brief per tale; the compiler checks that each scene's `brief` path exists.
- **Provenance label**: `provenanceLabel(tale)` and `audioBadge(tale)` in the shared module (TATSU design).

## Data models

The authoritative shapes (keys, types, enums) are in `docs/interfaces.md` section 1; this spec does not repeat them. Scenes, animation assets, the fright events and budget and `prompts` are in the same section; a scene carries `reason`, `brief`, `aiAssisted` and optional `layers`, `atlas`, `effects` and `clips`. Notable decisions: `beat.n` is one-based; `fright.dread` is zero-based and aligned to beat order; `silenceBefore` and `shock.beat` are one-based beat numbers; `beat.audio` is an object or `null`; `review.status` is a closed list.

## Correctness properties

- **P1: Catalogue is the locked set, in order, then the stretch set.** For any candidates file with exactly seven locked entries and three stretch entries, `index.json` lists the locked ids in build order, then the stretch ids with `launch: "stretch"`, copies titles, and excludes every other entry; for a locked count other than seven the build fails. Validates: CORP-R1.1, CORP-R1.2, CORP-R1.3, CORP-R1.5, CORP-R1.6.
- **P2: Compile is deterministic.** Compiling the same input twice yields byte-identical files. Validates: CORP-R1.4.
- **P3: Golden join round-trips.** For any generated clean transcript, splitting into beats and joining `colonial1913` per the golden rule returns the transcript exactly; a one-character change to a beat makes the join fail. Validates: CORP-R2.5, CORP-R2.6.
- **P4: Cleanup removes only apparatus.** For any generated source with apparatus and OCR noise inserted around a known telling, cleanup returns the telling unchanged and the removed text appears in `editorialNotes`; preserved spellings (`Fajimata`, `buje`) survive. Validates: CORP-R2.1, CORP-R2.2, CORP-R2.3.
- **P5: Level replaces age.** No compiled tale contains an `age` key; `fright.level` is in the closed list and `contentNotes` is an array. Validates: CORP-R2.4.
- **P6: Hash and parity hold.** For any generated tale, `haSha256` equals the SHA-256 of the trimmed-join, and `words` has one entry per `ha` token in order with non-decreasing times. Validates: CORP-R3.2, CORP-R3.4.
- **P7: Numbering is consistent.** For any tale, beats are numbered 1..N, `dread.length === N`, every `silenceBefore` and `shock.beat` is in `1..N`. Validates: CORP-R3.3.
- **P8: NFC and hooked letters.** Every Hausa string equals its NFC normalisation, and a string typed with a combining hook is rejected. Validates: CORP-R3.5.
- **P9: Review status is gated.** A tale with `review.status` of `reviewed` or `complete` and an empty `review.by` or `review.date` fails; `needsNativeReview: true` with `status: complete` fails. Validates: CORP-R3.6, CORP-R4.1.
- **P10: Two-text rule.** Every beat has non-empty `ha` and `colonial1913` of the same word count within the listed word-division fixes. Validates: CORP-R3.7, CORP-R2.7.
- **P11: Audio badge is derived.** For any beat audio combination, `audioBadge` is "Human narration", "Text + synthetic audio (Spitch)" or "Text preview" exactly per the rule, and never names a voice the beats do not use. Validates: CORP-R4.2, CORP-R4.3, CORP-R5.6.
- **P12: Audio assets obey the budget.** For any generated audio manifest, every file is at most 100 KB, named per the pattern, and its duration is at least `words[last].t1 - 0.05`. Validates: CORP-R5.2, CORP-R5.3, CORP-R5.4, CORP-R5.5.
- **P13: Verify fails on each seeded fault.** For a valid tale and each one-fault mutation (hash, token count, shock count, dread out of range, missing silence, non-NFC, short audio), `verify-tales` exits 1 and names the fault; on the valid tale it exits 0. Validates: CORP-R7.1, CORP-R7.2, CORP-R7.3, CORP-R7.4, CORP-R7.5, CORP-R7.7.
- **P14: Sync check is exact.** Changing any byte of the inline JS fallback or the JSON makes `check-tale-sync` fail. Validates: CORP-R7.8.
- **P15: Scene rule.** For any generated tale, a beat naming a missing scene, a scene named by no beat, a scene change without `reason` and a scene per paragraph (with more than two paragraphs) each fail with the key named, a count outside 5 to 9 only warns, and no count is capped. Validates: CORP-R8.1, CORP-R8.2, CORP-R8.3, CORP-R8.4, CORP-R8.5.
- **P16: Pack budget is configuration.** For any `config/pack.json` and generated pack manifest, the verdict follows the configured numbers exactly (a limit changed in config changes the verdict with no code change), a missing, non-integer or inconsistent key is refused naming the key, and each failure prints the file, its size and the limit. Validates: CORP-R9.1, CORP-R9.2, CORP-R9.3, CORP-R9.5.
- **P17: Animation assets are checked.** For any generated scene, an atlas outside 8 to 24 frames or without `stillFrame`, a clip without poster, without `maskedByLamp`, with audio or over `clipMaxSeconds`, an unknown effect ref, a missing asset file, a second interactive moment or an interactive moment without `skipLabel` fails; a valid scene passes. Validates: CORP-R10.1, CORP-R10.2, CORP-R10.3, CORP-R10.4, CORP-R10.6.
- **P18: Baby-witch scenes stay still and flashes are measured.** For `baby-witch-town`, an atlas or clip on a scene named in FRIGHT-R6.1 fails, and an asset flagged `flashes` without a recorded rate under three per second fails. Validates: CORP-R10.5.
- **P19: Dread is always declared.** A tale with no `fright.events` or `fright.budget`, or with the legacy `fright.shock`, fails; `speaker` never changes the displayed text. Validates: CORP-R10.7, CORP-R10.8, CORP-R3.3.
- **P20: Voice map is closed.** For any voice map, a voice outside the chosen pair, a catalogue tale with no entry and no default, or an entry for a tale not in the catalogue fails; resolution order is speaker, tale voice, default; the voice reaches `--voice` and `beat.audio.voice`; the default map alternates by build order (odd male, even female, D17); a shipped audio file over `audioBeatMaxBytes` or above 32 kbps fails. Validates: CORP-R11.3, CORP-R11.4, CORP-R11.5, CORP-R11.6.
- **P21: A tale is done only when its checklist is.** For any checklist file with one item removed, a missing sign-off name or date, a failing `verify-tales` or an over-budget pack, `check-tale-done` exits 1 naming the first gap; with all nine items it exits 0; a tale cannot be checked done before its predecessor in the order. Validates: CORP-R12.1, CORP-R12.2, CORP-R12.3, CORP-R12.5, CORP-R12.6.
- **P22: All seven at release, none replaced.** The catalogue build for a release fails if any locked tale has no compiled file, and no launch catalogue entry is a card or stub (a stretch entry is a labelled "Coming" entry, not a replacement); a `Modern Boko draft` tale stays labelled until its review fields are set. Validates: CORP-R1.7, CORP-R12.4.
- **P23: Art provenance is complete.** For any tale, every scene's `brief` path exists, `aiAssisted` is set unless a brief says otherwise, a flagged plate fails, and a claim that `agy` produces images fails unless an image file exists in `docs/evidence/art/`. Validates: CORP-R13.1, CORP-R13.2, CORP-R13.3, CORP-R13.4.

## Error handling

- Compile fails before writing anything if a clean transcript, a candidates entry or a scan path is missing (exit 1, names the file).
- `SpeechAdapter` errors (HTTP status, empty body) are raised with the status and the first 300 characters of the body and never include the key.
- A pack over budget, a missing animation asset or a missing brief fails the compile of that tale only and names the file and the limit from config; the other tales still compile.
- A voice-map error stops narration before any Spitch call, so no credit is spent on a bad mapping.
- A missing alignment is recorded as beat-level timing (`words` evenly spaced) with `alignment: "cadence"`; CORP-R6.2 requires saying so.

## Testing strategy

Property tests for P1 to P23 use a pinned property library or the seeded generators of `tests/support/gen.ts`. Fixtures: `tests/fixtures/corpus/` (a toy two-paragraph transcript, an apparatus-laden source, a clean mock candidates file). `verify-tales` is run against the real mock tale in every test run. The Spitch adapter is tested against a fake; one recorded live run is kept as a result file.
