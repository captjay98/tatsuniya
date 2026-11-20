# Tatsuniya Build Plan

> **Owner decisions of 17 Nov 2026 (`docs/decisions.md`, D1 to D14, the delegated decisions D15 to D19 and the owner decision D22 of 18 Nov 2026) override this file, and the specs in `.kiro/specs/*` are the source of truth.** Where this historical text disagrees, the specs and `docs/decisions.md` win. Overrides that touch this file: **D22 (18 Nov 2026) replaces the ten-tale launch with seven launch tales** built and shipped one at a time in this build order, which is also the native-review order: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`; `goat-hyena`, `gizo-hyena-cubs` and `gizo-lion` are stretch tales (`launch: "stretch"`), built only if time remains and shown as "Coming" (the table in section 3.1 is in that order; every "10" or "ten" below is the superseded 15 Nov count); free tier `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`; Night Edition = the seven-tale bundle; wording "seven tales, with more to come"; no card fallback (SI-36 resolved); no fixed plate count and a configured pack budget instead of `~3-5 MB` (D3); in-reader sprites, shaders, short clips and an interactive moment are allowed (D4); the one-shock rule (R3.1, the `shock.once` check near the schema) is replaced by a dread budget and a new top level (D5); Spitch narration with two voices and no licence gate (D10); Cloudflare Workers with D1 (D12); the first build task is the local scaffold (D14). This file is not otherwise rewritten.

> **Status after 17 Nov 2026: the specs win.** The requirements, design and tasks in `.kiro/specs/*` (an umbrella `tatsuniya` plus `corpus-and-tale-pipeline`, `reader-engine`, `fright-engine`, `library-offline-pwa`, `class-packet-and-exam-mode`, `judges-tour-and-pricing`, `deploy` and `interfaces`) replace this file as the source of truth. Where this file and a spec disagree, the spec is right. This file is kept as the historical source the specs were written from; it is not updated. Every contradiction and gap found is in `docs/spec-issues.md` (`TATSU-SI-n`); exact shapes are in `docs/interfaces.md`; screens are in `docs/ui/screens.md`; task-to-requirement traceability is in `docs/traceability.md`. The build-plan task groups map to spec tasks in `TATSU-SI-30`.

## Task order across specs (17 Nov 2026, owner decisions D2, D5, D14)

The specs are the source of truth; this is the one place that fixes the order between them. Each spec's `tasks.md` repeats it in its first lines.

1. **The owner applies `docs/hook-patches.md`** (the dread-budget replacement of `fright-budget` and `silence-check`, the fixtures, the manifest, the `guard-secrets` fix). Task `FRIGHT 0.1`; the owner may record that it is deferred, in which case the old one-shock hook rule stays in force on a write and the compiler's dread-budget check is the stricter one. No fright task starts before this is recorded.
2. **The local scaffold** (`DEPLOY 1.1` to `1.3`; also `DEPLOY 1.4`, `1.5`): `package.json`, `vite.config.ts` and the blank root route with the stable TanStack Start per `docs/framework-pins.md`, pins re-checked on the day. No remote repository is created and nothing is pushed or deployed (D14).
3. **Everything else**, in this order inside it: the shared tale module and the gate (`TATSU` section 1 and 2, `CORP` sections 1 to 3, `IFACE` pins as their targets appear); the pure engine and fright logic (`READ` 1, `FRIGHT` 1); the stage and its animation layer (`READ` 3 to 8, `FRIGHT` 2); library, packs and the inner pages (`LIB`, `PACK`, `JUDGE`, with their visual review gates); narration voices and the art test (`CORP` 7 and 8); then **the ten tales, one at a time, in the D2 order** (`CORP` section 9: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `baby-witch-town`, `water-of-ladi`, `dodo-magic-door`, `gizo-lion`, `goat-hyena`, `gizo-hyena-cubs`, `cheated-death`; each finished and signed before the next starts); the marketing site (`MKT`) in parallel with the later tales once the reader's visual language is fixed; the live deploy (`DEPLOY 5.3`) only on the owner's go-ahead.

The marketing site is specified in `.kiro/specs/marketing-site/` (`MKT-R1` to `MKT-R17`). It starts after the reader's tokens, lamp component and fonts exist (`READ` 3 to 8) and the inner pages' visual language is fixed (`JUDGE` 3.1), reuses the `JUDGE` forms (`JUDGE-R3`) and the Sources facts, and is ordered by its own sections: `MKT` 1 (config, copy lint, routes), 2 (optional design exploration), 3 (shell), 4 (hero), 5 (trailer, which needs the narration voices of `CORP` 7 and a plate), 6 (pages), 7 (SEO, budgets, prerender), 8 (visual review gate). Its route changes (`/` becomes the marketing home, the shelf moves to `/shelf`) need the owner's yes first (`MKT-OP1`).

The detailed build plan: what the app must do (Part A, requirements R1-R10), how it is built (Part B, design), and the order to build it in (Part C, tasks). Extracted from the former `.kiro/specs/tatsuniya/` spec on 2026-11-16 and restored as real specs on 2026-11-17 (the earlier note here, "this file replaces it", is withdrawn). Product scope, tiers and schedule live in `docs/product-and-architecture-plan.md`; rules Kiro follows on every task live in `.kiro/steering/`. Where this file and a steering file disagree, fix one so they agree.

---

# Part A — Requirements (R1–R10)


## Introduction

**Tatsuniya** is an offline-first, mobile-first bilingual Hausa-English nocturnal theater and scholarly edition of unabridged folk-tales (seven at launch, D22; first written as ten) from R. S. Rattray's *Hausa Folk-Lore* (1913, recorded from Malam Shaihu) and A. J. N. Tremearne's *Hausa Superstitions and Customs* (1913) & *Hausa Folk-Tales* (1914).

Every requirement below uses EARS (*Easy Approach to Requirements Syntax*) and maps directly to the architecture in Part B and the build order in Part C.

---

## R1 — 10-Tale Curated Corpus, Pre-JSON Cleanup & Schema v2

**User Story:** As a heritage reader, Hausa learner, or folklore scholar, I want seven complete, unabridged public-domain tales (ten before D22) with clean modern Kano Boko (`ɓ ɗ ƙ ƴ`), verbatim 1913/1914 orthography, and verified provenance so that nothing is condensed or misrepresented.

### Acceptance Criteria

1. **R1.1 (7 Launch Tales, All Playable; 3 Stretch, "Coming" until built; D22):** WHEN the application builds its catalogue (`public/data/tales/index.json`), the system SHALL include all 7 locked tales (and the 3 stretch tales as "Coming" entries) (`corpus/candidates.json`, `launch: "locked"`; titles, collections and numbers SHALL be taken from that file only), each fully playable in the reader, across three nocturnal tiers:
   - **Late Night (`night: 3`):** `auta-dodo` (Tremearne 86, *How Auta Killed Dodo*, lead human-voiced tale with Seven Stones interactive, `full-dark`), `baby-witch-town` (Rattray Vol. 1 No. 8, *The Baby Who Outwitted the Witch and Built the First Walled Town*, `full-dark`), `water-of-ladi` (Rattray Vol. 2 No. 23, *The Water of Ladi*, `night`, sung refrain), `dodo-magic-door` (Tremearne 14, *Dodo, the Robber and the Magic Door*, `full-dark`), `cheated-death` (Tremearne 96, *The Boy Who Cheated Death*, `full-dark`).
   - **Evening (`night: 2`, `night`):** STRETCH (D22): `gizo-lion` (Rattray Vol. 2 No. 27, *The Spider and the Lion*), `goat-hyena` (Tremearne 23, *The Goat Frightens the Hyena*, call-and-response), `gizo-hyena-cubs` (Tremearne 18, *How the Spider Ate the Hyena-Cubs' Food*).
   - **Dusk (`night: 1`, `gentle`):** `gizo-greedy-birds` (Tremearne 36, *The Greedy Spider and the Birds*, free), `lion-leopard` (Rattray Vol. 2 No. 22, *The Lion and the Leopard*, `isChant`, free).
   - Tremearne tales cite *Hausa Superstitions and Customs* (1913) for the English and *Hausa Folk-Tales* (1914) for the Hausa, and carry no Ajami. Only the Rattray tales (3 launch and the stretch `gizo-lion`) carry the facing Ajami leaf as proof of origin.
   - `jerboa-lion` and `gizo-guinea-fowl` are reserves (`launch: "reserve"`) and SHALL NOT appear in the launch catalogue. The `dilemma-vote` interactive has no launch tale and waits for a later dilemma tale.
   - Build order and native review order (D22): `auta-dodo` → `gizo-greedy-birds` → `lion-leopard` → `dodo-magic-door` → `water-of-ladi` → `cheated-death` → `baby-witch-town`; stretch order after that: `goat-hyena` → `gizo-hyena-cubs` → `gizo-lion`.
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

**User Story:** As a Kiroween reader, I want fright to be a first-class interactive experience (`Gentle`, `Night`, `Full Dark`, and the top level `Nightmare`, D15) with an unlit-creeping monster, WebAudio sound bed, and the playable Seven Stones climax on `auta-dodo`, while respecting `prefers-reduced-motion: reduce`.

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

1. **R5.1 (Edition Shelf & Mood Filters):** THE library view (`src/routes/index.tsx`, state in `src/lib/library.ts`) SHALL group the 7 launch tales (then the 3 stretch tales as "Coming") by nocturnal mood (`All`, `Dusk · Gentle`, `Evening · Night`, `Late Night · Full Dark`, plus a `Family Mode` toggle that hides `full-dark` tales) and badge each card with its honest editorial/audio status (`Full main telling`, `Modern Boko draft`, `Human Narration`, or `Text Preview`).
2. **R5.2 ("Continue Tonight" Resume):** WHENEVER the reader advances a beat, changes fright level, or throws stones, the app SHALL persist `{ taleId, beatIdx, frightMode, updatedAt }` in `IndexedDB` (`localStorage` fallback) and surface a one-tap `"Continue tonight"` banner on the Edition Shelf.
3. **R5.3 (Personal Wordbook, Bookmarks & Anki CSV Export):** WHEN a reader saves a word from `#note-popover` or bookmarks a beat (`#btn-bookmark-beat`), the app SHALL persist the entry locally, update `#saved-count-badge`, render the saved items in `#packet-dialog` (`Saved Words & Bookmarked Beats`), and export a UTF-8 BOM `.csv` file (`Hausa,POS,English Gloss,1913 Spelling,Story & Beat`) ready for Anki import.

---

## R6 — Printable Class Packet, Exam Mode, Dark Share Card & Mistake Report

**User Story:** As a Hausa teacher or reader sharing a quote, I want a one-click printable interlinear Class Packet (`@media print` + `.md`), an Exam/Recitation mode, a soot-and-amber Dark Share Card PNG generator, and a zero-login Mistake Report sheet.

### Acceptance Criteria

1. **R6.1 (Printable Class Packet & Markdown Export):** WHEN the user opens `#packet-dialog`, the system SHALL generate an interlinear Hausa/English breakdown of all beats in the current tale, a complete vocabulary table (`Hausa`, `POS`, `English`, `1913 -> Modern Boko`), 3 comprehension/discussion prompts, a `@media print` stylesheet (`src/styles/print.css`) for clean A4/Letter PDF printing, and a `.md` download button.
2. **R6.2 (Exam / Recitation Mode):** WHEN `#chk-exam` is enabled in Settings, the stage SHALL mask English translations (`filter: blur(5px)`) and hide vocabulary dotted underlines until hovered/focused or revealed, allowing oral recitation and classroom testing.
3. **R6.3 (Dark Share Card PNG & Mistake Report Sheet):** `#share-dialog` SHALL render the current beat's Hausa, English, and archival attribution onto a `1080x1350` soot-and-amber HTML5 `<canvas>` with one-tap PNG download (`#btn-download-share`), and `#report-dialog` SHALL capture beat-pinned orthography/translation/scan-box feedback and send it to the `submitMistakeReport` server function (Zod-validated, rate-limited, stored in D1). WHEN the reader is offline, the report SHALL wait in a local outbox and be sent when the connection returns, and the sheet SHALL say so.

---

## R7 — Per-Tale Offline Packs & Installable PWA

**User Story:** As a reader on a low-end Android phone with intermittent connectivity, I want to install Tatsuniya as a PWA and download or remove individual `~3–5 MB` offline tale packs with clear progress and storage size indicators.

### Acceptance Criteria

1. **R7.1 (Web App Manifest & Service Worker Shell):** THE application SHALL ship `public/manifest.webmanifest` (soot `#09070a` theme/background, standalone display, icons) and a service worker precaching the prerendered shell routes, the client-only reader route, self-hosted `.woff2` fonts (`Gentium Plus`, `Cormorant Garamond`), and `public/data/tales/index.json`. IF a PWA plugin conflicts with TanStack Start prerendering, THEN the service worker SHALL be hand-written (`public/sw.js`).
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
3. **R9.3 (Night Edition & Course Licence Waitlist):** THE Pricing / Waitlist sheet SHALL present the free 3-tale tier, the `Night Edition` full 7-tale offline bundle waitlist (stretch tales arrive as updates if built), and the university/department `Course Licence` inquiry form. Both forms SHALL submit through the `submitWaitlist` server function (Zod-validated, rate-limited, stored in D1), collect nothing beyond what the visitor types (email, tier, optional institution), and load zero payment SDK scripts.

---

## R10 — Offline Compatibility & Cloudflare Workers Deployment

**User Story:** As a judge opening the mock from disk (`file://`) or the deployed app over HTTPS, I want zero broken modules, zero external font/CDN requests, and a reproducible deploy.

### Acceptance Criteria

1. **R10.1 (Offline Zero-Error Guarantee):** OPENING `mocks/theater/index.html` over `file://`, or the built app via `vite preview` on `http://127.0.0.1`, at `360x800`, `390x844`, and `1440x900` SHALL produce `0` console errors, `0` failed network requests, and `0` external requests (`fonts.googleapis.com` and `fonts.gstatic.com` completely absent).
2. **R10.2 (Reproducible Build & Verification):** RUNNING `node .kiro/hooks/tests/run.mjs` and `node scripts/verify-tales.mjs` from the repository root SHALL exit `0` and verify all tales, hooks, and inline bundles before deployment.
3. **R10.3 (Workers Deployment):** THE app SHALL deploy with `wrangler deploy` to Cloudflare Workers with static assets and a D1 binding, from a committed `wrangler.jsonc` with a pinned `compatibility_date` and no secrets, served on a subdomain of the owner's portfolio domain through a Workers custom domain (`routes: [{ pattern, custom_domain: true }]`; the zone is on Cloudflare). D1 migrations SHALL be applied with `wrangler d1 migrations apply` before the deploy that needs them.
4. **R10.4 (Directory Routes):** Routes SHALL use TanStack Router file-based **directory routes** (one folder per URL segment, `index.tsx` for the page, `route.tsx` for a layout). Flat dot-named route files (for example `tales.$slug.read.tsx`) SHALL NOT be used.


---

# Part B — Design

## 1. System Architecture & Locked Reference Mock

Tatsuniya is an offline-first web app and PWA built with **TanStack Start + the Cloudflare Vite plugin**, deployed to **Cloudflare Workers with static assets** on a subdomain of the owner's portfolio (see `.kiro/steering/start-on-cloudflare.md`). Its locked visual and interaction reference is `mocks/theater/index.html`, which runs directly over `file://` and HTTP with self-hosted `.woff2` fonts (`Gentium Plus` & `Cormorant Garamond`), 100% unabridged Story 86 (`auta-dodo`) in Schema v2, and the interactive Seven Stones climax. The locked creature medium is the 2.5D painted cutout + Canvas 2D lamp lighting proven in `mocks/monster-compare/`.

**Runtime shape:**
- **Shell routes are prerendered** (shelf, tale landing pages, About & Sources, Pricing, `/judges`). The **reader route is client-only** (no server rendering of the stage): it mounts the stage engine into `#stage-viewport` once, and React never renders inside the stage.
- **The stage engine stays framework-free** (`src/stage/*.js`, ported from `mocks/theater/`). React owns the page chrome and dialogs' open/close state only; the engine owns the DOM inside `#stage-viewport`.
- **Static assets:** tale JSON, plates, cutout sprites, scans and audio ship as Workers static assets from `public/`. Audio moves to R2 only if pack size demands it.
- **Backend:** exactly two server functions, `submitWaitlist` and `submitMistakeReport`, each validated with Zod, rate-limited, and written to **D1** (`waitlist`, `mistake_reports`). Reading a tale never needs the network once its pack is cached. No accounts, no payments, no personal data beyond an email the visitor typed.
- **Routing:** TanStack Router file-based routing with **directory routes, not flat dot-named files**: one folder per URL segment, `index.tsx` for the segment's page and `route.tsx` for a layout. Never `tales.$slug.tsx`-style flat names.
- **Versions and wiring:** exact pinned versions and the `vite.config.ts` / `wrangler.jsonc` shapes live in `.kiro/steering/start-on-cloudflare.md` (checked against npm and the Cloudflare/TanStack docs on 2026-11-15); re-check before using a Start API from memory.

```
tatsuniya/
  LICENSE                       # OSI MIT License (1913/1914 texts & scans Public Domain)
  docs/
    product-and-architecture-plan.md  # product scope, tiers, schedule
    build-plan.md               # this file
  .kiro/
    steering/                   # Architectural & cultural guardrails
    hooks/                      # Fail-closed PreToolUse hooks + scripts/lib.mjs + tests/run.mjs
  corpus/
    candidates.json             # 30 candidate tales metadata
    candidates/*.md             # Raw & cleaned Rattray (1913) + Tremearne (1913/1914) texts
  mocks/theater/                # Locked self-contained 2.5D showcase mock (file:// + HTTP ready)
    index.html                  # Canonical single-stage + dialogs DOM contract
    motion-theater.css          # Single-source --soot/--lamp/--lx/--ly/--creep/--dawn token contract
    motion-theater.js           # Viewport-clamped hotspots, Seven Stones, Source, Packet, Share, Report
    tatsuniya-shadows.js        # 2D canvas silhouettes, eyes-in-dark, embers (zeroed in Reduced Motion)
    tatsuniya-audio.js          # WebAudio drone (55/55.9/82.4 Hz), wind, heartbeat, stone sizzle, dawn triad
    fonts/                      # Self-hosted Gentium Plus & Cormorant Garamond .woff2 + fonts.css
    data/tales/
      86-auta-da-dodo.json      # Schema v2 unabridged Lead Tale 86 (404/404 HA tokens = 100%)
      86-auta-da-dodo-inline.js # Byte-synced file:// fallback verified by scripts/check-tale-sync.mjs
  scripts/
    check-tale-sync.mjs         # Verifies inline JS fallback === JSON
    compile-tales.mjs           # Applies the 5 cleanup rules to corpus/candidates/*.md -> v2 JSONs
    verify-tales.mjs            # R8 6-point automated quality gate (schema, sha256, fright, audio, glyphs, 360px/1440px bounds)
  mocks/monster-compare/        # Locked 2.5D painted-cutout creature medium (Canvas 2D source-atop lighting)
  package.json                  # Exact-pinned TanStack Start, Router, Cloudflare Vite plugin, wrangler, zod
  vite.config.ts                # tanstackStart() + cloudflare() plugins, prerender list for shell routes
  wrangler.jsonc                # Worker + static assets + D1 binding; pinned compatibility_date; no secrets
  migrations/
    0001_waitlist_reports.sql   # D1: waitlist(email, tier, created_at), mistake_reports(tale, beat, source_page, type, note, created_at)
  public/
    manifest.webmanifest        # Installable PWA manifest
    sw.js                       # Service worker (hand-written if the PWA plugin fights prerendering)
    fonts/                      # Self-hosted Gentium Plus & Cormorant Garamond .woff2
    data/tales/                 # index.json + the 7 launch compiled v2 tale JSONs (and any built stretch tale)
    art/                        # WebP/AVIF scene plates + WebP/PNG painted monster cutouts
    scans/                      # 1913/1914 archival page scans (proof of origin in #source-dialog)
    audio/                      # 24kbps Opus human narration (auta-dodo) + optional Spitch tracks
  src/
    router.tsx                  # createRouter with the generated routeTree
    routes/                     # Directory routes, one folder per URL segment (no flat dot-named files)
      __root.tsx                # <html> shell, fonts.css, tokens, header, dialogs root
      index.tsx                 # /            Edition Shelf (Dusk/Evening/Late Night), "Continue tonight"
      tales/
        index.tsx               # /tales       redirect to the shelf, or a plain list for no-JS crawlers
        $slug/
          index.tsx             # /tales/:slug       tale landing page (prerendered): title, source, content notes
          read/
            index.tsx           # /tales/:slug/read  client-only reader: mounts the stage engine once
      judges/
        index.tsx               # /judges      90-second guided tour
      sources/
        index.tsx               # /sources     About & Sources, Option B Ajami archive links, MIT/PD credits
      pricing/
        index.tsx               # /pricing     free tier, Night Edition + Course Licence waitlist form
    server/
      waitlist.ts               # submitWaitlist server function: Zod + rate limit + D1 insert
      mistake-report.ts         # submitMistakeReport server function: Zod + rate limit + D1 insert
    stage/                      # Framework-free engine ported from mocks/theater + mocks/monster-compare
      mount.js                  # mountStage(el, tale, settings) -> { destroy } ; the only React<->engine seam
      gate.js                   # Local-clock Tsinke + "Ga ta nan" call/response + [inert] stage mask
      stage.js                  # 2.5D parallax, cover-crop hotspot clamping, Full Dark lamp reveal, Seven Stones
      monster-25d.js            # Painted cutout sprites, source-atop lamp shading, ember eyes
      player.js                 # Audio cadence, word-token sync, [t0..t1] word clip seek, speed/loop
      audio.js                  # WebAudio sound bed (from tatsuniya-audio.js)
      source-sheet.js           # 2-up 1913/1914 scan viewer, <mark> highlight, 1913->Boko diff, Option B archive links
    lib/
      library.ts                # IndexedDB progress, "Continue tonight", per-tale offline packs (Cache Storage)
      workbench.ts              # Class Packet (@media print + .md), Exam Mode, Wordbook + Bookmarks + Anki CSV
      settings.ts               # Fright level (Gentle/Night/Full Dark/Nightmare), Reduced Motion, EN layer, Exam Mode
    styles/
      tokens.css                # --soot/--lamp/--lx/--ly/--creep/--dawn (from motion-theater.css)
      print.css                 # Class Packet @media print
```

---

## 2. Token & DOM Contract (Locked from `mocks/theater/`)

### 2.1 CSS Custom Properties (`:root` in `motion-theater.css` & `src/styles/tokens.css`)
Each of the six core tokens is declared once on `:root`:
- `--soot: #09070a` — deep nocturnal ground
- `--lamp: #f2a83b` — fitila amber flame
- `--lx: 50%`, `--ly: 44%` — pointer/touch-tracked lamp origin in viewport percentages
- `--creep: 0` — `[0..1]` monster encroachment scalar (driven 35% faster while unlit in `full-dark`; forced to `0` under `prefers-reduced-motion: reduce` or `Gentle`)
- `--dawn: 0` — `[0..1]` dawn release scalar triggered when the 7th heated stone strikes Dodo

### 2.2 Viewport-Clamped Hotspot Positioning (`R2.3`)
Painted scene plates (`1200x900`, `4:3`) render with `object-fit: cover` inside `#stage-viewport`. `positionHotspots()` computes each hotspot's cover-crop coordinates and clamps its center `(px, py)` using the pin's actual rendered dimensions:
```js
const pinW = pin.offsetWidth || 180;
const pinH = pin.offsetHeight || 38;
const halfW = Math.ceil(pinW / 2) + 8;
const halfH = Math.ceil(pinH / 2) + 4;
const minY = minSafeY + halfH;
const maxY = Math.max(minY, maxSafeY - halfH);
px = Math.max(halfW, Math.min(view.width - halfW, px));
py = Math.max(minY, Math.min(maxY, py));
```
Because `.hotspot-pin` uses `transform: translate(-50%, -50%)`, clamping `px` to `[halfW, view.width - halfW]` guarantees `rect.left >= 8` and `rect.right <= view.width - 8` on `360px` phones even for wide labels like `"Old Woman's Hearth Lamp"`.

---

## 3. Canonical Tale JSON Schema v2 & Seven-Tale Corpus Pipeline (`R1`)

### 3.1 The 7 Launch Tales and 3 Stretch Tales (`public/data/tales/index.json`)
Source of truth: `corpus/candidates.json` (`launch: "locked"` or `"stretch"`). The 7 launch tales are fully playable; rows 8 to 10 are stretch tales shown as "Coming". Rows are in build order, which is the native-review order (D22).

| # | Slug | Collection & No. | Tier (`fright.level`) | Interactive / Special | Audio Plan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `auta-dodo` | Tremearne 1913/1914 No. 86 | `full-dark` (Night 3) | `seven-stones` on Beat 4 | Lead human narration (text cadence until recorded) |
| 2 | `gizo-greedy-birds` | Tremearne 1913/1914 No. 36 | `gentle` (Night 1) | Borrowed feathers falling; free tier | Text + Spitch / cadence |
| 3 | `lion-leopard` | Rattray 1913 Vol. 2 No. 22 | `gentle` (Night 1) | Hyena's chant (`isChant: true`); 2-up Ajami proof of origin; free tier | Text + Spitch / cadence |
| 4 | `dodo-magic-door` | Tremearne 1913/1914 No. 14 | `full-dark` (Night 3) | "Zirka buɗe" password, talking spittle in the dark | Text + Spitch / cadence |
| 5 | `water-of-ladi` | Rattray 1913 Vol. 2 No. 23 | `night` (Night 3) | Sung door refrain; preserves Hyena lisp (`Fajimata`); 2-up Ajami proof of origin | Text + Spitch / cadence |
| 6 | `cheated-death` | Tremearne 1913/1914 No. 96 | `full-dark` (Night 3) | Ride to Death's town and the chase | Text + Spitch / cadence |
| 7 | `baby-witch-town` | Rattray 1913 Vol. 1 No. 8 | `full-dark` (Night 3) | Witch violence told by darkness and sound only, never drawn; 2-up Ajami proof of origin | Text + Spitch / cadence |
| 8 | `goat-hyena` (STRETCH, Coming) | Tremearne 1913/1914 No. 23 | `night` (Night 2) | Call-and-response bluff ("Na kashe giwa goma") | Text + Spitch / cadence |
| 9 | `gizo-hyena-cubs` (STRETCH, Coming) | Tremearne 1913/1914 No. 18 | `night` (Night 2) | "Naku duka" (For-you-all) | Text + Spitch / cadence |
| 10 | `gizo-lion` (STRETCH, Coming) | Rattray 1913 Vol. 2 No. 27 | `night` (Night 2) | Red-hot skewers ("Chuwai!"), kazaura tree; 2-up Ajami proof of origin | Text + Spitch / cadence |

Reserves (not in the catalogue): `jerboa-lion` (Tremearne 25), `gizo-guinea-fowl` (Tremearne 24). No launch tale uses `dilemma-vote`.

### 3.2 `scripts/compile-tales.mjs` Cleanup Rules
1. Splits Tremearne comparative appendices (`"In a variant..."`, `L.T.H.`, `Fig. ...`) out of `## English` into `source.editorialNotes`.
2. Strips Rattray Ajami-OCR artifacts and running headers while preserving dialect/character speech (`Fajimata`).
3. Segments the unabridged main telling into beats where `beats.map(b => b.ha)` contains 100% of the main telling's Hausa word tokens and every `beat.words[]` array has 1:1 token parity with `beat.ha`.
4. Computes `review.haSha256 = sha256(beats.map(b => b.ha.trim()).join("\n"))`.

---

## 4. Fright Engine, Seven Stones & WebAudio Sound Bed (`R3`)

- **Unlit Creep Loop (`stage.js`):** On beats with `dread[i] >= 0.5` in `full-dark` mode, a `requestAnimationFrame` loop (disabled when `state.reducedMotion` or `state.frightMode === "gentle"`) checks the distance between `--lx/--ly` and the monster hotspot. When unlit, `--creep` advances at `1.35x` normal rate; holding the lamp beam over the monster halts and pushes back `--creep`.
- **Seven Stones (`#stones-bar`):** Activated when `tale.fright.interactive === "seven-stones"` on the peak monster beat (`Beat 4` of `auta-dodo`). Displays 7 stone dots (`#stones-dots`), `#btn-throw-stone`, and `#btn-skip-stones`. Throwing all 7 stones triggers `ambient.playDawnChord()`, sets `--dawn: 1`, and unlocks the morning transition.
- **Ajami Decision (`Option B — Locked`):** No beat-level `#chk-ajami` or `#sub-ajami-wrap` in the reader stage. Ajami is presented strictly as archival proof of origin in `#source-dialog` (2-up scan leaf on Rattray tales) and via direct Internet Archive links on Sources.

---

## 5. Edition Shelf, `IndexedDB` State, Wordbook & Offline Packs (`R5`, `R7`)

- **Local Persistence (`src/lib/library.ts` & `src/lib/workbench.ts`):**
  - `tatsuniya.progress.v2`: `{ lastTaleId, tales: { [slug]: { beatIdx, frightMode, completed, updatedAt } } }`
  - `tatsuniya.savedWords.v2`: `Array<{ w, pos, gloss, diff1913, taleId, beat, sourcePage }>`
  - `tatsuniya.bookmarks.v2`: `Array<{ key, taleId, beat, ha, en, sourcePage }>`
  - `tatsuniya.reports.v2`: `Array<{ tale, beat, sourcePage, type, note, ts }>` (an outbox: reports made offline wait here and are sent by `submitMistakeReport` when the connection returns, then removed)
- **Per-Tale Offline Cache (`Cache Storage`):**
  - Clicking `"Download offline (~3.4 MB)"` on a tale fetches its JSON, scene WebP/AVIF plates, cutout sprites, scan leaves, and `.opus` audio (if any) into `caches.open("tatsuniya-tale-" + slug + "-v2")`, updating a progress pill and supporting one-tap `"Remove offline pack"`.
  - The service worker precaches the prerendered shell routes, fonts and `data/tales/index.json`, and serves the client-only reader route from cache when offline.

### 5.1 Server Writes (`D1`, `R6.3`, `R9.3`)
- `submitWaitlist({ email, tier: "night-edition" | "course-licence", institution? })` and `submitMistakeReport({ tale, beat, sourcePage, type, note })` are TanStack Start server functions. Each parses input with a Zod schema, rejects oversized fields, applies the `WRITE_LIMITER` Workers rate-limit binding keyed on `cf-connecting-ip`, and inserts one row into D1 with a prepared statement.
- These are the only network writes. Nothing else calls the server; reading a tale never does.
- No secrets in the repo: bindings and any keys live in `wrangler` env/secrets.

---

## 6. Automated Quality Gate (`scripts/verify-tales.mjs`) & Kiro PreToolUse Hooks (`R8`)

### 6.1 Fail-Closed PreToolUse Hooks (`.kiro/hooks/`)
All three hooks (`fright-budget`, `reduced-motion-fallback`, `silence-check`) share `.kiro/hooks/scripts/lib.mjs`:
1. Read the JSON tool event from `stdin` (`{ tool_name, tool_input }`). Any empty, non-JSON, missing-path, or multi-file patch payload exits `2` (`fail closed`).
2. Extract the target path. If the path is outside the hook's scope, exit `0` immediately (`allow()`), ensuring unrelated writes are never blocked.
3. Rebuild the whole file as it would be after the write (`resultingFile()`: full-file content, or the on-disk file with the `strReplace` applied; patches fall back to checking their added lines) and compare its violations with the file on disk (`blockOnNew()`). Only violations the write introduces are blocked; an edit that fixes or leaves untouched an existing problem is allowed (`exit 0`). JS reduced-motion rules still judge only the new code. Every block is appended to `.kiro/hooks/logs/blocks.jsonl`.
4. Tested across all 5 Kiro payload shapes (`fs_write create`, `CLI write`, `IDE fs_write`, `strReplace`, `apply_patch`) by `node .kiro/hooks/tests/run.mjs`.

### 6.2 `scripts/verify-tales.mjs` CLI Gate
Validates all tale JSONs (`mocks/theater/data/tales/*.json` and `public/data/tales/*.json`), checks `haSha256`, verifies `scripts/check-tale-sync.mjs`, verifies self-hosted font files exist in `fonts/`, and verifies that every hotspot in every beat stays within `[8, width - 8]` at `360x800` and `1440x900`.


---

# Part C — Tasks (build order)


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

- [ ] **Group 2B: TanStack Start Scaffold on Cloudflare Workers (`R10.3, R10.4`)**
  - [ ] 2B.1 Re-check the versions table in `.kiro/steering/start-on-cloudflare.md` against npm, then scaffold `package.json` with those exact versions, `vite.config.ts` and `wrangler.jsonc` as shown there (Cloudflare plugin on the `ssr` environment, `main: "@tanstack/react-start/server-entry"`, D1 + rate-limit bindings, pinned `compatibility_date`, no secrets), and run `wrangler types`. `vite dev` serves a blank root route with `0` console errors.
  - [ ] 2B.2 Create the directory route tree from Part B §1 (`src/routes/__root.tsx`, `index.tsx`, `tales/$slug/index.tsx`, `tales/$slug/read/index.tsx`, `judges/index.tsx`, `sources/index.tsx`, `pricing/index.tsx`); no flat dot-named route files. Prerender the shell routes; mark the reader route client-only.
  - [ ] 2B.3 Port the mock's engine into `src/stage/` (`stage.js`, `player.js`, `audio.js`, `gate.js`, `source-sheet.js`, plus `monster-25d.js` from `mocks/monster-compare/`) behind a single `mountStage(el, tale, settings) -> { destroy }`, and port `motion-theater.css` tokens to `src/styles/tokens.css`. `/tales/auta-dodo/read` matches the mock at `360x800` and `1440x900` with `0` external requests and React rendering nothing inside `#stage-viewport`.
  - [ ] 2B.4 Add `migrations/0001_waitlist_reports.sql` and the `submitWaitlist` / `submitMistakeReport` server functions (`src/server/`) with Zod schemas (`.validator(schema)`), size limits and the `WRITE_LIMITER` rate-limit binding keyed on `cf-connecting-ip`; test valid, invalid and over-limit submissions against local D1.

- [ ] **Group 3: Automated Quality Gate (`scripts/verify-tales.mjs`) (`R8.1, R10.2`)**
  - [ ] 3.1 Implement `scripts/verify-tales.mjs` to validate all compiled tale JSONs (`schemaVersion: 2`, `haSha256`, `beat.words[]` 100% token parity with `beat.ha`, fright budget & silence rules, audio duration vs `words[last].t1`, NFC hooked-letter glyph coverage in `Gentium Plus`, and `360x800` / `1440x900` hotspot viewport bounds).

- [ ] **Group 4: 10-Tale Corpus Cleanup & Schema v2 Compilation (`R1.1, R1.2, R1.3`)**
  - [ ] 4.1 Build `scripts/compile-tales.mjs` implementing the 5 mandatory corpus cleanup rules (strip Tremearne variant appendices into `source.editorialNotes`, strip Rattray Ajami-OCR noise, clean running headers/footnotes while preserving `Fajimata` dialect, set adult `fright` levels + `contentNotes`, and verify 100% main-telling token parity).
  - [ ] 4.2 Compile all 7 locked launch tales in D22 build order (`auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`; the stretch tales `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion` only if time remains), taking titles, sources and nights from `corpus/candidates.json` only, into `public/data/tales/<slug>.json` + `public/data/tales/index.json` and pass `node scripts/verify-tales.mjs`. Apply the `baby-witch-town` staging rule (R1.1): no plate, silhouette or hotspot depicts its violence.

- [ ] **Group 5: Edition Shelf Library, "Continue Tonight" & Offline Pack Manager (`R5.1, R5.2, R7`)**
  - [ ] 5.1 Build the Edition Shelf (`src/routes/index.tsx`, state in `src/lib/library.ts`) with nocturnal mood filters (`All`, `Dusk · Gentle`, `Evening · Night`, `Late Night · Full Dark`, plus `Family Mode`), honest review/audio badges, and `"Continue tonight"` resume banner backed by `IndexedDB` (`localStorage` fallback).
  - [ ] 5.2 Implement per-tale `Cache Storage` offline pack download/delete (`tatsuniya-tale-<slug>-v2`) with byte progress and storage size indicators, plus `public/manifest.webmanifest` and a service worker precaching the prerendered shell routes and the client-only reader route (hand-write `public/sw.js` if a PWA plugin fights Start's prerendering).

- [ ] **Group 6: Wordbook, Bookmarks, Printable Class Packet & Share/Report Sheets (`R5.3, R6`)**
  - [ ] 6.1 Wire `src/lib/workbench.ts` for persistent Wordbook + Bookmarks across all launch tales, UTF-8 BOM Anki `.csv` export, interlinear Class Packet (`src/styles/print.css` `@media print` + `.md` export), Exam/Recitation mode, Dark Share Card `1080x1350` PNG generator, and the Mistake Report sheet sending through `submitMistakeReport` with an offline outbox.

- [ ] **Group 7: `/judges` 90-Second Guided Tour, About & Sources (Option B Ajami) & Waitlist (`R9`)**
  - [ ] 7.1 Wire the `/judges` route (`src/routes/judges/index.tsx`) and `#judge-drawer` 4-step interactive walkthrough, About & Sources (`src/routes/sources/index.tsx`) with Option B Internet Archive Ajami/Romanised links and MIT/Public Domain credits, and the `Night Edition` / `Course Licence` waitlist (`src/routes/pricing/index.tsx`) submitting through `submitWaitlist`.

- [ ] **Group 8: Human Narration (`auta-dodo`), Spitch Listening Test & Final Verification (`R1.4, R8, R10`)**
  - [ ] 8.1 Run the Section 9 Spitch listening & forced-alignment test on `auta-dodo` Clips A–D; integrate the human narration recording for `auta-dodo` (`public/audio/86/*.opus`) and native reviewer sign-off (`review.status = "reviewed"`).
  - [ ] 8.2 Run `node .kiro/hooks/tests/run.mjs` and `node scripts/verify-tales.mjs` plus end-to-end `360x800`, `390x844`, and `1440x900` browser verification (`0` console errors, `0` external requests, `0` overflowing hotspots).

- [ ] **Group 9: Deploy to Cloudflare Workers (`R10.3`)** — needs the owner's go-ahead (live deploy)
  - [ ] 9.1 Create the D1 database, apply `wrangler d1 migrations apply` to the remote database, and `wrangler deploy`. Attach the portfolio subdomain through the `custom_domain: true` route in `wrangler.jsonc` (no hand-made DNS record). Re-run the 8.2 browser checks against the deployed URL.
