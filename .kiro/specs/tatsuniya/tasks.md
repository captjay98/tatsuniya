# Implementation Plan & Task List — Tatsuniya (`R1–R10`)

- [x] **Group 1: Core Stage Mock, Lead Tale 86 (`auta-dodo`), Self-Hosted Fonts & `file://` Support (`R1.3, R1.4, R2, R3, R4, R10.1`)**
  - [x] 1.1 Switch `mocks/theater/` to Lead Tale 86 (`86-auta-da-dodo.json` & `86-auta-da-dodo-inline.js`) with `schemaVersion: 2`, 3 scenes (`courtyard`, `kuka_tree`, `sarki_court`), and `100.0%` (`404/404` word tokens) coverage of the main telling from `corpus/candidates/auta-dodo.md`.
  - [x] 1.2 Compute real `review.haSha256` (`e1e08c81afa2459b4fc4719518dac75b0a6ff7afc7097ca50b5fa53700fa5db8`), set Beat 2 `"audio": null` (no cross-tale placeholder audio), change `#audio-badge` to `"Full main telling"`, and verify inline parity with `scripts/check-tale-sync.mjs`.
  - [x] 1.3 Self-host all 10 `Gentium Plus` & `Cormorant Garamond` `.woff2` files in `mocks/theater/fonts/` and load scripts via `<script defer>` so `file://` opens offline with `0` console errors and `0` external requests.
  - [x] 1.4 Enforce `>= 44x44px` touch targets on all `#player-bar` buttons at `360px` (`scrollWidth === 360`), wrap `#brand-sub` without truncation, and clamp `.hotspot-pin` coordinates by `Math.ceil(pin.offsetWidth / 2) + 8` so `"Old Woman's Hearth Lamp"` never overflows at `360px`.
  - [x] 1.5 Lock **Ajami Option B** (archive scan link & page-level proof of origin only): remove `#chk-ajami` and `#sub-ajami-wrap` from the reader stage and delete duplicate `mocks/theater/motion-theater.html`.

- [x] **Group 2: Repository Hygiene, MIT License & Fail-Closed Kiro PreToolUse Hooks (`R8.2`)**
  - [x] 2.1 Initialize Git repository, add OSI `LICENSE` (MIT) and `.gitignore`, and document Public Domain status of 1913/1914 source texts.
  - [x] 2.2 Implement fail-closed `PreToolUse` `stdin` helper `.kiro/hooks/scripts/lib.mjs` and rewrite `fright-budget.mjs`, `reduced-motion-fallback.mjs`, and `silence-check.mjs` to inspect incoming writes across all tale JSONs (`**/data/tales/*.json`) and stage CSS/JS files while allowing out-of-scope writes and violation-fixing edits.
  - [x] 2.3 Create violating and compliant fixtures under `.kiro/hooks/fixtures/` and verify all 5 Kiro payload shapes + fail-closed cases with `node .kiro/hooks/tests/run.mjs`.

- [ ] **Group 3: Automated Quality Gate (`scripts/verify-tales.mjs`) (`R8.1, R10.2`)**
  - [ ] 3.1 Implement `scripts/verify-tales.mjs` to validate all compiled tale JSONs (`schemaVersion: 2`, `haSha256`, `beat.words[]` 100% token parity with `beat.ha`, fright budget & silence rules, audio duration vs `words[last].t1`, NFC hooked-letter glyph coverage in `Gentium Plus`, and `360x800` / `1440x900` hotspot viewport bounds).

- [ ] **Group 4: 10-Tale Corpus Cleanup & Schema v2 Compilation (`R1.1, R1.2, R1.3`)**
  - [ ] 4.1 Build `scripts/compile-tales.mjs` implementing the 5 mandatory corpus cleanup rules (strip Tremearne variant appendices into `source.editorialNotes`, strip Rattray Ajami-OCR noise, clean running headers/footnotes while preserving `Fajimata` dialect, set adult `fright` levels + `contentNotes`, and verify 100% main-telling token parity).
  - [ ] 4.2 Compile all 10 locked launch tales (`auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `baby-witch-town`, `water-of-ladi`, `dodo-magic-door`, `gizo-lion`, `goat-hyena`, `gizo-hyena-cubs`, `cheated-death`), taking titles, sources and nights from `corpus/candidates.json` only, into `public/data/tales/<slug>.json` + `public/data/tales/index.json` and pass `node scripts/verify-tales.mjs`. Apply the `baby-witch-town` staging rule (R1.1): no plate, silhouette or hotspot depicts its violence.

- [ ] **Group 5: Edition Shelf Library, "Continue Tonight" & Offline Pack Manager (`R5.1, R5.2, R7`)**
  - [ ] 5.1 Build `src/ui/library.js` with nocturnal mood filters (`All`, `Dusk · Gentle`, `Evening · Night`, `Late Night · Full Dark`, plus `Family Mode`), honest review/audio badges, and `"Continue tonight"` resume banner backed by `IndexedDB` (`localStorage` fallback).
  - [ ] 5.2 Implement per-tale `Cache Storage` offline pack download/delete (`tatsuniya-tale-<slug>-v2`) with byte progress and storage size indicators, plus `public/manifest.webmanifest` and service worker precaching.

- [ ] **Group 6: Wordbook, Bookmarks, Printable Class Packet & Share/Report Sheets (`R5.3, R6`)**
  - [ ] 6.1 Wire `src/ui/workbench.js` for persistent Wordbook + Bookmarks across all 10 tales, UTF-8 BOM Anki `.csv` export, interlinear Class Packet (`src/styles/print.css` `@media print` + `.md` export), Exam/Recitation mode, Dark Share Card `1080x1350` PNG generator, and Mistake Report sheet.

- [ ] **Group 7: `/judges` 90-Second Guided Tour, About & Sources (Option B Ajami) & Waitlist (`R9`)**
  - [ ] 7.1 Wire `/judges` route and `#judge-drawer` 4-step interactive walkthrough, About & Sources page with Option B Internet Archive Ajami/Romanised links and MIT/Public Domain credits, and the `Night Edition` / `Course Licence` waitlist sheet.

- [ ] **Group 8: Human Narration (`auta-dodo`), Spitch Listening Test & Final Verification (`R1.4, R8, R10`)**
  - [ ] 8.1 Run the Section 9 Spitch listening & forced-alignment test on `auta-dodo` Clips A–D; integrate the human narration recording for `auta-dodo` (`public/audio/86/*.opus`) and native reviewer sign-off (`review.status = "reviewed"`).
  - [ ] 8.2 Run `node .kiro/hooks/tests/run.mjs` and `node scripts/verify-tales.mjs` plus end-to-end `360x800`, `390x844`, and `1440x900` browser verification (`0` console errors, `0` external requests, `0` overflowing hotspots).
