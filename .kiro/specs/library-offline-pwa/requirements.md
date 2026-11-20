# Requirements: Library, offline packs and PWA

Ids: `LIB-R<n>`, criteria `LIB-R<n>.<m>`. Source: `docs/build-plan.md` R5, R7, design §5, Group 5 and 6 (wordbook); `docs/decisions.md` D3, D4, D8; `.kiro/steering/tech-and-budgets.md`. Where the build plan and this file differ, this file wins (`docs/spec-issues.md`).

## Introduction

The library is the Edition Shelf (what to read tonight), the reader's local memory (where they stopped, what words and beats they saved) and the machinery that lets a tale be read with no network: a web app manifest, a service worker and one downloadable offline pack per tale. Nothing here needs an account.

## Glossary

- **Tier**: the shelf group by `night`: 1 Dusk, 2 Evening, 3 Late Night (TATSU-SI-5).
- **Level**: `fright.level`, shown as a badge, not used for tiers.
- **Pack**: the Cache Storage bucket `tatsuniya-tale-<slug>-v2` holding one tale's files: tale JSON, plates, layers, sprite atlases, shader modules, video clips with their posters, scan leaves and audio.
- **Essential file**: a pack file needed to read the tale (JSON, plates, scans, audio); **lazy file**: an animation file (clip, atlas, shader module) fetched only when the reader nears the beat that uses it, and still part of the pack.
- **Shell**: the prerendered routes, fonts and `data/tales/index.json` cached on install.
- **Progress record**: `{ taleId, beatIdx, frightMode, stonesThrown, updatedAt }`.

## Requirements

### LIB-R1: Edition Shelf

_User story: As a reader choosing a tale tonight, I want the shelf grouped by mood and honest about each tale, so that I pick the right one._

1. THE SYSTEM SHALL list the seven launch tales from `index.json` in build order in the shelf at `/shelf` (`/` is the marketing home, decision D18), grouped by tier (`night` 1, 2, 3) with filters `All`, `Dusk`, `Evening` and `Late Night`.
2. THE SYSTEM SHALL show on each card the title, source, minutes, fright level badge and the honest status badge (`Full main telling`, `Modern Boko draft`, `Human narration` or `Text preview`).
3. THE SYSTEM SHALL mark the free-tier tales by the `free` flag of the catalogue entry and SHALL show the count of free tales on the shelf (TATSU-SI-6).
4. WHILE Family Mode is on THE SYSTEM SHALL hide every tale whose `fright.level` is `full-dark`.
5. THE SYSTEM SHALL render the shelf and the tale landing pages on the server so a crawler or a no-JS reader sees the list.
6. THE SYSTEM SHALL keep the filter and Family Mode choice across reloads.
7. THE SYSTEM SHALL show the three stretch tales (`launch: "stretch"` in `index.json`, D22) after the seven as cards labelled "Coming" (the honest labels are "Complete" for a finished reviewed tale and "Coming · Text Preview" where only its text exists), with no Read link, no download control, no free marker and no place in the free count, and SHALL show the count of launch tales as seven.

### LIB-R2: Continue tonight

_User story: As a returning reader, I want to resume where I stopped, so that I do not hunt for my place._

1. WHENEVER the reader advances or leaves a beat, changes fright mode or throws a stone THEN THE SYSTEM SHALL persist the progress record.
2. THE SYSTEM SHALL show a "Continue tonight" banner on the shelf for the most recently updated unfinished tale, opening it at `beatIdx`.
3. WHEN the final beat is reached THEN THE SYSTEM SHALL mark the tale completed and SHALL stop offering it as "Continue".
4. IF IndexedDB is unavailable THEN THE SYSTEM SHALL fall back to `localStorage` and IF both fail THEN THE SYSTEM SHALL keep the reader working with no resume.
5. THE SYSTEM SHALL never store anything about the reader beyond the records in `docs/interfaces.md` section 8.

### LIB-R3: Wordbook and bookmarks

_User story: As a learner, I want to keep words and moments, so that I can study them later._

1. WHEN a reader saves a word from the popover THEN THE SYSTEM SHALL store `{ w, pos, gloss, diff1913, taleId, beat, sourcePage }`, ignore a duplicate of the same word, tale and beat, and update `#saved-count-badge`.
2. WHEN a reader bookmarks a beat THEN THE SYSTEM SHALL store `{ key, taleId, beat, ha, en, sourcePage }` and toggle the mark on a second press.
3. THE SYSTEM SHALL list the saved items in `#packet-dialog` and allow removing each.
4. WHEN the reader exports the wordbook THEN THE SYSTEM SHALL download a UTF-8 file with a byte-order mark and the header `Hausa,POS,English Gloss,1913 Spelling,Story & Beat`, quoting every field, escaping `"` by doubling and keeping hooked letters intact.
5. THE SYSTEM SHALL keep saved items across reloads and across tales.

### LIB-R4: Local stores

_User story: As a maintainer, I want the reader's local data in a few named, versioned stores, so that migration and deletion are predictable._

1. THE SYSTEM SHALL keep four stores, `tatsuniya.progress.v2`, `tatsuniya.savedWords.v2`, `tatsuniya.bookmarks.v2` and `tatsuniya.reports.v2`, with the shapes of `docs/interfaces.md` section 8.
2. THE SYSTEM SHALL read the mock's `localStorage` keys `tatsuniya_motion_words` and `tatsuniya_motion_bookmarks` once, migrate them into the v2 stores and delete them.
3. THE SYSTEM SHALL reject a stored record that fails its schema and keep the rest.
4. THE SYSTEM SHALL provide "Clear my data" that deletes the four stores and all packs.

### LIB-R5: Manifest and service worker

_User story: As a phone reader, I want to install the app and open it with no signal, so that it works like a book._

1. THE SYSTEM SHALL ship `public/manifest.webmanifest` with name, short name, `start_url` `/shelf` (D18), standalone display, theme and background colour `#09070a`, and 192 and 512 px icons including a maskable one.
2. THE SYSTEM SHALL ship a service worker that precaches the shell (prerendered routes, the client-only reader route, the self-hosted `.woff2` files and `data/tales/index.json`) and serves them cache-first when offline.
3. IF a PWA plugin conflicts with prerendering THEN THE SYSTEM SHALL use the hand-written `public/sw.js`.
4. THE SYSTEM SHALL version the shell cache, delete older shell caches on activate and never delete a pack cache.
5. THE SYSTEM SHALL serve an offline fallback page for an uncached route, with a link to the shelf.
6. THE SYSTEM SHALL NOT cache or intercept the two server-function POST requests.

### LIB-R6: Per-tale offline packs

_User story: As a reader with limited data, I want to download one tale at a time and remove it, so that I control storage._

1. WHEN the reader taps "Download offline" on a card or in the reader THEN THE SYSTEM SHALL fetch the tale JSON, plates, parallax layers, sprite atlases, shader modules, video clips and their posters, scan leaves and any audio of that tale into `tatsuniya-tale-<slug>-v2`, showing bytes received of bytes total and the MB cached.
2. IF a request fails THEN THE SYSTEM SHALL keep what it has, show a retry action and resume without refetching cached files.
3. WHEN the reader taps "Remove offline pack" THEN THE SYSTEM SHALL delete only that tale's cache.
4. THE SYSTEM SHALL keep every pack at or under the configured `pack.maxBytes` of `config/pack.json` (default 8 MB per tale, CORP-R9), SHALL show the pack's size on its card before download, and SHALL report in `bundle-budget` any pack over the configured number; no limit is a constant in code.
5. THE SYSTEM SHALL show the pack state on the card (`Not downloaded`, `Downloading n%`, `Ready offline`, `Retry`) with text, not colour alone.
6. IF storage is full or denied THEN THE SYSTEM SHALL show "Not enough space" and leave existing packs intact.
7. THE SYSTEM SHALL ask the browser for persistent storage the first time a pack is requested.

### LIB-R7: Offline reading guarantee

_User story: As a reader in a village with no signal, I want a downloaded tale to open and play completely, so that connection is never required to read._

1. WHILE a tale's pack is ready THE SYSTEM SHALL open `/tales/<slug>/read` and play every beat with no network request that is not served from a cache.
2. THE SYSTEM SHALL show a clear "Not downloaded" notice, with a download action when online, if a reader opens an uncached tale's reader route offline.
3. THE SYSTEM SHALL keep the shelf, landing pages, `/sources` and the downloaded tales usable offline.

### LIB-R8: Lazy loading of animation assets

_User story: As a reader on a slow connection, I want the tale to open at once and the heavy moments to arrive just before I need them, so that fright costs me no waiting._

1. THE SYSTEM SHALL list every pack file in `public/data/packs.json` with a `lazy` flag, `true` for clips, atlases and shader modules and `false` for the files needed to read the tale, and SHALL open a tale as soon as its essential files are available.
2. WHILE a tale is read online with no ready pack THE SYSTEM SHALL fetch a lazy file only when the reader is within `lazyAheadBeats` (default 2, in `config/pack.json`) of the beat that uses it, and SHALL fetch no clip before the first user gesture.
3. WHILE a lazy file is missing, still loading or blocked THE SYSTEM SHALL show the still plate (or a clip's poster) and the text, and SHALL emit an `error` event with code `image`, never block the beat (READ-R18.7).
4. WHEN the reader taps "Download offline" THEN THE SYSTEM SHALL include the lazy files, and WHEN the connection is a metered one that the browser reports (`saveData`) THEN THE SYSTEM SHALL ask before it includes clips.
5. THE SYSTEM SHALL serve a lazy file from the pack cache when it is present, with no network request, and SHALL report a pack with a missing lazy file as `partial` ("Ready offline, without some effects").
6. THE SYSTEM SHALL load no lazy file in Gentle mode or under reduced motion beyond a clip's poster frame.

### LIB-R9: Shelf and settings as designed pages

_User story: As a reader, I want the shelf and the settings to be as polished as the reader, so that the first screen already feels haunted and made with care (decision D8)._

1. THE SYSTEM SHALL build the shelf, the tale landing page, the settings sheet and the offline-pack controls by porting the mock code (`mocks/theater/`) and adapting it, and SHALL NOT regenerate a screen from the specs.
2. THE SYSTEM SHALL pass the visual review gate of `.kiro/steering/design-quality.md` for each of these pages: a screenshot at 360, 390 and 1440 px reviewed against the art-direction steering by the qa agent and signed by the owner, with the files kept under `docs/evidence/ui/`.
3. THE SYSTEM SHALL keep the shelf cards, the filter bar and the pack controls free of overflow and truncation at 360 px, with every control at least 44x44 px and the pack state in text.
4. THE SYSTEM SHALL pass a visual-parity check that screenshots the app shelf and settings beside the mock's and records the differences the owner accepts.
