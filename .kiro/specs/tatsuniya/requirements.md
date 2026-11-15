# Requirements Specification — Tatsuniya (Kiroween Costume Contest & Real Bilingual Edition)

## Introduction

**Tatsuniya** (*Fitila* on public release) is an offline-first, mobile-first bilingual Hausa-English nocturnal theater and scholarly edition of ten unabridged folk-tales from R. S. Rattray's *Hausa Folk-Lore* (1913, recorded from Malam Shaihu) and A. J. N. Tremearne's *Hausa Superstitions and Customs* (1913) & *Hausa Folk-Tales* (1914).

Every requirement below uses EARS (*Easy Approach to Requirements Syntax*) and maps directly to the architecture in `design.md` and the build plan in `tasks.md`.

---

## R1 — 10-Tale Curated Corpus, Pre-JSON Cleanup & Schema v2

**User Story:** As a heritage reader, Hausa learner, or folklore scholar, I want ten complete, unabridged public-domain tales with clean modern Kano Boko (`ɓ ɗ ƙ ƴ`), verbatim 1913/1914 orthography, and verified provenance so that nothing is condensed or misrepresented.

### Acceptance Criteria

1. **R1.1 (10 Launch Tales, All Playable):** WHEN the application builds its catalogue (`public/data/tales/index.json`), the system SHALL include all 10 locked tales (`corpus/candidates.json`, `launch: "locked"`; titles, collections and numbers SHALL be taken from that file only), each fully playable in the reader, across three nocturnal tiers:
   - **Late Night (`night: 3`):** `auta-dodo` (Tremearne 86, *How Auta Killed Dodo*, lead human-voiced tale with Seven Stones interactive, `full-dark`), `baby-witch-town` (Rattray Vol. 1 No. 8, *The Baby Who Outwitted the Witch and Built the First Walled Town*, `full-dark`), `water-of-ladi` (Rattray Vol. 2 No. 23, *The Water of Ladi*, `night`, sung refrain), `dodo-magic-door` (Tremearne 14, *Dodo, the Robber and the Magic Door*, `full-dark`), `cheated-death` (Tremearne 96, *The Boy Who Cheated Death*, `full-dark`).
   - **Evening (`night: 2`, `night`):** `gizo-lion` (Rattray Vol. 2 No. 27, *The Spider and the Lion*), `goat-hyena` (Tremearne 23, *The Goat Frightens the Hyena*, call-and-response), `gizo-hyena-cubs` (Tremearne 18, *How the Spider Ate the Hyena-Cubs' Food*).
   - **Dusk (`night: 1`, `gentle`):** `gizo-greedy-birds` (Tremearne 36, *The Greedy Spider and the Birds*, free), `lion-leopard` (Rattray Vol. 2 No. 22, *The Lion and the Leopard*, `isChant`, free).
   - Tremearne tales cite *Hausa Superstitions and Customs* (1913) for the English and *Hausa Folk-Tales* (1914) for the Hausa, and carry no Ajami. Only the 4 Rattray tales carry the facing Ajami leaf as proof of origin.
   - `jerboa-lion` and `gizo-guinea-fowl` are reserves (`launch: "reserve"`) and SHALL NOT appear in the launch catalogue. The `dilemma-vote` interactive has no launch tale and waits for a later dilemma tale.
   - Native review order: `auta-dodo` → `gizo-greedy-birds`, `lion-leopard` → `baby-witch-town` → `water-of-ladi`, `dodo-magic-door`, `gizo-lion`, `goat-hyena`, `gizo-hyena-cubs` → `cheated-death`.
   - **Staging rule (`baby-witch-town`):** the throat-cutting of the witch's daughters, the eyes in the milk and the boiled daughter SHALL be told through darkness, sound and narration only, and SHALL NOT be drawn in any plate, silhouette or hotspot.
2. **R1.2 (5 Pre-JSON Corpus Cleanup Rules):** BEFORE any tale markdown in `corpus/candidates/*.md` is compiled into `public/data/tales/<slug>.json`, the build pipeline SHALL:
   - Strip Tremearne comparative folklorist apparatus (`"In a variant (L.T.H. ...)"`, `Dr. Haddon op. cit.`, `Fig. 90.`) out of the narrative English body into `source.editorialNotes`.
   - Remove Rattray Ajami-OCR gibberish runs (e.g., `fcH*Mfttt^i^&^£`) and untranslated chorus fragments from the English prose block.
   - Strip running page headers, rejoin hyphenated line wraps, and remove inline footnote digits while preserving intentional comic/dialect spellings (`Fajimata`, `buje`, `yater of Yadi`).
   - Replace provisional childhood age tags (`Age 4+..10+`) with adult-first `fright.level` (`gentle | night | full-dark`) and explicit `contentNotes[]`.
   - Ensure 100% word-token coverage of the main telling (`beats[].ha` vs cleaned source main telling) with zero `...` ellipsis cuts.
3. **R1.3 (Canonical Schema v2 & Review Lock):** EVERY compiled tale JSON SHALL conform to `schemaVersion: 2` (`id`, `slug`, `number`, `roman`, `night`, `status`, `title`, `source`, `narrator`, `review`, `contentNotes`, `fright`, `scenes`, `beats[]`) where `review.haSha256` equals the lowercase hex SHA-256 of `beats.map(b => b.ha.trim()).join("\n")`.
4. **R1.4 (Honest Draft & Audio Status):** WHILE `review.needsNativeReview` is `true`, the UI SHALL display `"Modern Boko draft"` in the provenance kicker and SHALL NOT claim `"Complete"` review status. `auta-dodo` SHALL carry the human narration track (or silent text-cadence preview until the human recording lands — never playing another tale's audio clip), and the remaining 9 tales SHALL be labeled `"Text + synthetic audio (Spitch)"` or `"Text preview"` according to the Spitch listening test outcome.

---

## R2 — Lamp-Ink Stage, 2.5D Viewport-Aware Framing & Self-Hosted Typography

**User Story:** As a mobile (`360x800`) or desktop (`1440x900`) reader, I want a soot-and-fitila nocturnal stage where painted plates, silhouettes, and interactive hotspots never clip off-screen and Hausa hooked letters render offline without CDN requests.

### Acceptance Criteria

1. **R2.1 (CSS Token Contract):** THE stylesheet (`src/styles/tokens.css`, mirrored in `mocks/theater/motion-theater.css`) SHALL define `--soot`, `--lamp`, `--lx`, `--ly`, `--creep`, and `--dawn` exactly once on `:root` and drive the radial lamp aperture from `--lx` and `--ly`.
2. **R2.2 (Self-Hosted Hooked-Letter Fonts & Zero External Requests):** THE application SHALL self-host `Gentium Plus` (400, 400i, 700, 700i) and `Cormorant Garamond` (500, 600, 600i, 700) `.woff2` files locally in `public/fonts/`, rendering `ɓ ɗ ƙ ƴ Ɓ Ɗ Ƙ Ƴ` offline with `0` external network requests and `0` console errors over both HTTP and `file://`.
3. **R2.3 (Viewport-Clamped Hotspots & Touch Targets):** WHEN positioning `.hotspot-pin` buttons across `360x800`, `390x844`, and `1440x900` viewports, `positionHotspots()` SHALL clamp each pin's center X to `[Math.ceil(pinWidth / 2) + 8, viewportWidth - Math.ceil(pinWidth / 2) - 8]` and center Y to `[minSafeY + halfH, maxSafeY - halfH]` so no hotspot label ever overflows the left or right viewport edge (`rect.left >= 8`, `rect.right <= viewportWidth - 8`), and every interactive control in `#player-bar` SHALL measure at least `44x44px` with `scrollWidth <= clientWidth`.
4. **R2.4 (Tsinke Threshold Gate & Inert Stage):** WHEN a reader enters a tale before `18:00` local time, the `#threshold-gate` SHALL present the *Tsinke* daytime reed-snap notice before the *"Ga ta nan, ga ta nan ku"* call-and-response (`"Ga ta nan — Let it come"`, plus optional microphone reply), keeping `#stage` and `#player-bar` `[inert]` and visually masked (`opacity: 0; visibility: hidden`) until the gate is answered.

---

## R3 — Fright Engine, Seven Stones Interactive & Reduced-Motion Safety

**User Story:** As a Kiroween reader, I want fright to be a first-class interactive experience (`Gentle`, `Night`, `Full Dark`) with an unlit-creeping monster, WebAudio sound bed, and the playable Seven Stones climax on `auta-dodo`, while respecting `prefers-reduced-motion: reduce`.

### Acceptance Criteria

1. **R3.1 (Four Sources of Fear & Fright Budget):** WHEN a tale declares `fright.level === "full-dark"`, the stage SHALL narrow the fitila beam on high-dread beats (`dread[i] >= 0.7`), advance `--creep` 35% faster while the monster hotspot is outside the lamp radius, pause for `900ms` of held silence on beats listed in `fright.silenceBefore`, and fire at most one `150ms` crimson shock (`fright.shock.once === true` or `count === 1`) per tale.
2. **R3.2 (Seven Stones Module on `auta-dodo` Beat 4):** WHEN the reader reaches Beat 4 of `auta-dodo` (`fright.interactive === "seven-stones"`, where the text reads *har duwatsu bakwai suka ƙare*), `#stones-bar` SHALL display 7 heated stones, requiring the reader to hold the lamp over Dodo to throw each stone, releasing the dawn chord (`--dawn: 1`) on stone 7, and always providing a one-tap `"Skip to story"` button (`#btn-skip-stones`).
3. **R3.3 (Synthesised WebAudio Sound Bed):** WHEN ambient sound (`#chk-sound`) is enabled after a user gesture, the WebAudio engine SHALL synthesise the sub-bass drone (`55 / 55.9 / 82.4 Hz`), night wind, dread-scaled heartbeat (`50–140 bpm` + Android `navigator.vibrate` when `dread > 0.6` and `reducedMotion === false`), stone sizzle, and dawn triad (`D3–A3–F#4`) with zero external audio asset dependencies.
4. **R3.4 (Reduced Motion & Gentle Safety):** WHEN `prefers-reduced-motion: reduce` is active or the reader selects `Gentle`, the system SHALL force `--creep: 0`, disable timers, shocks, and `navigator.vibrate`, freeze parallax drift, and keep flash rates strictly below 3 per second (WCAG 2.3.1).

---

## R4 — Synchronized Bilingual Reader, Gloss Notes, 2-Up Source Sheet & Ajami Option B

**User Story:** As a student or linguist, I want synchronized word highlighting, tap-to-inspect vocabulary glosses with `1913 -> Modern Boko` diffs, and 2-up 1913/1914 archival page scans with Ajami shown strictly as proof of origin.

### Acceptance Criteria

1. **R4.1 (100% Word-Token Interactive Boko Layer):** EVERY word token in `beat.ha` SHALL be rendered as a keyboard-focusable `<button class="word-token">` synchronized to `beat.words[i]` (`[t0, t1]`), with dotted underlines on annotated vocabulary tokens (`beat.notes[]`).
2. **R4.2 (Vocabulary Popover & Audio Seek):** WHEN a reader taps or presses `Enter` on an annotated `.word-token`, `#note-popover` SHALL display the headword, part of speech, English gloss, and `1913 -> Modern Boko` orthography diff, with actions to `"Hear word"` (seeking `[t0..t1]` on the beat audio or speaking via Hausa/fallback synthesis), `"Save to Wordbook"`, and `"See on 1913 scan"`.
3. **R4.3 (2-Up Archival Source Sheet & Option B Ajami):** WHEN the reader opens `#source-dialog`, the system SHALL display the 2-up archival page spread (`1914 Hausa p. 151 | 1913 English pp. 408–410` for Tremearne; `Facing Ajami leaf | 1913 Romanised + English` for Rattray) with a `<mark>` highlight box over the current beat, a side-by-side `1913/1914 vs Modern Kano Boko` diff, and direct links to the Internet Archive scans. In accordance with **Option B (Decided)**, the reader stage SHALL NOT include a beat-level Ajami cutout toggle (`#chk-ajami`).

---

## R5 — Edition Shelf Library, "Continue Tonight", Wordbook & Bookmarks

**User Story:** As a returning reader, I want a curated Edition Shelf filtered by nocturnal mood (`Dusk`, `Evening`, `Late Night`), automatic `"Continue tonight"` resume from `IndexedDB`, and a personal Wordbook and Bookmarks drawer with Anki `.csv` export.

### Acceptance Criteria

1. **R5.1 (Edition Shelf & Mood Filters):** THE library view (`src/ui/library.js`) SHALL group the 10 launch tales by nocturnal mood (`All`, `Dusk · Gentle`, `Evening · Night`, `Late Night · Full Dark`, plus a `Family Mode` toggle that hides `full-dark` tales) and badge each card with its honest editorial/audio status (`Full main telling`, `Modern Boko draft`, `Human Narration`, or `Text Preview`).
2. **R5.2 ("Continue Tonight" Resume):** WHENEVER the reader advances a beat, changes fright level, or throws stones, the app SHALL persist `{ taleId, beatIdx, frightMode, updatedAt }` in `IndexedDB` (`localStorage` fallback) and surface a one-tap `"Continue tonight"` banner on the Edition Shelf.
3. **R5.3 (Personal Wordbook, Bookmarks & Anki CSV Export):** WHEN a reader saves a word from `#note-popover` or bookmarks a beat (`#btn-bookmark-beat`), the app SHALL persist the entry locally, update `#saved-count-badge`, render the saved items in `#packet-dialog` (`Saved Words & Bookmarked Beats`), and export a UTF-8 BOM `.csv` file (`Hausa,POS,English Gloss,1913 Spelling,Story & Beat`) ready for Anki import.

---

## R6 — Printable Class Packet, Exam Mode, Dark Share Card & Mistake Report

**User Story:** As a Hausa teacher or reader sharing a quote, I want a one-click printable interlinear Class Packet (`@media print` + `.md`), an Exam/Recitation mode, a soot-and-amber Dark Share Card PNG generator, and a zero-login Mistake Report sheet.

### Acceptance Criteria

1. **R6.1 (Printable Class Packet & Markdown Export):** WHEN the user opens `#packet-dialog`, the system SHALL generate an interlinear Hausa/English breakdown of all beats in the current tale, a complete vocabulary table (`Hausa`, `POS`, `English`, `1913 -> Modern Boko`), 3 comprehension/discussion prompts, a `@media print` stylesheet (`src/styles/print.css`) for clean A4/Letter PDF printing, and a `.md` download button.
2. **R6.2 (Exam / Recitation Mode):** WHEN `#chk-exam` is enabled in Settings, the stage SHALL mask English translations (`filter: blur(5px)`) and hide vocabulary dotted underlines until hovered/focused or revealed, allowing oral recitation and classroom testing.
3. **R6.3 (Dark Share Card PNG & Mistake Report Sheet):** `#share-dialog` SHALL render the current beat's Hausa, English, and archival attribution onto a `1080x1350` soot-and-amber HTML5 `<canvas>` with one-tap PNG download (`#btn-download-share`), and `#report-dialog` SHALL capture beat-pinned orthography/translation/scan-box feedback into local storage with JSON export and mailto/GitHub prefill.

---

## R7 — Per-Tale Offline Packs & Installable Vite PWA

**User Story:** As a reader on a low-end Android phone with intermittent connectivity, I want to install Tatsuniya as a PWA and download or remove individual `~3–5 MB` offline tale packs with clear progress and storage size indicators.

### Acceptance Criteria

1. **R7.1 (Web App Manifest & Service Worker Shell):** THE application SHALL ship `public/manifest.webmanifest` (soot `#09070a` theme/background, standalone display, icons) and a service worker precaching the app shell, self-hosted `.woff2` fonts (`Gentium Plus`, `Cormorant Garamond`), and `public/data/tales/index.json`.
2. **R7.2 (Per-Tale Offline Pack Manager):** EACH tale card on the Edition Shelf and inside the reader SHALL allow downloading or deleting that tale's offline pack (`Cache Storage` bucket `tatsuniya-tale-<slug>-v2`: JSON, WebP/AVIF plates, scan leaves, and `.opus` audio if present), showing byte progress, total MB cached, and retry on network failure.

---

## R8 — Automated Quality Gate (`scripts/verify-tales.mjs`) & Kiro PreToolUse Hooks

**User Story:** As a maintainer or hackathon judge, I want an automated CLI verification gate (`scripts/verify-tales.mjs`) and fail-closed `.kiro/hooks/` that block invalid fright budgets, missing silence pauses, broken reduced-motion fallbacks, or out-of-bounds hotspots before code lands.

### Acceptance Criteria

1. **R8.1 (`scripts/verify-tales.mjs` 6-Point Gate):** RUNNING `node scripts/verify-tales.mjs` SHALL exit `0` only when every compiled tale in `public/data/tales/*.json` and `mocks/theater/data/tales/86-auta-da-dodo.json` passes:
   - Schema v2 structural validation (`scenes`, `fright`, `review`, `beats[]`, `100%` `beat.words[]` token parity with `beat.ha`).
   - Cryptographic `review.haSha256` match against `beats.map(b => b.ha.trim()).join("\n")` and `scripts/check-tale-sync.mjs` inline parity.
   - Fright budget & silence pause invariants (`shock.once === true` or `count <= 1`, `dread` in `[0,1]`, `silenceBefore` present on high-dread runs).
   - Audio duration vs `words[last].t1` check (if `beat.audio` is non-null, audio duration `>= words[last].t1 - 0.05s`, and no cross-tale placeholder clips).
   - Unicode NFC normalization and hooked-letter (`ɓ ɗ ƙ ƴ`) glyph presence in self-hosted `Gentium Plus` `.woff2`.
   - Viewport crop & hotspot bounds check across `360x800` and `1440x900` (verifying every `.hotspot-pin` stays within `[8, width - 8]` and `scrollWidth <= width`).
2. **R8.2 (Fail-Closed PreToolUse Hooks):** `.kiro/hooks/{fright-budget,reduced-motion-fallback,silence-check}.json` SHALL inspect the incoming `stdin` `PreToolUse` payload via `.kiro/hooks/scripts/lib.mjs`, allow out-of-scope file writes (`exit 0`), allow edits that fix a violation (`exit 0`), block violations or malformed payloads (`exit 2`), and pass `node .kiro/hooks/tests/run.mjs`.

---

## R9 — `/judges` 90-Second Guided Tour, About & Sources, and Waitlist Pricing

**User Story:** As a Kiroween hackathon judge or institutional buyer, I want a 90-second guided tour (`/judges` and `#judge-drawer`), an honest About & Sources page with Option B Ajami archive links and MIT license provenance, and a Waitlist/Course Licence sheet.

### Acceptance Criteria

1. **R9.1 (`/judges` 90-Second Guided Path):** OPENING `/judges` (or clicking `#btn-judge-tour` in the header) SHALL launch a 4-step interactive walkthrough that jumps directly to: (1) Beat 1 threshold & viewport-clamped hotspots, (2) Beat 2 word-token gloss & 1913->Boko diff, (3) Beat 2 2-up 1913/1914 archival Source scan, and (4) Beat 4 Full Dark creeping Dodo + playable Seven Stones module, plus a read-only summary of the R8 quality gate and `.kiro/` artifacts.
2. **R9.2 (About & Sources + Option B Ajami Archive Links):** THE Sources & Provenance view SHALL credit Malam Shaihu, R. S. Rattray (1913), and A. J. N. Tremearne (1913/1914), state clearly that the repository is MIT-licensed (`LICENSE`) with Public Domain 1913/1914 source texts, and provide direct links to the Internet Archive Ajami and Romanised scans (`Option B`).
3. **R9.3 (Night Edition & Course Licence Waitlist):** THE Pricing / Waitlist sheet SHALL present the free 3-tale tier, the `Night Edition` full 10-tale offline bundle waitlist, and the university/department `Course Licence` inquiry form (persisted locally + mailto/JSON export, zero unverified payment SDK scripts).

---

## R10 — Offline `file://` Compatibility & Static Production Deployment

**User Story:** As a judge opening the build from disk (`file://`) or over HTTPS, I want zero broken modules, zero external font/CDN requests, and a clean static build.

### Acceptance Criteria

1. **R10.1 (`file://` & Offline Zero-Error Guarantee):** OPENING `mocks/theater/index.html` or the built static bundle over `file://` or `http://127.0.0.1` at `360x800`, `390x844`, and `1440x900` SHALL produce `0` console errors, `0` failed network requests, and `0` external requests (`fonts.googleapis.com` and `fonts.gstatic.com` completely absent).
2. **R10.2 (Reproducible Build & Verification):** RUNNING `node .kiro/hooks/tests/run.mjs` and `node scripts/verify-tales.mjs` from the repository root SHALL exit `0` and verify all tales, hooks, and inline bundles before deployment.
