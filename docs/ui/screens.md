# Tatsuniya: screen list

Written 17 Nov 2026 from `mocks/theater/index.html` (the locked reader, `contract/stage-contract.json`), `mocks/monster-compare/index.html` (the locked creature medium), `.kiro/specs/*` and `docs/interfaces.md`. Pinned by `IFACE 10.1` and `IFACE 3.2`. Status per screen: `mock` (exists in `mocks/`), `new` (specified, no mock yet). Nothing here is measured in a browser by this document; the 360x800 and reduced-motion lines are what the specs require and what the mock's CSS is seen to do (media queries at 380, 480, 520, 660, 680 px and `prefers-reduced-motion`, `data-reduced-motion`), to be proven by the Playwright tasks named.

## Source of truth for the build

The mock `mocks/theater/` is the visual and DOM baseline. Match it first; where a screen is not in it, build from the spec and the tokens. Do not fall back to default component-library styling. Every DOM id below is either a contract id (`contract/stage-contract.json`) or tagged **new**; new ids are added to the contract only with the owner's approval (`TATSU-R3.3`).

Viewports: every screen is designed at 360x800 first (`READ-R10.1`), checked at 390x844 and 1440x900. Touch targets are at least 44x44 px, text at least 12 px (the mock has several 11 px rules at lines 512, 575, 705, 800 and 965 of `motion-theater.css`; they are defects to fix, TATSU-SI-34), contrast AA, status never by colour alone.

## Design direction (from the mock and the steering)

**Idea.** A night stage lit by one oil lamp (*fitila*). The reader holds the lamp; what the lamp does not touch is soot. It is a scholarly edition on a theater stage: the Hausa line leads, English follows, the printed page is one tap away.

**Tokens.** Six, each declared once on `:root`: `--soot #09070a` (ground), `--lamp #f2a83b` (flame), `--lx` and `--ly` (lamp origin, percent), `--creep` (0 to 1), `--dawn` (0 to 1). Everything else (type scale, spacing, secondary colours) lives in `src/styles/tokens.css` and is not locked.

**Type.** Gentium Plus for Hausa and English body (hooked letters `ɓ ɗ ƙ ƴ`), Cormorant Garamond for display and eyebrows. Both self-hosted; no third-party font at runtime.

**Components.** Circle navigation and play buttons; a segmented control (`.seg-btn`) for modes; sheet dialogs (`.sheet-dialog`) with a close button, an eyebrow and a title; native `popover` for the More menu and the word note; pills for Hausa glosses of labels (`(asali)`, `(saiti)`); a stones track of seven dots.

**Do not.** Add a beat-level Ajami toggle (Option B); use a bright background; autoplay sound; flash faster than three per second; draw the `baby-witch-town` violence.

## Screen index

| Id | Screen | Route or trigger | Status | Spec |
|---|---|---|---|---|
| S1 | Edition Shelf | `/shelf` (D18) | new | LIB |
| S2 | Tale landing | `/tales/:slug` | new | LIB |
| S3 | Reader stage | `/tales/:slug/read` | mock | READ |
| S4 | Threshold gate (opening ritual) | on entering S3 | mock (`#ritual-dialog`) | READ |
| S5 | Word note popover | token tap in S3 | mock | READ |
| S6 | Source sheet | `#btn-source` | mock | READ |
| S7 | Settings sheet | `#btn-settings` | mock | READ, FRIGHT, PACK |
| S8 | More menu | `#btn-more` | mock | READ |
| S9 | Share card sheet | `#act-share` | mock | PACK |
| S10 | Class handout and wordbook sheet | `#act-packet` | mock | PACK, LIB |
| S11 | Report a mistake sheet | `#act-report` | mock | PACK |
| S12 | Seven Stones bar | beat with `interactive` | mock | FRIGHT |
| S13 | 90-second tour | `/judges`, `#btn-judge-tour` | mock (drawer) | JUDGE |
| S14 | Sources and provenance | `/sources` | new | JUDGE |
| S15 | Pricing and waitlist | `/pricing` | new | JUDGE |
| S16 | Offline states (not downloaded, fallback) | offline navigation | new | LIB |
| S17 | Creature medium prototype | `mocks/monster-compare/index.html` | mock (not shipped) | FRIGHT |
| S18 | Not found | any unknown path | new | DEPLOY |

---

## S1. Edition Shelf (`/shelf`; `/` is the marketing home, D18 MKT-OP1) [new]

**Purpose.** Pick a tale for tonight.
**Data.** `public/data/tales/index.json` (`docs/interfaces.md` 1.2); progress and settings stores (section 8).
**Layout at 360x800.** One column. Header with the brand and the 90s Tour pill. A "Continue tonight" banner (only if a record exists), mood filters as a horizontally wrapping row (`All`, `Dusk`, `Evening`, `Late Night`; no horizontal scroll), a Family Mode switch, then seven launch tale cards grouped by tier, in build order, then the three stretch tales as "Coming" cards (D22).
**Card.** Title (en and ha), source line (collection and story number), minutes, fright level badge (text: `Gentle`, `Night`, `Full Dark`, `Nightmare`; D15), honest status badge (`Full main telling`, `Modern Boko draft`, `Human narration`, `Text preview`), a `Free` marker when flagged, pack state and the Download / Remove button. A stretch card shows the title, source, fright level and the label `Coming` (`Coming · Text Preview` where only its text exists; `Complete` is shown only for a reviewed finished tale, TATSU-R2.1), with no Free marker, no Read link and no Download button; the shelf says "Seven tales, with more to come" (D22, LIB-R1.7).
**States.** Loading (skeleton, no layout shift); empty filter (never empty with the seven launch tales, but Family Mode can hide four (the full-dark launch tales: `auta-dodo`, `dodo-magic-door`, `cheated-death`, `baby-witch-town`): the empty state says "No tales match; turn off Family Mode"); offline (cards for downloaded tales show `Ready offline`, others show `Not downloaded`); storage unavailable (no Continue banner, nothing else changes).
**Reduced motion.** No card entrance animation; the banner appears without a slide.
**360x800.** Cards full width; the Download button at least 44 px tall; filters wrap into two rows.
**Tests.** `LIB 2.1` (`tests/e2e/shelf.spec.ts`), `LIB 2.2`.

## S2. Tale landing (`/tales/:slug`) [new]

**Purpose.** Know what you are about to read.
**Data.** The tale's `index.json` entry and, prerendered, its title, `source`, `contentNotes`, `fright.level` and `provenanceLabel`.
**Content.** Title, collector credit, pages, the content-notes list, the fright level with a one-line meaning, the provenance label, the audio badge, the Read button (to `/tales/:slug/read`), Download offline, and the link to the source on archive.org.
**States.** Full Dark: a notice "This tale is told in the dark" with the notes, shown before Read. Unreviewed text: the "Modern Boko draft" label near the title. No audio: "Text preview".
**Reduced motion.** Static.
**360x800.** Single column; Read is the first control in tab order after the title.
**Tests.** `TATSU 3.4` (`tests/e2e/tale-landing.spec.ts`), `FRIGHT 3.3`.

## S3. Reader stage (`/tales/:slug/read`) [mock]

**Purpose.** Hear and read one tale beat by beat on the lamp-lit stage.
**Layers (contract ids).** `#theater-shell` > `#stage-viewport` > `#parallax-rig` > `#plane-bg` (`#stage-art`, `#stage-art-next`), `#plane-mid` (`#svg-courtyard-mid`, `#dodo-threat-plane`), `#hotspot-plane` (`.hotspot-pin` buttons); then `#shadow-canvas`, `#plane-fg`, `#fitila-veil`, `#stage-cue`.
**HUD.** `#stage-hud`: `#story-kicker` (collection, number, pages, scene), `#audio-badge`, `#stones-bar` (S12), captions (`#sub-boko-wrap` > `#sub-boko`, `#sub-en`, `#hikima-card` with `#hikima-ha`, `#hikima-en`), and the bottom bar: `#steps`, `#beat-counter`, `#btn-prev`, `#btn-play` (`#play-voice-ring`, `#play-icon`), `#btn-next`, `#btn-source`, `#btn-settings`, `#btn-more`. **New ids:** `#threshold-gate` (S4) and `#player-bar` (the bottom bar's wrapper, to carry the 44 px rule).
**Data.** The tale JSON; `settings`; the progress record (`beatIdx`, `stonesThrown`).
**Word tokens.** Each word of `beat.ha` is a `button.word-token` (the mock uses `span.sub-word`; the class changes, not an id). Annotated words have a dotted underline; the current word is marked while audio or the cadence preview plays.
**States.** Gate pending (stage inert and masked); idle; playing (audio or cadence preview, current word marked); end of tale (hikima shown on the last beat, then "Back to shelf"); no plate (soot ground plus alt text); error (an `error` event shows a one-line notice in `#stage-cue`).
**Fright (see FRIGHT).** Full Dark narrows the lamp on `dread >= 0.7`; `--creep` rises while the monster is unlit; scare events within the tale's dread budget (D5). Nightmare: Full Dark plus events up to score 5 (D15). Night: narrowing and sound, no peak. Gentle: none of it.
**Reduced motion.** `data-reduced-motion="true"` and the media query: parallax drift frozen, `--creep: 0`, embers and eyes still, no shock, no vibration, the monster visible as a still where the beat needs it; the cadence preview still advances.
**Headphones prompt and vibration switch (FRIGHT 2.6, SF-8; new ids, added to the reader, not to the stage contract).** `#headphones-prompt` (inside `#stage-hud`, `hidden` by default) shows "Best with headphones" before a tale at Night or above, until the reader answers it. Its two buttons are `#btn-headphones-on` ("Sound on": turns sound on and closes it) and `#btn-headphones-skip` ("Without sound": closes it; not yet remembered, so it returns on the next open, N-11). It is not shown in Gentle or when WebAudio is missing, and nothing sounds before "Sound on" or another first tap. The settings sheet gains `#lbl-vibration` with `#chk-vibration` ("Vibration on the worst moments"), `hidden` unless `navigator.vibrate` exists (FRIGHT-R11.3); it is off until the reader turns it on, and it is remembered. Each control is at least 44x44 px at 360x800.
**Peaks (FRIGHT 2.8).** Every scare event goes through `routePeaks` (`src/stage/peak-wiring.js`): one played list, refusals reported as `dread-dropped` (`level`, `reduced-motion`, `budget`, `revisit`), plays reported as `dread` with `peak`. A `creature` event draws `canvas.creature-25d` in `#plane-mid` for about 4 s, only for a scene that has an `atlas`, and never in Gentle or under Reduced Motion.
**360x800.** No horizontal scroll; the bottom bar controls are at least 44x44 px and wrap without truncation; hotspot pins clamp to `[8, width - 8]`; captions scroll inside their own region if long.
**Tests.** `READ 3.2`, `READ 3.3`, `READ 3.6`, `READ 4.2`, `READ 4.3`.

## S4. Threshold gate [mock as `#ritual-dialog`; `#threshold-gate` is new]

**Purpose.** A short opening custom that sets the mood and never traps.
**Mock ids.** `#ritual-dialog`, `#ritual-clock-label`, `#ritual-title`, `#ritual-desc`, `#btn-ritual-confirm`, `#btn-ritual` (header pill "Ritual (tsinke)").
**Data.** The local hour from `settings.clock()`; a day is `06:00 <= hour < 18:00` (the mock's rule, TATSU-SI-23).
**States.** Day: the Tsinke reed-snap notice, then the call "Ga ta nan, ga ta nan ku" and the reply "Ga ta nan" (tap or spoken); Night: the call and reply only; microphone denied or absent: tap only, no error; "Enter without ritual" always available; answered: the dialog closes, the stage becomes interactive and focus goes to Play.
**Reduced motion.** No animated ring; the text changes instantly.
**360x800.** The dialog is a bottom sheet with the two buttons stacked, each at least 44 px.
**Tests.** `READ 3.1` (`tests/e2e/gate.spec.ts`).

## S5. Word note popover [mock]

**Ids.** `#note-popover` (native popover), `#note-pop-term`, `#note-pop-pos`, `#note-pop-gloss`, `#note-pop-diff`, `#btn-hear-word`, `#btn-save-word`, `#btn-note-source`.
**Data.** `beat.notes[i]` (`w`, `pos`, `gloss`, `diff1913`) and `beat.words[i]` for the audio seek.
**States.** Annotated token: shown; unannotated token: nothing opens; no audio and no Hausa voice: `#btn-hear-word` hidden; saved: the button text changes to confirm and the count badge updates; Escape closes and returns focus to the token.
**Reduced motion.** No transition.
**360x800.** Opens as a popover anchored near the token, never wider than the viewport minus 16 px.
**Tests.** `READ 3.4`.

## S6. Source sheet [mock]

**Ids.** `#source-dialog`, `#source-title`, `#src-ajami-img`, `#src-ajami-box`, `#src-left-caption`, `#src-text-img`, `#src-text-box`, `#src-text-caption`, `#src-colonial-line`, `#src-modern-line`, `#src-corpus-note`.
**Data.** `beat.sourceSpread` (images, captions, boxes), `colonial1913` against `ha`, `source.scans` links.
**Content.** Two scan leaves side by side with a `<mark>` over the current beat's box; below, the line diff "1914 printed Hausa" against "Modern Kano Boko (Draft)" with the draft label while unreviewed; the corpus note; links to archive.org.
**States.** Tremearne tale: Roman Hausa leaf and English leaf (the mock reuses the `src-ajami-*` ids for the Roman Hausa leaf, TATSU-SI-16); Rattray tale: the facing Ajami leaf and the Romanised and English leaf (Option B: proof of origin only); scan failed to load: the caption and link remain.
**Reduced motion.** No zoom animation.
**360x800.** Leaves stack vertically; each scan scrolls inside the dialog; close button at least 44 px.
**Tests.** `READ 3.5`.

## S7. Settings sheet [mock]

**Ids.** `#settings-dialog`, `#settings-title`, `[data-set-fright]` (`gentle`, `night`, `fulldark`, `nightmare`; labels "Gentle (sauƙi)", "Night (dare)", "Full Dark (duhu)", "Nightmare (tsoro)", D15; the Hausa word `tsoro` pending the Hausa reviewer's glance), `[data-set-motion]` (`full`, `reduce`), `[data-set-speed]` (`0.75`, `1`, `1.15`), `#btn-loop-toggle`, `#chk-en`, `#chk-exam`, `#chk-sound`.
**Data.** `settings` (interfaces section 3.1) and the settings store.
**States.** Fright capped by the tale's level (a `gentle` tale disables the three higher options with a text reason; Nightmare is disabled with a reason unless the tale declares it and `maxIntensity` allows it); first-ever open starts at Night, afterwards the tale's own level capped by `maxIntensity` (D16); Reduced Motion on forces Gentle; sound off by default and starts only after a gesture; Exam Mode on (PACK-R3).
**Reduced motion.** The switch is the in-app counterpart of the media query; either one applies live.
**360x800.** Segmented rows wrap; each option at least 44 px tall.
**Tests.** `FRIGHT 2.4`, `FRIGHT 2.9`, `READ 6.5`, `PACK 2.1`.

## S8. More menu [mock]

**Ids.** `#more-popover` (native popover), `#act-share`, `#act-packet` (with `#saved-count-badge`), `#act-bookmark` (with `#bookmark-state`), `#act-report`.
**Data.** The current beat (bookmark state), the saved-words list count from the wordbook store, and the tale's `sourcePage` for the report action.
**States.** Bookmarked beat shows its state in text; the saved count shows `(n)`.
**Reduced motion.** No transition. **360x800.** A native popover; items at least 44 px.
**Tests.** `READ 3.6`.

## S9. Share card sheet [mock]

**Ids.** `#share-dialog`, `#share-title`, `#share-canvas`, `#btn-download-card`.
**Data.** The current beat (`ha`, `en`, `sourcePage`), tale title, collector, provenance label.
**States.** Drawing (font loading); ready; canvas error ("Could not make the card"). The preview is scaled (the mock canvas is 900x1125; the downloaded PNG is 1080x1350, TATSU-SI-7).
**Reduced motion.** Static. **360x800.** The preview fits the width; the download button is full width.
**Tests.** `PACK 3.2`.

## S10. Class handout and wordbook sheet [mock]

**Ids.** `#packet-dialog`, `#packet-title`, `#btn-download-md`, `#btn-download-anki`, `#btn-print-packet`, `#wordbook-total`, `#wordbook-list`, `#packet-table-body`.
**Data.** `buildPacket(tale)` and the saved words.
**States.** No saved words: "No saved words yet"; with words: list with remove; export success; print view (S10 prints with `src/styles/print.css`).
**Reduced motion.** Static. **360x800.** The parallel table scrolls horizontally inside its own wrapper (the page itself does not scroll sideways); actions stack.
**Tests.** `PACK 1.1`, `PACK 1.3`, `LIB 1.4`.

## S11. Report a mistake sheet [mock]

**Ids.** `#report-dialog`, `#report-title`, `#report-form`, `#report-context`, `#report-kind`, `#report-notes`, `#report-status`.
**Data.** Current tale, beat and source page; the five report types.
**States.** Editing; invalid (field message); sent; saved offline ("Saved on this device; it will be sent when you are back online"); rate limited ("Try again later"); rejected. The mock's submit button reads "Queue Feedback Locally (Mock)" (TATSU-SI-8); the build says "Send".
**Reduced motion.** Static. **360x800.** Fields full width; `#report-status` in an `aria-live` region.
**Tests.** `PACK 4.3`.

## S12. Seven Stones bar [mock]

**Ids.** `#stones-bar`, `#stones-dots`, `#btn-throw-stone`, `#btn-skip-stones`, `#dodo-threat-plane`.
**Data.** `beat.interactive === "seven-stones"` (Beat 4 of `auta-dodo`), `stonesThrown` from the resume record.
**States.** Lamp off the monster: hint "Hold the lamp over Dodo"; lamp on: throw enabled; 1 to 6 thrown: dots used and "n of 7" text; 7 thrown or skipped: `--dawn: 1`, the dawn chord (unless sound is off) and the morning transition.
**Reduced motion.** No creep, no shock; throwing still works; skip releases the dawn without effects.
**360x800.** The bar sits above the captions; both buttons at least 44x44 px.
**Tests.** `FRIGHT 2.2` (`tests/e2e/seven-stones.spec.ts`).

## S13. 90-second tour [mock as `#judge-drawer`; route new]

**Ids.** `#btn-judge-tour`, `#judge-drawer`, `#close-judge-tour`, `#judge-open-tools`, `.judge-jump` buttons.
**Data.** `TOUR_STEPS` and `public/data/judge-facts.json`.
**Content.** Four steps (build-plan R9.1: gate and clamped hotspots; word gloss and 1913 diff; two-up source sheet; Full Dark and Seven Stones). The mock's steps differ (scene scrub, word cadence, Full Dark and stones, course packet and share card; TATSU-SI-27); the spec's four are the reading used. Ends with the read-only gate and `.kiro` summary.
**States.** Closed; open with the step list; a step unavailable ("This step is unavailable"); facts unavailable (no numbers shown).
**Reduced motion.** The jump happens with no scroll animation.
**360x800.** The drawer is a bottom sheet; every step button at least 44 px; Escape closes.
**Tests.** `JUDGE 2.1`.

## S14. Sources and provenance (`/sources`) [new]

**Data.** `index.json`, each tale's `source`, `audioBadge`.
**Content.** Credits (Malam Shaihu, Rattray, Tremearne), licence statements (MIT; public-domain texts and scans), the draft-orthography statement, per-tale source table with archive.org links (Ajami and Romanised leaves for the four Rattray tales: three launch tales and the stretch `gizo-lion`; stretch tales labelled "Coming", D22), narration status, privacy facts.
**States.** Online and offline identical (prerendered, cached).
**Reduced motion.** Static. **360x800.** Tale table becomes stacked cards.
**Tests.** `JUDGE 2.2`, `JUDGE 2.3`.

## S15. Pricing and waitlist (`/pricing`) [new]

**Data.** The `free` flags of `index.json`; the form schema.
**Content.** Free tier (`auta-dodo`, `gizo-greedy-birds`, `lion-leopard`), Night Edition (the seven-tale bundle; waitlist; stretch tales arrive as updates if built) and Course Licence (inquiry with institution); a line saying nothing is charged.
**States.** Editing; invalid; sending; success; 429; offline (values kept); server error (values kept).
**Reduced motion.** Static. **360x800.** Fields full width, submit at least 44 px.
**Tests.** `JUDGE 2.4`, `JUDGE 2.5`.

## S16. Offline states [new]

**Content.** `/offline.html` (uncached route: a message and a link to the shelf); the reader's "Not downloaded" notice with a Download action when online; the pack card states.
**Reduced motion.** Static. **360x800.** Single column.
**Tests.** `LIB 3.2`, `LIB 4.4`.

## S17. Creature medium prototype (`mocks/monster-compare/index.html`) [mock, not shipped]

**Purpose.** The locked proof of the 2.5D painted cutout medium (Canvas 2D `source-atop` lighting, one WebP sprite, zero WebGL), to be ported to `src/stage/monster-25d.js`.
**Panels.** Three: `.controls-bar` (mood, lamp, motion and stone controls), `#compare-grid` (the 2.5D stage card) and `.story-strip` (story excerpt and pipeline note).
**Data.** None from a tale file: the prototype holds one fixed Dodo sprite and one printed excerpt.
**Ids (prototype only, outside the contract).** `#sr-status`, `#compare-grid`, `#canvas-25d`, `#btn-reduced-motion`, `#btn-orbit-lamp`, `#btn-reset-scene`, `#stone-count-label`, `#btn-throw-stone` (the same name as the reader's), `[data-fright-opt]` (`full-dark`, `night`, `gentle`), `[data-light-badge]`.
**States.** Mood Nightmare, Full Dark, Night, Gentle; reduced motion on (disables Sweep lamp and zeroes camera drift); seven stones thrown and reset.
**Reduced motion.** `data-reduced-motion="true"` on `:root` sets camera offsets to zero and disables the orbit button.
**360x800.** The page has a media query at 520 px. The prototype's own claim "4.2 KB JS gz + 68 KB WebP" is a figure printed in its HTML, not measured here (TATSU-SI-35).
**Tests.** `FRIGHT 2.5`.

## S18. Not found [new]

**Content.** A short message in Hausa and English and a link to the shelf. Prerendered. **Reduced motion.** Static. **360x800.** Single column.
**Tests.** `DEPLOY 2.1`.

---

## New ids to add to the contract (owner approval needed)

`threshold-gate`, `player-bar`. All other ids on this page are existing contract ids or belong to the prototype page (S17) outside the contract.
