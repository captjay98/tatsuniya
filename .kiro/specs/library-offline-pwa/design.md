# Design: Library, offline packs and PWA

Implements `requirements.md` (LIB-R1 to LIB-R7). Cites TATSU-R1, FRIGHT-R3.7, CORP-R4, CORP-R9, CORP-R10, READ-R18, `docs/decisions.md` D3, D4, D8, `docs/spec-issues.md` TATSU-SI-5, SI-6, SI-10, SI-11, SI-25.

## Overview

All state is local. A small typed storage layer (`src/lib/storage.ts`) wraps IndexedDB with a `localStorage` fallback and validates every record with Zod. `library.ts` holds the shelf logic (grouping, filters, continue), `workbench.ts` holds wordbook, bookmarks and the CSV, `packs.ts` holds the pack manager, and `public/sw.js` is the service worker. The service worker and the page share the manifest of pack files through `public/data/packs.json` (one list of URLs per tale), so the page and the worker never compute different lists.

## Architecture

```mermaid
flowchart TD
  IDX[data/tales/index.json] --> SHELF[library.ts: group, filter, badges]
  STORE[storage.ts IndexedDB + localStorage] --> SHELF
  STORE --> WB[workbench.ts: words, bookmarks, CSV]
  PACKS[data/packs.json] --> PM[packs.ts pack manager]
  PM -->|Cache Storage| CACHE[(tatsuniya-tale-slug-v2)]
  SW[public/sw.js] --> CACHE
  SW --> SHELFC[(tatsuniya-shell-vN)]
  READER[reader route] --> STORE
```

## Components

- **`library.ts`**: `groupByTier(entries, familyMode)`, `continueCandidate(records)`, `badgeFor(entry)`; pure.
- **`storage.ts`**: `get/put/delete/clear` per store; `migrateMock()`; schema-checked reads.
- **`workbench.ts`**: `toAnkiCsv(words) -> string`, `addWord`, `toggleBookmark`.
- **`packs.ts`**: `download(slug, onProgress, signal)`, `remove(slug)`, `state(slug)`, `packBytes(slug)`; uses `fetch` with streaming and `caches.open`.
- **`sw.js`**: install precaches the shell; fetch handler cache-first for shell and packs, network-only for POST; activate prunes old shell caches only.

## Data models

Stores, the pack manifest and the service worker message protocol are in `docs/interfaces.md` sections 7 and 8.

## Correctness properties

- **P1: Shelf grouping is a partition.** For any catalogue and Family Mode, every visible tale appears in exactly one tier group by its `night`, the group is determined by `night` only, Family Mode removes exactly the `full-dark` tales, and `All` shows the union. Validates: LIB-R1.1, LIB-R1.4.
- **P2: Cards are honest.** For any entry, the badge equals `audioBadge`/`provenanceLabel` of CORP, the free marker equals the `free` flag, and the free count shown equals the number of flagged entries (three), and a `stretch` entry is always "Coming", has no Read link and is never flagged free. Validates: LIB-R1.2, LIB-R1.3, LIB-R1.7.
- **P3: Shelf is server-rendered.** The prerendered shelf HTML contains every launch tale's title and link with JavaScript disabled. Validates: LIB-R1.5.
- **P4: Preferences persist.** Setting a filter and Family Mode, reloading, restores both. Validates: LIB-R1.6.
- **P5: Continue picks the right tale.** For any set of progress records, the candidate is the unfinished record with the greatest `updatedAt`, none if all are completed, and opening it lands on `beatIdx`. Validates: LIB-R2.2, LIB-R2.3.
- **P6: Progress is saved on every change.** For any sequence of beat moves, mode changes and stone throws, the stored record after each step equals the visible state; a storage failure never stops reading. Validates: LIB-R2.1, LIB-R2.4.
- **P7: Only declared data is stored.** After any session, every key in storage belongs to the four v2 stores and every record validates against `docs/interfaces.md` section 8. Validates: LIB-R2.5, LIB-R4.1, LIB-R4.3.
- **P8: Save is idempotent.** Saving the same word, tale and beat twice leaves one record; bookmarking twice removes it; the badge equals the count. Validates: LIB-R3.1, LIB-R3.2, LIB-R3.3.
- **P9: CSV round-trips.** For any list of saved words including hooked letters, commas, quotes and newlines, the CSV begins with the UTF-8 BOM and the exact header, and parsing it returns the original fields. Validates: LIB-R3.4.
- **P10: Saved data survives.** Reloading restores saved words and bookmarks, and saving in one tale shows in another. Validates: LIB-R3.5.
- **P11: Migration is one-way and complete.** For any mock-format records, migration produces equal v2 records, deletes the old keys and a second run changes nothing. Validates: LIB-R4.2.
- **P12: Clear removes everything.** After "Clear my data", the four stores and all pack caches are empty. Validates: LIB-R4.4.
- **P13: Manifest is installable.** The manifest has the required members, colours `#09070a` and the icons. Validates: LIB-R5.1.
- **P14: Shell caching follows its rules.** Install precaches exactly the shell list; fetch is cache-first for shell and packs; POST is never intercepted; activate deletes only old shell caches. Validates: LIB-R5.2, LIB-R5.3, LIB-R5.4, LIB-R5.6.
- **P15: Offline fallback exists.** An uncached route offline returns the fallback page with a shelf link. Validates: LIB-R5.5.
- **P16: Pack download is resumable and local.** For any failure pattern, files already cached are not fetched again on retry, a completed download holds exactly the manifest URLs, and removal deletes only that pack. Validates: LIB-R6.1, LIB-R6.2, LIB-R6.3.
- **P17: Packs obey the budget and say their state.** For any pack manifest and any `config/pack.json`, `bundle-budget` fails exactly when the sum exceeds the configured `maxBytes` (default 8 MB) and passes when the config is raised; the card state text is one of the four states and tracks progress. Validates: LIB-R6.4, LIB-R6.5.
- **P18: Storage failure is safe.** With a quota error, existing packs are untouched and "Not enough space" is shown; persistent storage is requested once. Validates: LIB-R6.6, LIB-R6.7.
- **P19: Downloaded means readable offline.** With the network blocked after download, `/tales/<slug>/read` loads and plays all beats with zero failed requests, and an uncached tale shows the notice. Validates: LIB-R7.1, LIB-R7.2, LIB-R7.3.

- **P20: Lazy files are lazy.** For any pack manifest, files with `lazy: true` are exactly clips, atlases and shader modules; online reading fetches one only within `lazyAheadBeats` of its beat and never before the first gesture; Gentle and reduced motion fetch no clip beyond its poster. Validates: LIB-R8.1, LIB-R8.2, LIB-R8.6.
- **P21: A missing lazy file degrades, never blocks.** With any subset of lazy files missing or blocked, every beat still opens with the still plate or poster and the text, an `error` event with code `image` is emitted and the pack state is `partial`. Validates: LIB-R8.3, LIB-R8.5.
- **P22: Download includes clips and respects data saving.** A full download holds exactly the manifest URLs including lazy files; with `saveData` set the download asks before the clips and never includes them without the answer; a cached lazy file causes no network request. Validates: LIB-R6.1, LIB-R8.4, LIB-R8.5.
- **P23: Shelf and settings pass the visual gate.** For the shelf, the landing page, the settings sheet and the pack controls at 360x800, 390x844 and 1440x900, there is no horizontal overflow, every control is at least 44x44 px, the screenshots exist and carry the qa agent's review and the owner's signature. Validates: LIB-R9.2, LIB-R9.3.
- **P24: Ported, not regenerated.** Every id and token the shelf and settings take from `mocks/theater/` exists in the built pages, and the parity report lists every difference. Validates: LIB-R9.1, LIB-R9.4.

## Error handling

- Every storage call returns a result and never throws into the UI. A corrupt record is dropped with a console warning that includes no reader text.
- A lazy file that fails to load never stops a beat: the poster or still shows and the pack reports `partial`.
- A failed download leaves a partial cache that is valid to resume; "Remove" always works.
- The service worker never throws from `fetch`; a failure falls through to the network or the fallback page.

## Testing strategy

Pure functions are property-tested. Storage uses `fake-indexeddb` and a stubbed `localStorage`. The service worker is tested with a service-worker test harness in Vitest and one Playwright run that goes offline after install. Pack size is checked by `scripts/bundle-budget.mjs`.
