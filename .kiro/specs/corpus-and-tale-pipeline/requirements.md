# Requirements: Corpus and tale pipeline

Ids: `CORP-R<n>`, criteria `CORP-R<n>.<m>`. Source: `docs/build-plan.md` R1, R8.1, design §3 and Group 3, 4 and 8; `docs/decisions.md` D2, D3, D4, D10, D11; `corpus/candidates.json`; `.kiro/steering/tale-pipeline.md`, `orthography-and-provenance.md`; `.kiro/skills/narration-handoff`; `spikes/spitch`. Where this file and the build plan differ, this file wins (see `docs/spec-issues.md`).

## Introduction

This spec turns seven launch tales (and three stretch tales if time remains; D22) of public-domain text from raw OCR into the compiled `public/data/tales/<slug>.json` files and the `index.json` catalogue the app reads, proves they are whole and honestly labelled, and attaches audio (Spitch narration in two configured voices, one female and one male, or a human narration once recorded, and a silent text preview only until a tale's audio exists) without ever overclaiming. The exact JSON shapes live in `docs/interfaces.md` section 1.

## Glossary

- **Candidates**: `corpus/candidates.json` and `corpus/candidates/*.md`, the raw OCR of 30 tales.
- **Clean transcript**: `corpus/clean/<slug>.json`, the proofread print text, paragraph by paragraph, with page numbers (TATSU-SI-2).
- **Golden join**: the `colonial1913` text of a paragraph's beats joined with a single space, paragraphs with a blank line, equals the clean transcript.
- **Beat**: one 1 to 3 sentence unit of a tale (`beats[]`, `n` from 1).
- **Token**: a whitespace-delimited Hausa word of `beat.ha`; `beat.words[i]` carries its `[t0, t1]`.
- **Scene**: one plate (a painted place or dread state) with its optional animation assets; a beat points to one scene by `sceneId`.
- **Pack budget**: the configured numbers in `config/pack.json` (`maxBytes`, `plateTargetBytes`, `clipMaxBytes`, `clipsPerTaleMax`, `clipBytesPerTaleMax`), read by the compiler and the quality gate; never a constant in code (decision D3).
- **Animation asset**: a scene's `layers[]` (parallax planes), `atlas` (sprite frames), `effects[]` (shader or canvas references) or `clips[]` (short video with a poster) (decision D4).
- **Voice map**: `config/voices.json`, the owner-tunable table from a tale (or a character in it) to one of the two narration voices.
- **Tale checklist**: `docs/tales/<slug>.md`, the nine-item record that a tale is finished (CORP-R12).

## Requirements

### CORP-R1: The seven-tale catalogue

_User story: As a reader, I want the shelf to hold exactly the seven promised tales in a sensible order, with the unbuilt stretch tales plainly marked, so that nothing is missing or smuggled in._

1. WHEN the catalogue is built THEN THE SYSTEM SHALL write `public/data/tales/index.json` with one entry for each `launch: "locked"` tale of `corpus/candidates.json`, in build order, which is also the native-review order (`auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`), followed by one entry for each `launch: "stretch"` tale in the stretch order (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`) with `launch: "stretch"` (D22).
2. THE SYSTEM SHALL copy `title`, `source` and `night` for each entry from `corpus/candidates.json` and SHALL NOT accept an override.
3. THE SYSTEM SHALL exclude every `launch: "reserve"` and `launch: null` candidate from the catalogue.
4. THE SYSTEM SHALL produce byte-identical output for the same input (no timestamp, stable key order).
5. IF the locked set in `candidates.json` is not exactly seven tales, or the stretch set is not exactly the three named above, THEN THE SYSTEM SHALL fail the build with exit 1 and name the count.
6. THE SYSTEM SHALL read the facts `candidates.json` does not hold (the build and review order, the free-tier tales `auta-dodo`, `gizo-greedy-birds` and `lion-leopard`, each tale's `fright.level`, `isChant` flags and Hausa title) from one committed file, `corpus/launch.json`, shaped as `iface:launch-config`, and SHALL fail if it names a tale that is not locked.
7. THE SYSTEM SHALL ship all seven launch tales of the catalogue as playable tales, each with its honest label (`Modern Boko draft` until its review record exists), and SHALL NOT replace any launch tale with a card, a stub or a "coming soon" entry (decision D2, TATSU-SI-36 closed); the catalogue build fails if a locked tale has no compiled tale file at release. A stretch tale without a pack is not a replacement: it is listed as "Coming" (honest label, `Coming · Text Preview` where only its text exists), with no Read link, and is never counted as a launch tale (D22).

### CORP-R2: Pre-JSON cleanup

_User story: As a scholar, I want editorial apparatus and OCR noise out of the telling but every word of the telling kept, so that the edition is whole and clean._

1. THE SYSTEM SHALL move Tremearne's comparative apparatus (`In a variant (L.T.H. ...)`, `Dr. Haddon op. cit.`, `Fig. 90.`) out of the English body into `source.editorialNotes`.
2. THE SYSTEM SHALL remove Rattray Ajami-OCR gibberish runs and untranslated chorus fragments from the English prose.
3. THE SYSTEM SHALL strip running page headers, rejoin hyphenated line wraps and remove inline footnote digits, and SHALL preserve intentional comic and dialect spellings (`Fajimata`, `buje`, `yater of Yadi`).
4. THE SYSTEM SHALL replace the provisional age tag (`Age 4+..10+`) with an adult-first `fright.level` (`gentle`, `night`, `full-dark` or `nightmare`, D15) and explicit `contentNotes[]`.
5. THE SYSTEM SHALL cover 100 percent of the main telling's Hausa tokens in `beats[].ha`, with no `...` ellipsis cut and no omitted sentence.
6. THE SYSTEM SHALL compile a tale only from its clean transcript, and SHALL fail if the golden join differs from that transcript by one character.
7. THE SYSTEM SHALL write a per-tale change list (`corpus/clean/<slug>.boko.md`) of every print-to-modern respelling, with the same number of words in the same order except listed word-division fixes.

### CORP-R3: Schema v2 and the review lock

_User story: As a maintainer, I want one tale shape that every tool and screen agrees on, so that a tale cannot silently drift._

1. THE SYSTEM SHALL make every compiled tale conform to `schemaVersion: 2` with the keys `id`, `slug`, `number`, `shortId`, `roman`, `night`, `status`, `title`, `source`, `narrator`, `review`, `contentNotes`, `fright`, `scenes`, `beats`, `hikima`, `prompts`, with the scene keys of CORP-R10, as pinned in `docs/interfaces.md` section 1.1.
2. THE SYSTEM SHALL set `review.haSha256` to the lowercase hex SHA-256 of `beats.map(b => b.ha.trim()).join("\n")` encoded as UTF-8.
3. THE SYSTEM SHALL number beats from 1 with no gap, and SHALL define `fright.dread` as a zero-based array with one entry per beat, `fright.silenceBefore` as a list of one-based beat numbers and each `fright.events[].beat` as a one-based beat number, and SHALL reject the legacy key `fright.shock` in every compiled tale under `public/data/tales/` (replaced by the dread budget of FRIGHT-R8, decision D5); the one legacy instance, `mocks/theater/data/tales/86-auta-da-dodo.json`, which carries `shock` and none of the D3 to D11 scene keys, is accepted only in the validator's `--mock` mode until task 9.1 compiles the real tale.
4. THE SYSTEM SHALL give every beat a `words` array with one `{ w, t0, t1 }` per token of `beat.ha`, in order, with `t0 <= t1` and `t0` not less than the previous `t1`.
5. THE SYSTEM SHALL normalise every Hausa string to Unicode NFC and SHALL keep the hooked letters `ɓ ɗ ƙ ƴ Ɓ Ɗ Ƙ Ƴ` as single code points.
6. THE SYSTEM SHALL restrict `review.status` to the closed list in `docs/interfaces.md` section 1.1 and SHALL accept `reviewed` or `complete` only when `review.by` names a person and `review.date` is set.
7. THE SYSTEM SHALL keep `beat.colonial1913` equal to the proofread print and `beat.ha` as the modern Boko respelling, as Amendment 2 of the contract requires.
8. THE SYSTEM SHALL give every tale of a Rattray collection `source.hasAjami: true` with facing-leaf scan paths, and every Tremearne tale `hasAjami: false`.

### CORP-R4: Honest draft and audio status

_User story: As a reader, I want to know whether a tale's text is reviewed and whether its voice is human, synthetic or absent, so that I am not misled._

1. WHILE `review.needsNativeReview` is `true`, THE SYSTEM SHALL show "Modern Boko draft" in the provenance kicker (see TATSU-R2.1).
2. THE SYSTEM SHALL compute each tale's audio badge from its beats only: "Human narration" when every beat has `audio.kind: "human"`, "Text + synthetic audio (Spitch)" when every beat has `audio.kind: "spitch"`, and "Text preview" otherwise.
3. WHILE a tale has no audio, THE SYSTEM SHALL play a silent text-cadence preview and SHALL NOT play any other tale's clip.
4. THE SYSTEM SHALL give `auta-dodo` the human narration track once recorded, and until then the text-cadence preview.
5. THE SYSTEM SHALL give each of the seven launch tales (and each stretch tale once built) the badge "Text + synthetic audio (Spitch)" once its narration is generated with the voice pair the owner chose in the listening test recorded in `docs/narration/spitch-listening-test.md` (CORP-R11), and SHALL show "Text preview" only for a tale whose audio does not exist yet; a voice scoring under the owner's threshold is replaced, not shipped.

### CORP-R5: Spitch adapter and audio assets

_User story: As a maintainer, I want synthetic narration produced by one small, testable adapter into small files with real word timings, so that audio is cheap and honest._

1. THE SYSTEM SHALL generate synthetic narration only through the `SpeechAdapter` of `docs/interfaces.md` section 9, which calls the Spitch speech and transcription endpoints with a key read from the environment variable `SPITCH_API_KEY` and never from a file in the repository.
2. THE SYSTEM SHALL encode every audio file as mono Opus at 24 to 32 kbps, at most 100 KB per beat.
3. THE SYSTEM SHALL name files `public/audio/<slug>/<nn>.opus` for human narration and `public/audio/<slug>/<nn>.spitch.opus` for synthetic narration, with `<nn>` the beat number padded to two digits.
4. WHEN a beat has audio THEN THE SYSTEM SHALL require the audio duration to be at least `words[last].t1 - 0.05` seconds.
5. THE SYSTEM SHALL set `beat.audio` to `{ src, kind, durationSec, voice? }` with `kind` one of `human` or `spitch`, or to `null`.
6. THE SYSTEM SHALL label a synthetic voice "synthetic voice (Spitch)" and SHALL NOT mix human and synthetic beats in one tale without a visible label.

### CORP-R6: Narration handoff

_User story: As the owner, I want a human narrator's recording to go from raw audio to timed beat files by one written procedure, so that nothing ships without rights or alignment._

1. THE SYSTEM SHALL refuse to publish a human recording until `docs/narration/<slug>.md` records a written agreement (narrator name and credit, dialect, right to publish and sell, payment).
2. THE SYSTEM SHALL split the recording into one file per beat, encode it per CORP-R5.2 and align every word within 150 ms, or ship beat-level timing only and say so.
3. THE SYSTEM SHALL record the aligner tool and version in `docs/narration/<slug>.md`.
4. THE SYSTEM SHALL set the `narrator` block (`name`, `dialect`, `year`) only after the audio passes CORP-R5.4.

### CORP-R7: The verify-tales gate

_User story: As a maintainer or judge, I want one command that fails whenever a tale is malformed, so that a bad tale cannot ship._

1. WHEN `node scripts/verify-tales.mjs` is run THEN THE SYSTEM SHALL check every file matching `public/data/tales/*.json` (except `index.json`) and `mocks/theater/data/tales/*.json`, and exit 0 only if all pass.
2. THE SYSTEM SHALL check schema v2 structure, 100 percent token parity between `beat.words` and `beat.ha`, and the `haSha256` of CORP-R3.2.
3. THE SYSTEM SHALL check the dread budget of FRIGHT-R8 (events within the tale's declared `maxPeaks`, `maxTotalScore` and recovery, the quiet start and close, a declared budget not above the ceiling in `config/fright.json`), every `dread` value in `[0, 1]`, and `silenceBefore` present when a run of `dread > 0.7` is longer than four beats; until the owner applies the hook patch (FRIGHT 0.1) the old hooks stay in force on a write and this compiler check is the stricter one.
4. THE SYSTEM SHALL check audio duration and file ownership per CORP-R5.4 and TATSU-R2.3.
5. THE SYSTEM SHALL check NFC form and that the self-hosted fonts contain the hooked letters.
6. WHEN `--viewport` is passed THEN THE SYSTEM SHALL also run the hotspot bounds check at 360x800 and 1440x900 through Playwright and SHALL otherwise skip it and say so.
7. THE SYSTEM SHALL print one line per failed check with the file and beat, and SHALL exit 1 if any check fails, 2 on a usage or read error.
8. THE SYSTEM SHALL make `node scripts/check-tale-sync.mjs` fail when a tale's inline JS fallback differs from its JSON or the stored hash differs from CORP-R3.2.
9. THE SYSTEM SHALL check the pack budget, the scene rule and the animation assets of CORP-R8 to CORP-R10 for every tale, and SHALL print the configured limit beside each measured size.

### CORP-R8: Scenes as many as the story needs

_User story: As the owner, I want a scene for each place or shift of dread and no more, so that the art follows the story and not a quota._

1. THE SYSTEM SHALL set no fixed cap or floor on the number of scenes per tale and SHALL replace the plan's "4 to 7 plates" and the steering's "3 to 5 scenes" with this rule: one scene per location or dread shift, not one per paragraph or per beat (decision D3).
2. THE SYSTEM SHALL record a guideline of 5 to 9 scenes for a tale and more for a monster tale (`auta-dodo`, `baby-witch-town`, `dodo-magic-door`, `cheated-death`), and SHALL treat a count outside the guideline as a warning printed by `verify-tales`, never as a failure.
3. THE SYSTEM SHALL require every scene to carry `reason`, one of `location`, `dread-shift`, `reveal` or `return`, and SHALL fail a tale in which two consecutive beats name different scenes and the later scene has no `reason`.
4. THE SYSTEM SHALL fail a tale in which a beat names a scene that does not exist, a scene is named by no beat, or the scene count equals the paragraph count of the clean transcript with more than two paragraphs (a scene per paragraph).
5. THE SYSTEM SHALL keep the plate size at 1376x768 (`artSize`) and SHALL fail a scene whose `artSize` differs.

### CORP-R9: Pack budget as configuration

_User story: As the owner, I want the size limit of a tale pack to be a number in a config file, so that I can tune it after measuring real plates without a release._

1. THE SYSTEM SHALL read the pack limits from `config/pack.json` with the keys `maxBytes` (default 8000000, 8 MB per tale pack), `plateTargetBytes` (default 250000 per AVIF or WebP plate), `clipMaxBytes` (default 1000000 per clip), `clipsPerTaleMax` (default 2), `clipBytesPerTaleMax` (default 2000000), `scanMaxBytes` (140000) and `audioBeatMaxBytes` (100000), and SHALL hold no limit as a constant in the compiler, the bundle-budget script or the verifier.
2. THE SYSTEM SHALL fail a tale at the compile step and in the quality gate when the sum of the bytes of its pack files (`public/data/packs.json`) exceeds `maxBytes`, when a plate exceeds `plateTargetBytes`, when a clip exceeds `clipMaxBytes`, or when its clips exceed `clipsPerTaleMax` or `clipBytesPerTaleMax`, naming the file, its size and the configured limit.
3. THE SYSTEM SHALL refuse a config in which a limit is missing, not a positive integer, or `clipBytesPerTaleMax` is above `maxBytes`, and SHALL print the key.
4. THE SYSTEM SHALL record the measured pack size of each finished tale in `docs/tales/<slug>.md` and SHALL treat the defaults as proposals the owner re-tunes after the first tale's real pack is measured (`docs/decisions.md` open point on clips).
5. THE SYSTEM SHALL keep the 200 KB gzipped reader JavaScript budget separate from the pack budget; lazy shader, atlas and clip modules are counted as their own entries by `scripts/bundle-budget.mjs` (TATSU-SI-9).

### CORP-R10: Animation asset types in the schema

_User story: As the compiler and the reader, I want each kind of animation described in the scene so that it can be checked, packed and lazy-loaded, so that the theater can move as much as the story needs without surprising the budget._

1. THE SYSTEM SHALL allow, in each `Scene`, `layers[]` (multi-plane parallax: `role`, `src`, `depth`, `revealInDark`), at most one `atlas` (a sprite sheet of 8 to 24 frames: `src`, `frames`, `cols`, `frameW`, `frameH`, `fps`, `stillFrame`, `revealInLampOnly: true`), `effects[]` (`kind` one of `fog`, `flicker`, `embers`, `soot`, with `ref` naming a shader or canvas module and `params`), and `clips[]` (`src` WebM or AV1, `poster`, `bytes`, `durationSec`, `loop: true`, `maskedByLamp: true`, `beat`), as pinned in `docs/interfaces.md` section 1.1.
2. THE SYSTEM SHALL require every atlas to have a frame count from 8 to 24 and a `stillFrame` for reduced motion, and every clip to have a `poster` image, a container of `webm`, a duration of at most `clipMaxSeconds` (default 6) and no audio track.
3. THE SYSTEM SHALL fail a tale in which an animation asset file is missing from the pack, an `effects[].ref` names no known module, a clip is attached to a beat outside its scene, or a `clips[]` entry lacks `maskedByLamp: true`.
4. THE SYSTEM SHALL allow at most one interactive moment per tale (`fright.interactive`, Seven Stones for `auta-dodo`), and SHALL require a `skipLabel` for it so that `Skip to story` is always present.
5. THE SYSTEM SHALL fail a scene of `baby-witch-town` that is named in FRIGHT-R6.1 if it carries any `atlas` or `clips[]` entry, and SHALL fail any asset flagged `flashes: true` without a recorded flash-rate measurement under three per second.
6. THE SYSTEM SHALL list clips, atlas and effect modules in `packs.json` with their own `kind` (`clip`, `sprite`, `shader`) so that LIB-R6 can lazy-load them and the budget can count them.
7. THE SYSTEM SHALL carry, for each tale, a `fright.events[]` and `fright.budget` per FRIGHT-R8 and an `interactive` value; a tale without a declared budget fails, so that dread is always configured and never defaulted silently.
8. THE SYSTEM SHALL allow in a `Beat` an optional `speaker` (a character name from the tale) used only to choose a voice from the voice map (CORP-R11), and SHALL ignore it for display.

### CORP-R11: Narration voices, two, mapped by configuration

_User story: As the owner and Hausa reviewer, I want one female and one male voice chosen by my own listening, and a table that says who tells what, so that the narration sounds like a storyteller and not a machine reading._

1. THE SYSTEM SHALL use two Spitch voices, narrator-male and narrator-female, provisionally `aliyu` (male) and `amina` (female) (decision D17, 18 Nov 2026, an assumption from Hausa-typical names to be confirmed by the owner's ear): Spitch's `/v1/voices` lists 31 system voices (aliyu, amara, amina, boma, comfort, daniel, ebuka, favour, femi, funmi, haile, hana, hasan, henry, john, jude, justice, kani, kingsley, lina, lucy, ngozi, obinna, remi, sade, segun, tega, tena, tesfaye, ufoma, zainab) and gives no gender field, so the pair stays provisional until the owner's ear test, and SHALL be swappable by changing the two ids in `config/voices.json` without a code change.
2. THE SYSTEM SHALL run the listening test on the candidates `aliyu`, `hasan`, `amina`, `hana` and `zainab` with the protocol in `docs/narration/listening-test.md` (samples of the same Hausa lines for all five: `docs/narration/voice-samples/{aliyu,hasan,amina,hana,zainab}.opus`, generated 18 Nov 2026), the reviewer being Jamal Ibrahim Umar (named in `LICENSE`), and SHALL record the scores, the chosen pair and the date in `docs/narration/spitch-listening-test.md`.
3. THE SYSTEM SHALL read a voice map from `config/voices.json` of the shape `{ voices: { male, female }, default, tales: { <slug>: { voice, characters?: { <name>: voice } } }, encode }` (`docs/interfaces.md` section 1.5) and SHALL fail if a voice named in a tale entry is not one of the two chosen voices, if a tale in the catalogue has no entry or default, or if the file names a tale that is not in the catalogue.
4. THE SYSTEM SHALL pass the voice resolved for each beat (the `speaker` entry, else the tale's `voice`, else `default`) to `scripts/narrate.mjs --voice` (one run per tale voice today; a per-beat voice once the script accepts one, CORP-R11.6), SHALL record the voice in `beat.audio.voice`, and SHALL label the audio "synthetic voice (Spitch)".
5. THE SYSTEM SHALL re-encode every Spitch output before it ships to ogg_opus, mono, 24 kHz, at about 28 kbps (`config/voices.json` `encode`, D17; the API's raw output measured about 141 to 155 kbps on the 18 Nov samples) and SHALL fail a shipped audio file above `audioBeatMaxBytes` or above 32 kbps.
6. THE SYSTEM SHALL use as the default mapping (D17) an alternation by build order: odd-numbered tales male (`auta-dodo`, `lion-leopard`, `water-of-ladi`, `baby-witch-town`, `gizo-hyena-cubs`), even-numbered tales female (`gizo-greedy-birds`, `dodo-magic-door`, `cheated-death`, `goat-hyena`, `gizo-lion`), counted in the D22 build order (seven launch tales, then the stretch tales), because `scripts/narrate.mjs` takes one voice per run and cannot change voice inside a beat; WHEN `scripts/narrate.mjs` accepts a per-beat voice THEN a beat whose whole `ha` is one character's line MAY carry `speaker` and be voiced by `characters[speaker]` (for example the Old Woman's lines in `auta-dodo` in the female voice); the mapping SHALL be changeable per tale and per character without a code change.
7. THE SYSTEM SHALL keep the Spitch key in `SPITCH_API_KEY` only and SHALL show no licence-gate or warning-only text for the output, the gate having been removed by the owner's decision on 17 Nov 2026 (TATSU-SI-54).

### CORP-R12: Seven tales, one at a time, each finished and signed, then the stretch tales

_User story: As the owner, I want every tale built completely, one after another in the build order, so that any prefix of the list is shippable and no tale is half done._

1. THE SYSTEM SHALL build the tales strictly one at a time in this order: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`, then, only if time remains, the stretch tales `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`, and SHALL NOT start a tale before the previous one has its checklist complete.
2. THE SYSTEM SHALL define a tale as finished only when `docs/tales/<slug>.md` records all nine items with evidence: transcript proofread, compile, scenes and plates, creature set, sound design, narration with the two voices, fright config, QA matrix, owner review sign-off.
3. THE SYSTEM SHALL provide `node scripts/check-tale-done.mjs <slug>` that exits 0 only when the nine items are recorded, `verify-tales` passes for that tale, the pack is within the configured budget and the owner sign-off names the reviewer and a date, and exits 1 naming the missing item.
4. THE SYSTEM SHALL keep a tale labelled "Modern Boko draft" until the owner sign-off sets its `review` fields, and SHALL treat that label as honest status and not as a fallback.
5. THE SYSTEM SHALL keep every finished tale shippable on its own: the catalogue, the shelf and the offline pack of a finished tale do not depend on any tale later in the order.
6. THE SYSTEM SHALL record the date, the measured pack size and the QA matrix result (`browser-qa-matrix`) for each finished tale in its checklist file.

### CORP-R13: Plate briefs and art provenance

_User story: As the owner and a judge, I want every plate to say how it was made and who reviewed it, so that the AI-assisted art is honest and every plate has passed a Hausa reader._

1. THE SYSTEM SHALL keep a brief for each tale in `art/briefs/<slug>.md` recording, per plate, the tool, the prompt, the date, the commercial-use terms of the tool and the owner's review result, and SHALL fail a tale whose scene `brief` path does not exist.
2. THE SYSTEM SHALL mark every scene `aiAssisted: true` unless a brief records a hand-made plate, and SHALL show the label "AI-assisted art" wherever a plate appears (TATSU-R2).
3. THE SYSTEM SHALL test the `agy` CLI (`gemini-4-hydrogen-medium`, `--effort medium`) with one plate first, record the real result in `docs/evidence/art/`, and SHALL claim that it produces images only if an image file exists there; otherwise the brief names the other tool used (decision D11).
4. THE SYSTEM SHALL fail a plate with a recorded flag (sacred-text subject, gore, a drawn act listed in FRIGHT-R6.1) and SHALL require the owner's review result before a scene counts as done.
