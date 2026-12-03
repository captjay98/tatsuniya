# Tatsuniya interfaces

The human-readable index of every boundary in Tatsuniya: what crosses it, its exact shape, what can go wrong, who owns it and which spec task builds or pins it. Written 17 Nov 2026 from `.kiro/specs/*`, `.kiro/steering/*`, `docs/build-plan.md`, `docs/product-and-architecture-plan.md`, `contract/stage-contract.json`, `mocks/theater/` (including `data/tales/86-auta-da-dodo.json`), `mocks/monster-compare/`, `scripts/*.mjs`, `.kiro/hooks/*` and `spikes/spitch/`. The spec that governs this file is `.kiro/specs/interfaces/` (ids `IFACE-R*`). Where a shape here differs from an older line of the build plan, the spec line is the newer reading and the reason is in `docs/spec-issues.md` (TATSU-SI-n).

Nothing here is a measurement. A shape marked **Assumption** is the one the specs use until the owner or a spike changes it; a library API not yet checked against current docs is marked `(verify with Context7)`. Application code does not exist yet (`src/` is absent), so "current code" below means the mock, the scripts and the hooks that exist today.

## How to read this file

- **Owner**: the spec whose requirement the interface serves (`tatsuniya` TATSU, `corpus-and-tale-pipeline` CORP, `reader-engine` READ, `fright-engine` FRIGHT, `library-offline-pwa` LIB, `class-packet-and-exam-mode` PACK, `judges-tour-and-pricing` JUDGE, `deploy` DEPLOY, `interfaces` IFACE). Task ids are written `<SPEC> <n.m>`, as in `docs/traceability.md`.
- **Drift control**: the fenced blocks tagged `<!-- iface:... -->` are parsed by `scripts/verify-interfaces.mjs` (`IFACE 1.1`) and compared with the code and data by the pin tasks named in each section. Change the block and the code together or the gate fails.
- **Secrets**: only environment variable names appear here, never values.
- **Status of each shape**: `exists` (a file or script in the repository today), `mock` (exists only in `mocks/`), `new` (to be built).

## 0. Boundary map

```mermaid
flowchart LR
  CAND[corpus/candidates.json + clean transcripts] -- "1.4 / 11 compile-tales" --> TALE[tale JSON v2 + index.json 1.1 / 1.2]
  TALE -- "1.1" --> VT[verify-tales 11]
  SPITCH[Spitch API] -- "9 SpeechAdapter" --> AUD[audio files 9.2]
  HUMAN[narrator recording] -- "12 handoff" --> AUD
  TALE & AUD -- "7.2 pack" --> CACHE[(Cache Storage)]
  SW[service worker 7.1] --> CACHE
  ROUTES[routes 6.1] -- "mountStage 3.1" --> ENGINE[stage engine]
  ENGINE -- "events 4" --> ROUTES
  ENGINE --> STORES[(IndexedDB stores 8)]
  ROUTES -- "6.2 POST" --> SERVER[server functions]
  SERVER -- "13 DeployTarget" --> HOST[(host: store + limiter)]
  HOOKS[.kiro hooks 10] -. "PreToolUse stdin/exit" .-> AGENTS[agents + tools]
  MCP[dev MCP 14] -. dev only .-> AGENTS
```

---

## 1. Tale data

### 1.1 Tale JSON, schema v2

Owner: `corpus-and-tale-pipeline`. Status: `mock` (`mocks/theater/data/tales/86-auta-da-dodo.json` is the one instance), `new` for the compiled set; the mock instance predates decisions D3 to D11 (it carries the legacy `fright.shock` and no scene `reason`, `brief`, `events` or `budget`), so it validates only in the validator's `--mock` mode. Pinned by `CORP 1.2`, `CORP 1.3`, `CORP 1.4`, `CORP 1.5`, `CORP 1.6`, `CORP 6.1` and `IFACE 2.1`. Changed on 17 Nov 2026 by owner decisions D3 (scenes and pack budget), D4 (animation assets), D5 (dread budget replaces `fright.shock`), D10 (voices) and D11 (plate briefs): the keys marked `(D3)` to `(D11)` below. The mock instance is the reference for every key marked `(mock)`; keys marked `(added)` are decided here and not yet in the mock.

<!-- iface:tale-v2 -->
```
Tale {
  schemaVersion: 2                              // literal
  id: string                                    // equals slug, [a-z0-9-]+
  slug: string
  number: integer                               // story number in its collection (86 for auta-dodo)
  shortId: string                               // String(number)
  roman: string                                 // "LXXXVI"
  night: 1 | 2 | 3                              // shelf tier: Dusk, Evening, Late Night (equals candidates.json night)
  status: ReviewStatus                          // mirrors review.status
  title: { ha: string, en: string }             // en from candidates.json; ha from the clean transcript
  source: {
    collection: "rattray-1913" | "tremearne-1913-1914"
    work: string
    author: string
    collectorTranslator: string
    year: integer                               // 1913
    hausaYear?: integer                         // 1914, Tremearne only
    volume?: 1 | 2                              // Rattray only
    story: integer
    pages: string                               // "EN pp. 408-410 · HA p. 151"
    hasAjami: boolean                           // true for the four Rattray tales of the catalogue (three launch, one stretch), false for Tremearne
    scans: { primary: url, hausa: url }         // archive.org only
    editorialNotes: string[]                    // (added) variant appendices moved out of the telling
  }
  narrator: { name: string, dialect: "Kano" | null, year: integer }   // null when the source states no dialect (owner decision, 24 Nov 2026)
  review: {
    status: ReviewStatus
    by: string | null                           // person, required for reviewed | complete
    date: string | null                         // YYYY-MM-DD, required for reviewed | complete
    haSha256: string                            // /^[0-9a-f]{64}$/, sha256(beats.map(b => b.ha.trim()).join("\n"))
    needsNativeReview: boolean
    linguistToneReviewed: boolean
    note: string
  }
  contentNotes: string[]
  fright: {
    level: "gentle" | "night" | "full-dark" | "nightmare"   // (D5, D15) "nightmare" is the top level: English "Nightmare", Hausa "tsoro", label "Nightmare (tsoro)"; the Hausa word is pending the Hausa reviewer's glance (not blocking), the id is fixed
    dread: number[]                             // zero-based, length === beats.length, each in [0, 1]
    silenceBefore: integer[]                    // one-based beat numbers
    interactive: "seven-stones" | null          // at most one interactive moment per tale (D4e)
    interactiveSkipLabel?: { ha: string, en: string }   // (D4) required when interactive is not null ("Skip to story")
    events: FrightEvent[]                       // (D5) the scored scare events, replaces the legacy `shock`; the key `shock` is rejected
    budget: DreadBudget                         // (D5) per tale, clamped by config/fright.json
  }
  scenes: { [sceneId: string]: Scene }
  beats: Beat[]                                 // n = 1..N, no gaps
  hikima: { ha: string, en: string, provenance: string }
  prompts: string[]                             // (added) 0 or 3 comprehension prompts for the class packet
}

ReviewStatus = "retelling-draft" | "proofread" | "reviewed" | "complete"      // Assumption (TATSU-SI-21)

FrightEvent { beat: integer, kind: "sound" | "lamp" | "text" | "creature" | "clip" | "haptic", score: 1 | 2 | 3 | 4 | 5 }   // beat is one-based (FRIGHT-R8.1)
DreadBudget { peakThreshold: integer, maxPeaks: integer, maxTotalScore: integer, minRecoverySeconds: number, maxVibrationPulses: integer }
                                                // D19 starting values 4, 1 (3 for the monster tales), 8 (18), 8, 2; owner-tunable per tale; maxPeaks, maxTotalScore and maxVibrationPulses never above the ceilings of config/fright.json, peakThreshold and minRecoverySeconds never below them (a tale may be stricter, never looser)

Scene {
  id: string, label: string, src: string        // relative path to the plate (AVIF, WebP fallback)
  artSize: { w: 1376, h: 768 }                  // the plate size is fixed (CORP-R8.5)
  reason: "location" | "dread-shift" | "reveal" | "return"   // (D3) why this scene exists; required where consecutive beats change scene
  brief: string                                 // (D11) path "art/briefs/<slug>.md"
  aiAssisted: boolean                           // (D11) shown as "AI-assisted art"
  layers: Layer[]                               // (D4a) multi-plane parallax
  atlas?: Atlas                                 // (D4b) at most one creature sprite sequence per scene
  effects?: Effect[]                            // (D4c) shader or canvas effects
  clips?: Clip[]                                // (D4d) short video, at most config.clipsPerTaleMax per tale
  alt: string
}
Layer { role: "bg" | "mid" | "mid-threat" | "fg", src?: string, id?: string, depth: number, revealInDark?: boolean, transform?: { dx: number, dy: number, scale: number, ox: number, oy: number } }
                                                // transform (3 Dec 2026): plate pixels in the 1376x768 canvas; scale about (ox, oy), then move by (dx, dy)
Atlas { src: string, frames: integer, cols: integer, frameW: integer, frameH: integer, fps: number, stillFrame: integer, revealInLampOnly: true }
                                                // frames in 8..24; stillFrame is the one shown under Reduced Motion
Effect { kind: "fog" | "flicker" | "embers" | "soot", ref: string, params?: { [k: string]: number } }   // ref names a known lazy module
Clip { src: string, poster: string, bytes: integer, durationSec: number, loop: true, maskedByLamp: true, beat: integer, flashes?: boolean, flashRatePerSec?: number, flashMs?: number }   // flashMs: one flash, at most 150 ms (FRIGHT-R5.3)
                                                // WebM (AV1 or VP9), no audio track, durationSec <= config.clipMaxSeconds, bytes <= config.clipMaxBytes

Beat {
  n: integer, sceneId: string
  speaker?: string                              // (D10) character name; chooses a voice from config/voices.json, never displayed
  artFocus: [number, number], artZoom: number   // focus in [0,1]^2, zoom >= 1
  monster: boolean, interactive?: "seven-stones", isChant: boolean, isHikima: boolean
  ha: string                                    // modern Kano Boko, leads
  colonial1913: string                          // the proofread print, beside it
  en: string
  sourcePage: string                            // "HA p. 151 · EN p. 409"
  sourceSpread: {
    ajamiImg: string, textImg: string,          // left and right leaf (left is the Roman Hausa leaf for Tremearne: TATSU-SI-16)
    leftCaption: string, rightCaption: string,
    ajamiBox: Box, textBox: Box                 // percentages
  }
  audio: BeatAudio | null
  words: { w: string, t0: number, t1: number }[]            // one per token of ha
  notes: { w: string, pos: string, gloss: string, diff1913: string }[]
  hotspots: Hotspot[]
}
Box { left: number, top: number, width: number, height: number }
Hotspot { id: string, x: number, y: number, r: number, monster?: boolean, label: { ha: string, en: string }, note: string }   // x, y, r in [0,1]
BeatAudio { src: string, kind: "human" | "synthetic" | "spitch", durationSec: number, voice?: string, provider?: string }   // (added) src starts "audio/<slug>/"; voice is one of the two chosen voices (D10); provider (e.g. "gemini") is set for synthetic audio so the label can say "synthetic voice (AI)"; "spitch" is the legacy kind (9.2). The stage receives src as a "/"-rooted URL string (stageTale in src/stage/stage.js)
```

Errors: a tale that fails this shape is rejected by `verify-tales` (exit 1, one line per fault with file and beat) and by `mountStage` (`InvalidTale`, 4.2). Invariants checked beyond shape: `words.length` equals the token count of `ha`; `haSha256` matches; hooked letters present and NFC; no `age` key; no `fright.shock` key; no `...` in `ha`; every beat names an existing scene and every scene is named by a beat (`CORP-R8`); the events respect the budget (`FRIGHT-R8`); every animation asset exists in the pack and passes `CORP-R10`; the pack is within `config/pack.json` (`CORP-R9`). No fixed number of scenes: a scene per location or dread shift, guideline 5 to 9 and more for monster tales, outside it only a warning.

### 1.2 Compiled catalogue, `public/data/tales/index.json`

Owner: `corpus-and-tale-pipeline`. Status: `new`. Pinned by `CORP 3.3`, `IFACE 2.2`. Deterministic: no timestamp, keys in the order shown, entries in build order (the seven launch tales, which is also the native-review order), then the stretch tales in the stretch order (D22).

<!-- iface:tale-index -->
```
Index {
  schemaVersion: 2
  tales: IndexEntry[]                           // the seven launch tales in build order, then the three stretch tales (D22)
}
IndexEntry {
  id: string, slug: string, number: integer, roman: string
  night: 1 | 2 | 3
  title: { ha: string, en: string }
  source: { collection: string, story: integer }
  frightLevel: "gentle" | "night" | "full-dark"
  status: ReviewStatus
  audioBadge: "Human narration" | "Text + synthetic audio (Spitch)" | "Text + synthetic audio (AI)" | "Text preview"   // Gemini only when every beat's audio.provider is "gemini"
  provenanceLabel: string                       // "Modern Boko draft" while needsNativeReview
  launch: "locked" | "stretch"                  // from candidates.json; a stretch entry is shown as "Coming", has no Read link and packBytes 0 until built (D22)
  order: integer                                // 1 to 7 launch build order, 8 to 10 stretch order
  free: boolean                                 // from corpus/launch.json: auta-dodo, gizo-greedy-birds, lion-leopard (plan 3C); a marker only, nothing is locked (TATSU-SI-6)
  minutes: integer                              // from candidates.json
  contentNotes: string[]
  packBytes: integer                            // sum of the files of 7.2
}
```

Errors: locked count other than seven, a stretch set other than `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`, a reserve or `null` launch entry, or a title that differs from `candidates.json` makes `compile-tales` exit 1.

### 1.3 `corpus/candidates.json` fields used

Owner: `corpus-and-tale-pipeline`. Status: `exists` (30 entries; `launch` has seven `locked`, three `stretch`, two `reserve`, D22). Pinned by `IFACE 2.2`.

<!-- iface:candidates -->
```
Candidate { id, title (English), cast, source, archive (url), english_words, hausa_words, hausa_extracted,
            flags: string[], kind, night: 1|2|3, age (provisional, never shipped), lesson, minutes,
            launch: "locked" | "stretch" | "reserve" | null }
Used by the pipeline: id, title, source, archive, night, minutes, flags (seed for contentNotes), launch.
Never used: age. Not present today: free, fright level, Hausa title, isChant (TATSU-SI-5, SI-6, SI-28); they come from corpus/launch.json below.
```

<!-- iface:launch-config -->
```
corpus/launch.json (new, committed) {
  reviewOrder: string[]                         // the seven launch slugs, build order = native-review order (D22)
  stretchOrder: string[]                        // goat-hyena, gizo-hyena-cubs, gizo-lion
  free: string[]                                // auta-dodo, gizo-greedy-birds, lion-leopard
  tales: { [slug]: { frightLevel: "gentle"|"night"|"full-dark", isChant?: boolean, title: { ha: string } } }
}
Rule: every reviewOrder slug has launch "locked" in candidates.json and every locked slug appears exactly once; every stretchOrder slug has launch "stretch"; otherwise compile-tales exits 1.
```

### 1.4 Clean transcript, `corpus/clean/<slug>.json`

Owner: `corpus-and-tale-pipeline`. Status: `exists` (`corpus/clean/auta-dodo.json` is written, agent-checked; it differs from this block in places pinned by `IFACE 2.2`, see `docs/spec-issues.md`). Pinned by `CORP 1.1`, `CORP 3.2`.

<!-- iface:clean-transcript -->
```
CleanTranscript {
  slug: string
  paragraphs: { n: integer, page: string, colonial1913: string, en: string,
                proofread: { by: string, date: string, against: "scan page ref" } }[]
  editorialNotes: string[]
}
Boko change list (corpus/clean/<slug>.boko.md): one line per beat, "print form -> modern form".
```

Change-list forms (all `;`-separated on a beat's line; an unknown form throws, an item that matches no word throws):
- `print -> modern`: every word whose core (the word without edge punctuation) is `print` takes `modern`; its edge punctuation stays.
- `print -> ∅`: delete that word (a printed footnote marker); its sentence punctuation closes up.
- `=token -> modern` (owner ruling 26 Nov 2026): exact-token form. `token` is the print token with its edge punctuation, e.g. `=Lādi. -> Ladi` or `=che. -> ce`; the whole token is replaced, so a stray printed mark can be dropped. An exact item wins over a core item for the same token.
- `print#N -> modern` (also `=token#N`): occurrence selector; only the N-th matching word of the beat changes (N from 1).
- `@tidy`: per-beat directive. After the other items, close spaces before `? ! ; : , .` and drop a hyphen left dangling at the end of a word before a space (`Tana- ham ! ham !` becomes `Tana ham! ham!`). Only listed beats are touched. `@tidy` is the only directive.
Pinned by `tests/unit/BokoEditorialSyntaxTest.ts`.

Errors: `compile-tales` exits 1 and names the missing file or the paragraph without a `proofread` record.

Alignment map, `corpus/align/<slug>.json` (owner decision D36, 24 Nov 2026; optional; lives outside `corpus/clean/`; indexes only, no text). For a paragraph with more than 3 Hausa sentences whose English has a different sentence count, it pairs the sentences beat by beat. Sentences are split by the compiler's own rule (`sentences()` in `src/lib/compile-tale.js`) and indexed from 0.

```
AlignmentMap {
  slug: string                                   // must equal the tale id
  note?: string
  paragraphs: { "<n>": { ha: number[], en: number[] }[]          // one entry per beat
                      | { enPageBreak?: number, haPageBreak?: number, beats: { ha: number[], en: number[] }[] } }   // key = paragraph n
}
```

Page break: `enPageBreak` is the EN sentence index in which the printed page turns (read from the scan or the clean file's page records; never guessed). It needs a paragraph on exactly two EN pages. A beat whose EN sentences all come after it is labelled with the last page, all before it with the first, and one that includes it with both (`EN pp. a-b`). Without it every beat of the paragraph carries the paragraph's page. `haPageBreak` (added 25 Nov 2026, see `docs/spec-issues.md`) is the same for the HA sentence index and a paragraph on exactly two HA pages (`HA pp. a-b`); each language is labelled independently. The clean files may write a range as `p. 88 to p. 89`; the compiler reads it as well as `pp. 88-89`. `sourceSpread` images and captions (`ajamiImg`, `textImg`, `leftCaption`, `rightCaption`) are generated from the beat's page data and rewritten on every compile; the measured boxes are kept.

`ha` spacing: the compiler drops a space after an opening quotation mark (print spacing) when it builds `ha`; `colonial1913` keeps the print. This rule is in the compiler (`STRAY_OPEN_QUOTE`), not in a change list.

`compile-tales --check` and write: compiler-owned fields are `colonial1913`, `en`, `ha`, `sourcePage` and `n` of every beat (so beat count and order) and every top-level field except `scenes` and `fright`. The rest (`scenes`, `fright`, and per beat `sceneId`, `artFocus`, `artZoom`, `monster`, `interactive`, `sourceSpread`, `audio`, `words`, `notes`, `hotspots`) is enrichment: kept from the file on disk when the compiler writes (`words` are regenerated when that beat's `ha` changed) and left out of `--check`. `verify-tales` checks the enrichment.

Rules: used only for the listed paragraphs; an unlisted paragraph with a count mismatch still fails as before. Across a paragraph's beats the `ha` indexes, in order, are exactly 0..H-1 and the `en` indexes exactly 0..E-1 (nothing dropped, repeated or reordered); each beat has 1 to 3 `ha` and at least 1 `en`. Errors: a wrong slug, an unknown paragraph, bad JSON or a faulty map makes `compile-tales` exit 1 with a message starting "alignment map". Pinned by `scripts/tests/compile-tales.test.mjs`.

### 1.5 Config files (D3, D5, D10, D15 to D19)

Owner: `corpus-and-tale-pipeline` (`pack.json`, `voices.json`) and `fright-engine` (`fright.json`). Status: `new`. Pinned by `CORP 5.2`, `CORP 7.1`, `FRIGHT 1.6` and `IFACE 12.1`. A limit is a number in one of these files and never a constant in code; changing a number changes behaviour with no release.

<!-- iface:config -->
```
config/pack.json {                                 // read by compile-tales, verify-tales, bundle-budget, the pack manager
  maxBytes: 8000000,            // one tale pack (default 8 MB, D3)
  plateTargetBytes: 250000,     // one AVIF or WebP plate (default 250 KB, D3)
  clipMaxBytes: 1000000,        // one video clip (proposal)
  clipsPerTaleMax: 2,           // proposal, monster tales only
  clipBytesPerTaleMax: 2000000, // total clip bytes per tale (proposal)
  clipMaxSeconds: 6,
  scanMaxBytes: 140000,
  audioBeatMaxBytes: 100000,
  lazyAheadBeats: 2             // lazy animation files are fetched this many beats ahead
}
config/fright.json {                               // read by the compiler and the stage
  maxIntensity: 1,              // [0, 1]; the reader may only lower it
  levelThresholds: { nightmare: 0.9, fulldark: 0.5, night: 0.2 },   // below night only Gentle remains (D19 starting values)
  ceilings: { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 },   // D19 starting values
  levelScoreCap: { gentle: 0, night: 3, fulldark: 4, nightmare: 5 },   // highest scare score each level lets through (FRIGHT-R9.2)
  firstRunLevel: "night",       // D16 (closes TATSU-SI-24): the first-ever open starts at the lower of this and the tale's level; owner-changeable
  idleSweepSeconds: 4, lampOutMs: 2500, maxDroppedWords: 3, ambientFloor: 0.18,
  silenceMs: 900, narrowDread: 0.7, creepDread: 0.5, creepBaseRate: 0.025, creepUnlitFactor: 1.35, creepLitBackoff: 4,   // lamp and creep tuning
  quietStartShare: 0.2, recoveryBeats: 2, fastReadingWps: 4,
  heartbeat: { minBpm: 50, maxBpm: 140 },
  topLevelEnabled: true         // false hides Nightmare everywhere (D15)
}
config/reader.json {                               // read by the reader layout (READ-R19); shares of the viewport height
  plateShare: { reading: 0.4, listening: 0.5, immersive: 0.5 },
  chromeShare: 0.5, textBlockShare: 0.45, ambientFloor: 0.05, idleSweepSeconds: 4,
  phone: { maxWidth: 480, headerHeight: 48, provenanceHeight: 24, playerBarHeight: 56, targetMin: 44 }
}
config/voices.json {                               // read by scripts/narrate.mjs; the one place that maps providers, voices, roles and tales (D17, D26, D30, D32; TATSU-SI-61)
  providers: ["gemini", "spitch", "fake"],         // order = fallback order; the first is the default provider (D26). --provider overrides. fake is for tests only
  gemini: { model: "gemini-3.8-flash-tts", voices: { male: "voice_qeanv3czt2hb", female: "voice_zv4j2l3z45uf", dodo: "voice_bm03xb340plq" }, style: string, usdPerSecond: 0.000225 }   // ids are the three D30 Voice Design ids; usdPerSecond is a secondary-source estimate (25 tokens/s at $9.00 per 1M audio tokens), unverified
  spitch: { voices: { male: "aliyu", female: "amina" }, usdPerSecond: 0.0014 },   // fallback (D17 pair, provisional)
  default: "male",
  tales: { [slug]: { voice: "female" | "male", characters?: { [name]: "dodo" | "female" | "male" } } },   // characters: per-character voices need multiSpeakerVoiceConfig (Gemini only); narrate.mjs does not yet send them
  encode: { format: "ogg_opus", channels: 1, sampleRateHz: 24000, bitrateKbps: 28 }   // D17 shipping target
}
Default tales map (D17, order per D22): alternation by build order, odd-numbered tales male, even-numbered female.
  male:   1 auta-dodo, 3 lion-leopard, 5 water-of-ladi, 7 baby-witch-town, 9 gizo-hyena-cubs
  female: 2 gizo-greedy-birds, 4 dodo-magic-door, 6 cheated-death, 8 goat-hyena, 10 gizo-lion
Why alternation and not per-character voices by default: scripts/narrate.mjs takes one --voice per run and sends one text per beat, so a voice cannot change inside a beat. The map and Beat.speaker support per-character voices at BEAT granularity (a beat whose whole `ha` is one character's line, for example the Old Woman's in auta-dodo, may carry `speaker` and be voiced by the other voice) once narrate.mjs accepts a per-beat voice (corpus task 7.5). Until then each tale uses its tale voice for every beat. A mid-beat voice change is not supported.
Resolution for a beat: beat.speaker -> tales[slug].characters[speaker] -> tales[slug].voice -> default
Values written here are proposals until the owner has played the tales; the tuned values are recorded in docs/decisions.md (FRIGHT-R8.7)
```

---

## 2. Stage contract and DOM and token contract

Owner: `reader-engine`. Status: `exists` (`contract/stage-contract.json`, `scripts/make-contract.mjs`). Pinned by `READ 2.1`, `READ 2.2`, `TATSU 1.6`, `IFACE 3.1`.

<!-- iface:stage-contract -->
```
contract/stage-contract.json {
  version: 1, readerDir: "mocks/theater", lockedAt: "YYYY-MM-DD", rule: string,
  tokens: ["--soot","--lamp","--lx","--ly","--creep","--dawn"],
  ids: string[],                // 102 today (sorted); never remove or rename one
  amendments: Amendment[]
}
Amendment { id, date, approvedBy, reason, retiredIds?, keptIds?, restoredIds?, supersedes? }
Current state: amendment 1 retired six ids; amendment 2 (2026-11-15) restored them. Both ids lists below are required in the DOM.
Required restored ids: sub-boko, sub-boko-wrap, src-colonial-line, src-modern-line, src-corpus-note, note-pop-diff
Required kept ids: src-ajami-box, src-ajami-img
Forbidden in the reader stage: chk-ajami, sub-ajami-wrap (Option B)
Additions required by the specs (not yet in the contract or the mock): threshold-gate, player-bar
```

Token rules: each of the six tokens is declared once, on `:root`, in `src/styles/tokens.css` and `mocks/theater/motion-theater.css`. `--soot: #09070a`, `--lamp: #f2a83b`, `--lx: 50%`, `--ly: 44%`, `--creep: 0`, `--dawn: 0` are the defaults. Font sizes, spacing and colours are not part of the contract. Changing the contract needs the owner's approval recorded under `amendments`.

Errors: `make-contract.mjs` throws if a token is defined other than once. The READ contract test fails on a missing id or a token declared twice.

Notes: the stage DOM landmarks (not an exhaustive id list) are `#theater-shell > #stage-viewport > #parallax-rig > #plane-bg, #plane-mid, #hotspot-plane`, `#shadow-canvas`, `#plane-fg`, `#fitila-veil`, `#stage-cue`, then `#judge-drawer` and `#stage-hud` (`#story-kicker`, `#audio-badge`, `#stones-bar`, captions, bottom bar) and the dialogs of `docs/ui/screens.md`.

---

## 3. Reader engine public API

Owner: `reader-engine`. Status: `new` (the mock's `motion-theater.js` is the behaviour baseline). Pinned by `READ 4.1`, `READ 5.1` (density), `FRIGHT 1.6` (intensity) and `IFACE 4.1`.

### 3.1 `mountStage`

<!-- iface:mount-stage -->
```
mountStage(el: HTMLElement, tale: Tale, settings: Settings) -> StageHandle

StageHandle {
  destroy(): void
  goTo(beatIndex: integer): void               // zero-based
  play(): Promise<void>
  pause(): void
  setSettings(patch: Partial<Settings>): void
  on(event: StageEvent["type"], fn): () => void   // returns an unsubscribe
}

Settings {
  frightMode: "gentle" | "night" | "fulldark" | "nightmare"   // reader's choice; capped by tale.fright.level and by maxIntensity (D5)
  density: "reading" | "listening" | "immersive"           // (D6) reading density; "listening" is Listen mode; default listening for night and above, reading for gentle
  intensityCap: number                          // (D5) [0, 1], the reader's own lowering of config maxIntensity; never above it
  vibration: boolean                            // (D5) off until switched on; ignored in Gentle and under reduced motion
  reducedMotion: boolean                        // app switch OR media query
  speed: 0.75 | 1 | 1.15
  loop: boolean
  showEnglish: boolean
  exam: boolean
  sound: boolean                                // never starts before a user gesture
  firstRunDone: boolean                         // (D7) false on a new device: the first run starts at config firstRunLevel
  clock: () => Date                             // injectable, for the gate and tests
  initial?: { beatIdx: integer, stonesThrown?: integer }
}

Errors thrown synchronously:
  StageAlreadyMounted   // el already has a live stage
  InvalidTale           // { key: string }  first failing key of the schema
```

Defaults (D16, 18 Nov 2026, closes TATSU-SI-24; FRIGHT-R9.5, READ-R13): the first-ever open on a device starts at `night` (config key `firstRunLevel`), or at the tale's own level if that is lower; after the first tale `frightMode` starts as the tale's own `fright.level` (`full-dark` becomes `fulldark`, `nightmare` stays `nightmare`) and is capped by it and by `maxIntensity` (FRIGHT-R9.3). Reduced Motion on forces the effective mode to `gentle`. `reducedMotion` defaults to the media query. `sound` defaults to `false` and never starts before a user gesture.

---

## 4. Reader engine events

Owner: `reader-engine` and `fright-engine`. Status: `new`. Pinned by `READ 4.1`, `FRIGHT 2.2`; the D4 to D7 events are pinned by `READ 5.1`, `READ 8.1` and `FRIGHT 2.2`.

<!-- iface:events -->
```
StageEvent =
  | { type: "ready" }
  | { type: "gate", answer: "tsinke" | "call" | "skip" }
  | { type: "beat", index: integer, n: integer }                  // fires on every beat change
  | { type: "play" } | { type: "pause" } | { type: "ended" }
  | { type: "word", beat: integer, index: integer, w: string }    // tap on an annotated token
  | { type: "save-word", word: SavedWord }
  | { type: "bookmark", beat: integer, on: boolean }
  | { type: "open", dialog: "source" | "settings" | "share" | "packet" | "report" | "ritual" }
  | { type: "stone", thrown: integer }                            // 1..7
  | { type: "dread", beat: integer, kind: FrightEvent["kind"], score: integer, peak: boolean }   // (D5) a scare event played (replaces "shock"); never twice in one read-through
  | { type: "dread-dropped", beat: integer, reason: "budget" | "level" | "revisit" | "reduced-motion" }   // (D5) an event the budget or the reader's mode refused
  | { type: "lamp", state: "out" | "lit" }                        // (D5) the lamp died or was relit (by tap, key or timeout)
  | { type: "haptic", pulses: integer }                           // (D5) a vibration pulse was requested; at most config maxVibrationPulses per tale
  | { type: "density", density: "reading" | "listening" | "immersive" }   // (D6) the reading density changed; "listening" is Listen mode
  | { type: "show-text", beat: integer }                          // (D6) the reader restored the full line
  | { type: "level", from: string, to: string, why: "first-run" | "reader" | "intensity" | "tale" }   // (D5, D7) the effective fright mode changed
  | { type: "clip", sceneId: string, state: "loading" | "playing" | "poster" | "ended" }   // (D4) a lazy video clip's state; "poster" under Reduced Motion or Gentle
  | { type: "dawn" }
  | { type: "settings", settings: Settings }
  | { type: "error", code: "audio" | "image" | "storage" | "unknown", message: string }   // "image" also covers a missing or blocked layer, atlas, shader or clip (the still plate and the text stay)
```

Errors never throw after mount: they arrive as `error` events. Event payloads never contain a code, a token or a reader's typed text other than a saved word. The legacy `shock` event is removed; `dread` replaces it and is counted against the tale's budget, not against a cap of one.

---

## 5. Hotspot positioning

Owner: `reader-engine`. Status: `mock` (`positionHotspots()` in `motion-theater.js` line 438). Pinned by `READ 1.1`, `READ 3.2`.

<!-- iface:hotspot-position -->
```
coverCrop(plate{w,h}, view{w,h}, focus[fx,fy], zoom) -> { scale, offsetX, offsetY }     // object-fit: cover, focus-centred
plateToView(hotspot{x,y}, crop) -> { px, py }
clampPin(px, py, pinW, pinH, view{w,h}, safe{minY,maxY}) -> { px, py }
   halfW = ceil(pinW / 2) + 8        halfH = ceil(pinH / 2) + 4
   minY = safe.minY + halfH          maxY = max(minY, safe.maxY - halfH)
   px = clamp(px, halfW, view.w - halfW)     py = clamp(py, minY, maxY)
   pinW defaults to 180 and pinH to 38 when the pin has no measured size
Post-condition: rect.left >= 8 and rect.right <= view.w - 8
Pin: <button class="hotspot-pin [is-monster]"> centred with transform: translate(-50%, -50%), min 44 px tall
Recompute on: resize, orientation, scene change, font load
```

Plates are 1376x768 in the mock (the build plan says `1200x900`, 4:3; the mock is the reading used, TATSU-SI-29).

---

## 6. Routes, rendering and server functions

### 6.1 Routes

Owner: `deploy` (tree) and the specs named per route. Status: `new`. Pinned by `DEPLOY 2.1`, `IFACE 5.1`. Directory routes only: one folder per URL segment, `index.tsx` for the page, `route.tsx` for a layout.

<!-- iface:routes -->
```
Path                     File                                   Render        Offline        Owner
/                        src/routes/index.tsx                   prerendered   shell cache    MKT     (marketing home, D18 MKT-OP1)
/shelf                   src/routes/shelf/index.tsx             prerendered   shell cache    LIB     (the Edition Shelf, moved from "/" by D18; PWA start_url)
/tales                   src/routes/tales/index.tsx             prerendered   shell cache    LIB     (redirect to /shelf, plain list for no-JS)
/tales/:slug             src/routes/tales/$slug/index.tsx       prerendered   shell cache    LIB     (title, source, contentNotes, fright level)
/tales/:slug/read        src/routes/tales/$slug/read/index.tsx  client-only   pack cache     READ    (mounts the stage once)
/judges                  src/routes/judges/index.tsx            prerendered   shell cache    JUDGE
/sources                 src/routes/sources/index.tsx           prerendered   shell cache    JUDGE
/pricing                 src/routes/pricing/index.tsx           prerendered   shell cache    JUDGE
/how-its-made            src/routes/how-its-made/index.tsx      prerendered   shell cache    MKT     (moved here from the marketing table by task 6.4)
/faq                     src/routes/faq/index.tsx               prerendered   shell cache    MKT     (moved here by task 6.6)
/press                   src/routes/press/index.tsx             prerendered   shell cache    MKT     (moved here by task 6.7)
/$                       src/routes/$.tsx                       prerendered   shell cache    MKT     (the 404 route, task 6.9: the splat route; prerendered once as /404.html, which the shell caches)
(root layout)            src/routes/__root.tsx                  -             -              DEPLOY
Offline fallback         public/offline.html                    static        shell cache    LIB
```

The marketing routes (decision D18 MKT-OP1; `marketing-site` task 1.2, pinned by `tests/unit/MarketingRoutesPinTest.ts`). Same files as the table above, plus the routes the marketing spec adds. Status `built` means the file must exist; `task N.M` names the `marketing-site` task that creates it, and the file must not exist yet (the test flips the row to `built` the day the file lands). The 404 route is the splat route `src/routes/$.tsx` (marketing-site design.md, route table; review S-1 of 23 Nov 2026, recorded in `docs/spec-issues.md`, owner may choose the root layout's not-found component instead).

<!-- iface:marketing-routes -->
```
Path             File                                   Render        Offline        Status
/                src/routes/index.tsx                   prerendered   shell cache    built
/shelf           src/routes/shelf/index.tsx             prerendered   shell cache    built
/tales           src/routes/tales/index.tsx             prerendered   shell cache    built
/tales/:slug     src/routes/tales/$slug/index.tsx       prerendered   shell cache    built
/how-its-made    src/routes/how-its-made/index.tsx      prerendered   shell cache    built
/pricing         src/routes/pricing/index.tsx           prerendered   shell cache    built
/faq             src/routes/faq/index.tsx               prerendered   shell cache    built
/press           src/routes/press/index.tsx             prerendered   shell cache    built
/sources         src/routes/sources/index.tsx           prerendered   shell cache    built
/judges          src/routes/judges/index.tsx            prerendered   shell cache    built
404              src/routes/$.tsx                       prerendered   shell cache    built
/offline.html    public/offline.html                    static        shell cache    built
```

PWA manifest: `start_url` is `/shelf` (D18 MKT-OP1), never `/`. `/tales` redirects to `/shelf`. `/judges` is `noindex` and unlinked. Directory routes only.

Query parameters of the reader route (added 24 Nov 2026, JUDGE 2.1 review round 2 SF-5; written by `src/lib/judges/tour-flag.ts` `stepHref`, pinned by `tests/unit/JudgesPageTest.ts` and `tests/e2e/judges-tour.spec.ts`):

<!-- iface:reader-query -->
```
/tales/:slug/read?tour=<stepId>&beat=<n>
tour    one of the TOUR_STEPS ids in src/lib/tour.ts: gate | gloss | source | full-dark. Optional. Names the /judges step that opened the reader.
beat    integer >= 1, one-based as the reader shows it (engine index = beat - 1). Optional. Out of range or not an integer: ignored, the reader opens at its saved or first beat.
Writer: JUDGE (/judges step links). Reader: READ, not yet implemented; today the reader ignores both parameters (open gap, docs/spec-issues.md).
Neither parameter is stored; the only tour state kept is the tatsuniya.tour.v2 flag (section 8).
```

Behaviour: an unknown slug returns the 404 route (prerendered). The reader route offline without a ready pack shows "Not downloaded" (LIB-R7.2). The server never renders inside `#stage-viewport` (READ-R1.5). Flat dot-named route files are forbidden.

### 6.2 Server functions

Owner: `deploy`; client behaviour `class-packet-and-exam-mode` and `judges-tour-and-pricing`. Status: `new`. Pinned by `DEPLOY 3.2`, `DEPLOY 3.3`, `IFACE 5.2`. Validation with Zod `.validator(schema)` (verify with Context7; `docs/framework-pins.md` records `.inputValidator()` was removed).

<!-- iface:server-functions -->
```
POST submitWaitlist
  body:  { email: string (<= 254, valid), tier: "night-edition" | "course-licence", institution?: string (<= 200; required when course-licence) }
  200:   { ok: true }
  400:   { error: "invalid", fields: { [name]: string } }
  429:   { error: "rate_limited" }              header Retry-After: <seconds>
  500:   { error: "server" }
  row:   waitlist(email, tier, institution, created_at)

POST submitMistakeReport
  body:  { tale: slug in the catalogue, beat: integer 1..N, sourcePage: string (<= 60),
           type: "spelling" | "meaning" | "audio" | "hotspot" | "content", note: string (1..1000) }
  200 / 400 / 429 / 500 as above
  row:   mistake_reports(tale, beat, source_page, type, note, created_at)

Rules: unknown keys rejected; no address, cookie or user agent stored; no body logged; limiter fails closed (429).
Reader rule (DEPLOY-R7.7, D40 owner-confirmed 25 Nov 2026): while reading a tale the only server call is `submitMistakeReport`, started by the reader's own Send tap (or the retry of a report kept after that tap). No background, automatic or `submitWaitlist` call runs from the reader.
Client: network error or 5xx -> outbox (8) and retry; 429 -> keep, retry at most once a minute; 400 -> drop the entry.
```

### 6.3 Build-time data files

Owner: `judges-tour-and-pricing`. Status: `new`. Pinned by `JUDGE 1.1`.

<!-- iface:judge-facts -->
```
public/data/judge-facts.json {
  generatedFrom: "filesystem",
  counts: { specs: integer, hooks: integer, agents: integer, skills: integer, steering: integer, workflows: integer },
  gate: { ranAt: string | null, results: { command: string, exit: integer | null }[] }   // null => displayed as "not run"
}
docs/gate-last-run.json  // written by scripts/gate.mjs: { ranAt, results: [{ command, exit }] }
```

---

## 7. Service worker, offline packs, scans

### 7.1 Service worker

Owner: `library-offline-pwa`. Status: `new`. Pinned by `LIB 3.2`, `IFACE 6.1`.

<!-- iface:service-worker -->
```
File: public/sw.js, scope "/", served with Service-Worker-Allowed: / and Cache-Control: no-cache
Caches:   tatsuniya-shell-v<N>          shell, deleted on activate when N is old. N is a 12 hex content hash of every built
                                        file except sw.js, stamped by scripts/stamp-sw.mjs (npm run build), "dev" in the template
          tatsuniya-tale-<slug>-v2      one per tale, never deleted by activate
Shell list (precached on install): prerendered routes (/, /shelf, /tales, /tales/<slug>, /how-its-made, /pricing, /faq, /press, /sources, /judges, the 404 page),
          the client-only reader route shell, public/fonts/*.woff2, public/data/tales/index.json, public/data/packs.json,
          public/offline.html, manifest, icons, and the hashed /assets/*.js and *.css the build lists in BUILD_ASSETS
Fetch:    GET shell and pack URLs -> cache first (Vary ignored), then network; GET other same-origin -> network, cache fallback
          (a URL with a query string is never stored; a failed cache write never fails the response);
          POST (server functions) -> never intercepted; cross-origin -> never intercepted (there should be none)
Messages (page -> worker): { type: "skip-waiting" }
Failure:  uncached navigation offline -> /offline.html with a link to /
```

### 7.2 Pack format

Owner: `library-offline-pwa`. Status: `new`. Pinned by `LIB 4.1`, `LIB 4.5`, `CORP 5.3` and `IFACE 6.2`.

<!-- iface:pack -->
```
public/data/packs.json {
  schemaVersion: 1,
  packs: { [slug]: { bytes: integer, files: { url: string, bytes: integer, kind: "json"|"plate"|"layer"|"sprite"|"shader"|"clip"|"poster"|"scan"|"audio", lazy: boolean }[] } }
}
Pack contents for slug: /data/tales/<slug>.json, scene plates (AVIF with WebP fallback), parallax layers, creature sprite atlases ("sprite"),
                        shader or canvas effect modules ("shader"), video clips (WebM, "clip") with their posters ("poster"),
                        scan leaves of the beats, /audio/<slug>/*.opus
Lazy:     lazy is true for sprite, shader and clip files (fetched within config.lazyAheadBeats of the beat that uses them, never before the first gesture); they are part of the pack and of "Download offline"
Limits:   all from config/pack.json (1.5): pack <= maxBytes (default 8 MB); plate <= plateTargetBytes (250 KB); clip <= clipMaxBytes; clips <= clipsPerTaleMax and clipBytesPerTaleMax; one page scan <= scanMaxBytes (140 KB); one beat audio file <= audioBeatMaxBytes (100 KB)
          the 200 KB gzipped reader JS budget is separate, and lazy shader, atlas and clip modules are counted as their own entries
States shown on the card: "Not downloaded" | "Downloading n%" | "Ready offline" | "Ready offline, without some effects" (a lazy file missing: partial) | "Retry"
Page API (src/lib/packs.ts): download(slug, onProgress, signal) -> Promise<"ready"|"partial"|"no-space">; remove(slug); state(slug)
```

### 7.3 Scans allowed in a bundle

Owner: `reader-engine`. Status: `mock` (two scans in `mocks/theater/scans/`). Pinned by `READ 3.5`.

<!-- iface:scans -->
```
Allowed local scan paths: public/scans/<slug>/<file>.webp (each <= 140 KB), named in a beat's sourceSpread
Today (mock): mocks/theater/scans/hausa-folk-tales-p151.jpg, mocks/theater/scans/tremearne-p409.jpg
Everything else links out to archive.org through source.scans
```

---

## 8. Local stores (IndexedDB, `localStorage` fallback)

Owner: `library-offline-pwa`. Status: `new`. Pinned by `LIB 1.1`, `IFACE 6.3`. Nothing else about the reader is stored.

<!-- iface:stores -->
```
tatsuniya.progress.v2     { lastTaleId: string | null,
                            tales: { [slug]: { beatIdx: integer, frightMode: "gentle"|"night"|"fulldark"|"nightmare",
                                               stonesThrown?: integer, completed: boolean, updatedAt: ISO string } } }
tatsuniya.savedWords.v2   SavedWord[]  SavedWord { w, pos, gloss, diff1913, taleId, beat: integer, sourcePage }
tatsuniya.bookmarks.v2    Bookmark[]   Bookmark  { key: "<taleId>#<beat>", taleId, beat, ha, en, sourcePage }
tatsuniya.reports.v2      Outbox[]     Outbox    { tale, beat, sourcePage, type, note, ts: ISO string, attempts?: integer, nextAt?: ISO string }
tatsuniya.settings.v2     { frightMode, density, intensityCap, vibration, firstRunDone: boolean, reducedMotion: boolean | "system", speed, loop, showEnglish, exam, sound, familyMode, filter, seenFullDarkNotice: string[], seenDragHint: boolean }   // (added; density, intensityCap, vibration, firstRunDone and seenDragHint added by D5 to D7)
tatsuniya.tour.v2         { seen: boolean }                                                                                   // (added)
Migration (once): localStorage "tatsuniya_motion_words" -> savedWords, "tatsuniya_motion_bookmarks" -> bookmarks, then delete both.
Failure: a record failing its schema is dropped; IndexedDB unavailable -> localStorage; both unavailable -> no resume, reading continues.
```

Anki CSV (`library-offline-pwa` LIB-R3.4): UTF-8 with BOM, header `Hausa,POS,English Gloss,1913 Spelling,Story & Beat`, every field double-quoted, `"` doubled.

---

## 9. Spitch adapter and audio assets

Owner: `corpus-and-tale-pipeline`. Status: `mock` (`spikes/spitch/run.mjs` calls the API directly), adapter `new`. Pinned by `CORP 4.3`, `CORP 4.4`, `CORP 7.1`, `CORP 7.2` and `IFACE 7.1`.

### 9.1 `SpeechAdapter`

<!-- iface:speech-adapter -->
```
SpeechAdapter {
  speak(text: string, voice: string, opts?: { style?: string, speakers?: SpeakerTurn[] }) -> Promise<{ bytes: Uint8Array, format: "mp3" | "wav" | "opus" }>
  align(audio: Uint8Array, text: string) -> Promise<{ w: string, t0: number, t1: number }[]>
}
Pluggable adapter configured by config/voices.json (default provider: "gemini", fallback: "spitch"):
  1) Default — Gemini 3.8 Flash TTS (docs/narration/gemini-tts-spec.md, verified 19 Nov 2026):
     base      https://generativelanguage.googleapis.com/v1beta
     speech    POST /models/gemini-3.8-flash-tts:generateContent (or batchGenerateContent for catalog runs)
     auth      GEMINI_API_KEY from the environment only, sent in the x-goog-api-key header (never in the URL, never in an error)
     code      createGeminiAdapter / geminiFromEnv in src/lib/speech-adapter.js (returns WAV; scripts/narrate.mjs encodes to opus with ffmpeg); align is a 501 SpeechError (no word timings)
     cli       node scripts/narrate.mjs --tale <slug> [--provider gemini|spitch|fake]; default gemini; --probe checks the active provider's key (exit 2 when missing); --max-usd cap applies to every live provider
     manifest  provider "gemini", model, voice, style; files <nn>.synthetic.opus; cache key = sha256(provider, model, text, voice, style, speed, format)
     voices    Voice Design IDs locked on project:
                 primary narrator (male):   voice_qeanv3czt2hb
                 option 2 (female/elder):   voice_zv4j2l3z45uf
                 scary monster (Dodo):      voice_bm03xb340plq (via multiSpeakerVoiceConfig)
     payload   verbatim NFC beats[].ha in text; tonation/acting in speechMetadata.style; speechConfig.voiceConfig.voice
  2) Fallback — Spitch implementation (spikes/spitch/run.mjs):
     base      https://api.spitch.app/v1
     speech    POST /speech          json { text, voice, language: "ha", speed: 1.0, format: "mp3" }
     align     POST /transcriptions  multipart, word timestamps
     auth      Authorization: Bearer ${SPITCH_API_KEY}      key from the environment only
     voices    hasan, aliyu, amina, zainab
  encoding     re-encode provider output to ogg_opus at about 28 kbps, mono, 24 kHz before it ships (9.2, D17)
  no licence gate: removed by owner decision on 17 Nov 2026 (patch 8, TATSU-SI-54)
Errors: SpeechError { status: integer, body: string (first 300 chars) } - never includes any API key
Fake adapter for tests: deterministic bytes and evenly spaced words.
```

### 9.2 Audio asset naming and encoding

<!-- iface:audio-names -->
```
public/audio/<slug>/<nn>.opus            human narration       nn = beat number padded to 2 digits
public/audio/<slug>/<nn>.synthetic.opus  synthetic narration   (legacy .spitch.opus also accepted by audio-label)
Encoding (D17): ogg_opus, mono, 24 kHz, about 28 kbps (ffmpeg -i in -ac 1 -ar 24000 -c:a libopus -b:a 28k out.opus; config/voices.json `encode`), <= 100 KB per beat
BeatAudio.src = "audio/<slug>/<nn>.opus" | "audio/<slug>/<nn>.synthetic.opus"; kind = "human" | "synthetic" (legacy "spitch" accepted)
Duration rule: durationSec >= words[last].t1 - 0.05
Raw recordings, WAV masters and spike output stay out of the bundle (.kiroignore, .gitignore)
```

Labels shown to the reader: human narration with the narrator's credit; `"synthetic voice"` (or provider-qualified from config, e.g. `"synthetic voice (AI)"`) for the other kind; never both unlabelled in one tale. The `beat.audio.voice` value is the voice used; the label never names a voice the beats do not use.

### 9.3 `RenderAdapter` and `scripts/render-plate.mjs` (D29)

<!-- iface:render-adapter -->
```
CLI:
  node scripts/render-plate.mjs --probe
  node scripts/render-plate.mjs --tale <slug> --scene <scene> --kind <plate|cutout> --prompt "<text>"
       [--negative "<text>"] [--out <path>] [--provider gemini|fake] [--model gemini-nano-banana-2.1]
       [--max-usd 2.00] [--dry-run] [--no-matte]
Primary provider ("gemini"):
  base      https://generativelanguage.googleapis.com/v1beta
  endpoint  POST /models/gemini-nano-banana-2.1:generateContent
  auth      header x-goog-api-key: ${GEMINI_API_KEY} (env only; key never placed in URL or error text)
  cost/cap  ~$0.05 per image (1376x768; live cost $0.042 to $0.051, list price $0.0336 for output alone); SHA-256 cached in build/art-scratch/<tale>/render-cache.json
  cutouts   opaque flat backdrop auto-matted to RGBA PNG via ImageMagick (`magick`)
Fallback:   agy CLI (--model gemini-4-hydrogen-high --effort high --print-timeout 300s --mode accept-edits) when GEMINI_API_KEY is absent
Exits:      0 ok | 1 render/cap error | 2 missing key/bad args | 3 BLOCKED (402/429 quota/credits)
Errors:     RenderError { status: integer, body: string (first 300 chars) } - never includes GEMINI_API_KEY
```

---

## 10. Hooks

Owner: `tatsuniya` (TATSU-R4) and `fright-engine` (FRIGHT-R7). Status: `exists` for three rules, `new` for the rest. Pinned by `TATSU 1.7`, `TATSU 1.8`, `FRIGHT 4.1`, `IFACE 8.1`. Run only with `tatsuniya/` as the workspace root.

<!-- iface:hooks -->
```
Hook file (.kiro/hooks/<rule>.json):
  { "version": "v1", "hooks": [ { "name": string, "trigger": Trigger, "matcher": string, "action": { "type": "command", "command": string }, "timeout": integer } ] }
Trigger names seen in the working hooks of earlier projects (TATSU-SI-19; PostToolUse, UserPromptSubmit and AgentSpawn, listed by kiro-ready.mjs, are unverified):
  PreToolUse, Stop, SessionStart, PostCompact, PreTaskExec, PostTaskExec, PostFileSave, PostFileCreate
Write matcher: write|fs_write|fsWrite|create_file|str_replace|strReplace|fs_append|fsAppend|edit_file|apply_patch
Write+shell matcher: the write matcher plus |shell|execute_bash|executeBash|bash
Command: node "$(git rev-parse --show-toplevel)/.kiro/hooks/scripts/<rule>.mjs" || exit 2

stdin  (PreToolUse):  { "tool_name": string, "tool_input": { path | file_path | target_file | filePath | uri, content | file_text | text,
                        old_str | oldStr | old_string, new_str | newStr | new_string | replacement, command?, patch? }, ... }
exit 0 allow; exit 2 block, stderr goes back to the agent; any other code is treated as allow, so hooks fail closed with exit 2
Block log:  .kiro/hooks/logs/blocks.jsonl  one JSON line { ts, hook, tool, path, reason }; not written when HOOK_TEST=1
Rules (each with fixtures/<rule>/violating and compliant; `fright-budget` and `silence-check` enforce the OLD one-shock rule until the owner applies the replacement in `docs/hook-patches.md`, task FRIGHT 0.1, after which they enforce the dread budget of FRIGHT-R8): fright-budget, silence-check, reduced-motion-fallback,
  provenance-lock, no-external-requests, bundle-budget, a11y-min-target, no-ai-plot-text, guard-secrets, no-secret-read,
  baby-witch-staging, contract-ids, protect-kiro, tick-gate
Process hooks: pre-task-reminder (PreTaskExec), red-first-reminder (PostFileCreate), post-task-verify (PostTaskExec), stop-gate and session-log and devlog-auto (Stop), build-state-on-start (SessionStart), build-state-after-compaction (PostCompact)
Stop gate: retry cap 3 per session; checks the SHA-256 manifest of protected files (.kiro/hooks/**, .kiroignore, hook tests) and the green fingerprint
Honest limit: the shell-text guard of protect-kiro can be bypassed by a command it does not recognise; the stop-gate hash manifest is the backstop
Test runner: node .kiro/hooks/tests/run.mjs  (exit 0 only if every violating fixture blocks and every compliant fixture allows, for each write tool name)
```

Errors: malformed, empty or multi-file payloads exit 2. An out-of-scope path exits 0.

---

## 11. Script command lines and exit codes

Owner: the spec named per script. Status per row. Pinned by `IFACE 8.2`. All run directly with `node` from the repository root with no installed dependency (TATSU-R5.2) unless noted. Exit codes: `0` success, `1` a check failed, `2` usage or read error (the existing scripts use `1` for every failure, and `assert` throws; they move to this scheme in the tasks named).

<!-- iface:cli -->
```
Script                          Status   Command                                              Exit         Task
scripts/check-tale-sync.mjs     exists   node scripts/check-tale-sync.mjs                      0 / 1 (throws) CORP 1.7
scripts/make-contract.mjs       exists   node scripts/make-contract.mjs [readerDir]            0 / 1 (throws) READ 2.2
scripts/kiro-ready.mjs          exists   node scripts/kiro-ready.mjs [--live] [--strict]       1 if any FAIL (or any MANUAL/PLANNED with --strict); --live spends credits   TATSU 1.9
scripts/traceability.mjs        new      node scripts/traceability.mjs [--date "D Mon YYYY"] [--check] [--root <dir>]   0 / 1 (stale or unknown id)   TATSU 1.1
scripts/verify-interfaces.mjs   new      node scripts/verify-interfaces.mjs                    0 / 1        IFACE 1.1
scripts/verify-tales.mjs        new      node scripts/verify-tales.mjs [--viewport] [--root <dir>] [--json]   0 / 1 / 2   CORP 2.1
scripts/compile-tales.mjs       new      node scripts/compile-tales.mjs [--tale <slug>] [--check]   0 / 1 / 2   CORP 3.2
scripts/bundle-budget.mjs       new      node scripts/bundle-budget.mjs [--dist <dir>]         0 / 1        LIB 4.1, CORP 5.4
                                         limits: reader JS <= 200 KB gzipped (TATSU-SI-9, fixed); pack, plate, clip, scan and beat-audio limits read from config/pack.json (default pack 8 MB); lazy modules counted as their own entries
scripts/check-tale-done.mjs     new      node scripts/check-tale-done.mjs <slug>               0 / 1 / 2    CORP 9.0   (the nine-item tale checklist, CORP-R12)
scripts/gate.mjs                exists   node scripts/gate.mjs [--steps <json file>] [--out <file>]   0 / 1 / 2 (usage, or a steps file that is not an array of { command, cmd }); writes docs/gate-last-run.json   TATSU 2.1
scripts/check-pins.mjs          new      node scripts/check-pins.mjs                           0 / 1        DEPLOY 1.1
scripts/check-headers.mjs       new      node scripts/check-headers.mjs <url>                  0 / 1        DEPLOY 4.2
scripts/smoke-url.mjs           new      node scripts/smoke-url.mjs <url>   (needs Playwright)  0 / 1        DEPLOY 5.2
scripts/judge-facts.mjs         new      node scripts/judge-facts.mjs                          0 / 1 / 2        JUDGE 1.1
bin/deploy                      new      bin/deploy --yes-owner-approved                       0 / 1 / 2 (2 without the flag)   DEPLOY 5.2
scripts/make-og.mjs             exists   node scripts/make-og.mjs [--out <file>]               0 / 1 (plate or ImageMagick missing) / 2   MKT 7.1
                                         writes public/og/site.jpg, 1200x630, the "AI-assisted art" label drawn on the image; needs ImageMagick (dev tool, the JPEG is committed)
scripts/make-seo.mjs            exists   node scripts/make-seo.mjs [--dist <dir>]              0 / 1 (disallowed JSON-LD type, or no build) / 2   MKT 7.2
                                         writes sitemap.xml (only when config/marketing.json origin is set) and robots.txt; leaves public/robots.txt untouched when equal
scripts/marketing-budget.mjs    exists   node scripts/marketing-budget.mjs [--dist <dir>] [--root <dir>]   0 / 1 (over budget, or no build) / 2 (usage, bad config)   MKT 7.4
                                         per built marketing route: JS gzip (static graph, deferred chunks printed on their own), HTML, images, from config/marketing.json; what a browser fetches with no input is tests/e2e/home-js-fetched.spec.ts and shelf-js-fetched.spec.ts
Output: one line per failed check "<file>[#beat]: <message>"; a final line "N checks, M failed".
```

---

## 12. Narration handoff

Owner: `corpus-and-tale-pipeline`. Status: `exists` as a skill (`.kiro/skills/narration-handoff`), `new` as a check. Pinned by `CORP 4.7`, `CORP 4.8`. The rights record applies to a human narrator's recording; Spitch output needs no licence-gate file (D10).

<!-- iface:narration -->
```
Input:   raw recording WAV, 48 kHz mono, one take per beat
Record:  docs/narration/<slug>.md  { narrator name and credit line, dialect, written agreement (publish and sell rights, payment), aligner tool and version, alignment error measured }
Steps:   split -> audio/<slug>/<nn>.wav (not shipped) -> encode to public/audio/<slug>/<nn>.opus -> align -> words[] -> set beat.audio and narrator
Accept:  alignment within 150 ms, otherwise beat-level timing only and the tale says so
Refuse:  no docs/narration/<slug>.md with an agreement -> the check exits 1 and no audio is referenced
```

---

## 13. Deploy target

Owner: `deploy`. Status: `new`. Pinned by `DEPLOY 3.1`, `IFACE 9.1`. The host is decided (owner decision D12, 17 Nov 2026): Cloudflare Workers with static assets and D1; the open point in `docs/hosting-options.md` is closed. This interface is kept so the fake target works in tests.

<!-- iface:deploy-target -->
```
DeployTarget {
  static:  directory of built files served with the headers of DEPLOY-R3 (hashed assets immutable; index.json, sw.js, manifest, HTML revalidated)
  store:   insert(table: "waitlist" | "mistake_reports", row: object) -> Promise<void>        // throws StoreError
  limiter: check(key: string) -> Promise<{ allowed: boolean, retryAfterSec: integer }>        // unavailable -> allowed: false
  env:     read(name: string) -> string | undefined                                           // no secret in the repository
}
Implementations:
  target/cloudflare.ts   Workers static assets + D1 + WRITE_LIMITER binding keyed on cf-connecting-ip; custom domain through routes[{ pattern, custom_domain: true }]; migrations by wrangler d1 migrations apply
  target/aws.ts          not built and not planned (a recorded comparison only, `docs/hosting-options.md`)
  target/fake.ts         in-memory, for tests
Release: bin/deploy --yes-owner-approved after the owner's go-ahead; then smoke-url against the deployed URL; entry in docs/deploy-log.md
```

---

## 14. MCP and tools

Owner: `tatsuniya` (steering `mcp`). Status: `exists` (`.kiro/settings/mcp.json`: Playwright and Context7, pinned). Pinned by `IFACE 8.3`.

<!-- iface:mcp -->
```
The product exposes no MCP server and no AI endpoint at runtime. MCP is a development aid only.
.kiro/settings/mcp.json servers today:
  playwright  npx -y @playwright/mcp@0.0.85    (reader and e2e checks)
  context7    npx -y @upstash/context7-mcp@4.7.0   (current docs for TanStack, Cloudflare, Vite)
Rules: versions pinned exactly; secrets only as ${ENV}; autoApprove stays empty; a server is added only with a dated source (.kiro/steering/mcp-and-tools.md)
No tool may write folk-tale text: tale text enters only through the clean transcript (TATSU-R2.4)
```

---

## 15. Environment variables

Owner: `deploy` (host variables) and `corpus-and-tale-pipeline` (`SPITCH_API_KEY`). Status: `new`. Pinned by `IFACE 9.2`.

<!-- iface:env -->
```
SPITCH_API_KEY     optional, only for the narration scripts; never read by the app
CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID   Cloudflare is the chosen host (D12); only in the deploy shell and CI secrets
NODE_ENV           standard
HOOK_TEST          "1" while the hook tests run; suppresses blocks.jsonl writes
No variable holds a Release/Reject-style code; the app has no server secret beyond the host's own bindings.
```

---

## 16. Errors, in one place

Owner: the spec named in each row. Status: `new`. Pinned by `IFACE 9.2`.

<!-- iface:errors -->
```
StageAlreadyMounted      mountStage on an element with a live stage                      READ-R8.3
InvalidTale              tale fails schema v2; carries the first failing key              READ-R8.4
SpeechError              Spitch non-2xx; status and first 300 body chars, no key           CORP-R5.1
StoreError               host store insert failed                                         DEPLOY-R7.4
invalid (400)            server function input failed validation, { fields }              DEPLOY-R7.2
rate_limited (429)       limiter denied or unavailable, Retry-After                       DEPLOY-R7.3
server (500)             unexpected; no stack trace to the client                         DEPLOY-R7
```
