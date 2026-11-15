# Design Document — Tatsuniya (Nocturnal Bilingual Edition & Kiroween Costume Contest)

## 1. System Architecture & Locked Reference Mock

Tatsuniya is an offline-first, zero-backend static web application and PWA. Its locked visual and interaction reference is `/Users/captjay98/projects/tatsuniya/mocks/theater/index.html`, which runs directly over `file://` and HTTP with self-hosted `.woff2` fonts (`Gentium Plus` & `Cormorant Garamond`), 100% unabridged Story 86 (`auta-dodo`) in Schema v2, and the interactive Seven Stones climax.

```
tatsuniya/
  LICENSE                       # OSI MIT License (1913/1914 texts & scans Public Domain)
  .kiro/
    steering/                   # Architectural & cultural guardrails
    specs/tatsuniya/            # requirements.md (R1-R10), design.md, tasks.md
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
  public/
    manifest.webmanifest        # Installable PWA manifest
    fonts/                      # Self-hosted Gentium Plus & Cormorant Garamond .woff2
    data/tales/                 # index.json + all 10 compiled v2 tale JSONs
    art/                        # WebP/AVIF scene plates + foreground silhouettes
    scans/                      # 1913/1914 archival page scans (proof of origin in #source-dialog)
    audio/                      # 24kbps Opus human narration (auta-dodo) + optional Spitch tracks
  src/
    main.js                     # View router: Edition Shelf / Stage / /judges / Sources / Pricing
    ui/
      gate.js                   # Local-clock Tsinke + "Ga ta nan" call/response + [inert] stage mask
      stage.js                  # 2.5D parallax, cover-crop hotspot clamping, Full Dark lamp reveal, Seven Stones
      player.js                 # Audio cadence, word-token sync, [t0..t1] word clip seek, speed/loop
      source-sheet.js           # 2-up 1913/1914 scan viewer, <mark> highlight, 1913->Boko diff, Option B archive links
      workbench.js              # Class Packet (@media print + .md), Exam Mode, Wordbook + Bookmarks + Anki CSV
      library.js                # Edition Shelf (Dusk/Evening/Late Night), "Continue tonight" (IndexedDB), Offline Packs
      settings.js               # Fright level (Gentle/Night/Full Dark), Reduced Motion, EN layer, Exam Mode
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

## 3. Canonical Tale JSON Schema v2 & 10-Tale Corpus Pipeline (`R1`)

### 3.1 The 10 Launch Tales (`public/data/tales/index.json`)
Source of truth: `corpus/candidates.json` (`launch: "locked"`). All 10 are fully playable. Rows are in native-review order.

| # | Slug | Collection & No. | Tier (`fright.level`) | Interactive / Special | Audio Plan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `auta-dodo` | Tremearne 1913/1914 No. 86 | `full-dark` (Night 3) | `seven-stones` on Beat 4 | Lead human narration (text cadence until recorded) |
| 2 | `gizo-greedy-birds` | Tremearne 1913/1914 No. 36 | `gentle` (Night 1) | Borrowed feathers falling; free tier | Text + Spitch / cadence |
| 3 | `lion-leopard` | Rattray 1913 Vol. 2 No. 22 | `gentle` (Night 1) | Hyena's chant (`isChant: true`); 2-up Ajami proof of origin; free tier | Text + Spitch / cadence |
| 4 | `baby-witch-town` | Rattray 1913 Vol. 1 No. 8 | `full-dark` (Night 3) | Witch violence told by darkness and sound only, never drawn; 2-up Ajami proof of origin | Text + Spitch / cadence |
| 5 | `water-of-ladi` | Rattray 1913 Vol. 2 No. 23 | `night` (Night 3) | Sung door refrain; preserves Hyena lisp (`Fajimata`); 2-up Ajami proof of origin | Text + Spitch / cadence |
| 6 | `dodo-magic-door` | Tremearne 1913/1914 No. 14 | `full-dark` (Night 3) | "Zirka buɗe" password, talking spittle in the dark | Text + Spitch / cadence |
| 7 | `gizo-lion` | Rattray 1913 Vol. 2 No. 27 | `night` (Night 2) | Red-hot skewers ("Chuwai!"), kazaura tree; 2-up Ajami proof of origin | Text + Spitch / cadence |
| 8 | `goat-hyena` | Tremearne 1913/1914 No. 23 | `night` (Night 2) | Call-and-response bluff ("Na kashe giwa goma") | Text + Spitch / cadence |
| 9 | `gizo-hyena-cubs` | Tremearne 1913/1914 No. 18 | `night` (Night 2) | "Naku duka" (For-you-all) | Text + Spitch / cadence |
| 10 | `cheated-death` | Tremearne 1913/1914 No. 96 | `full-dark` (Night 3) | Ride to Death's town and the chase | Text + Spitch / cadence |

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

- **Local Persistence (`src/ui/library.js` & `workbench.js`):**
  - `tatsuniya.progress.v2`: `{ lastTaleId, tales: { [slug]: { beatIdx, frightMode, completed, updatedAt } } }`
  - `tatsuniya.savedWords.v2`: `Array<{ w, pos, gloss, diff1913, taleId, beat, sourcePage }>`
  - `tatsuniya.bookmarks.v2`: `Array<{ key, taleId, beat, ha, en, sourcePage }>`
  - `tatsuniya.reports.v2`: `Array<{ tale, beat, sourcePage, type, note, ts }>`
- **Per-Tale Offline Cache (`Cache Storage`):**
  - Clicking `"Download offline (~3.4 MB)"` on a tale fetches its JSON, scene WebP/AVIF plates, scan leaves, and `.opus` audio (if any) into `caches.open("tatsuniya-tale-" + slug + "-v2")`, updating a progress pill and supporting one-tap `"Remove offline pack"`.

---

## 6. Automated Quality Gate (`scripts/verify-tales.mjs`) & Kiro PreToolUse Hooks (`R8`)

### 6.1 Fail-Closed PreToolUse Hooks (`.kiro/hooks/`)
All three hooks (`fright-budget`, `reduced-motion-fallback`, `silence-check`) share `.kiro/hooks/scripts/lib.mjs`:
1. Read the JSON tool event from `stdin` (`{ tool_name, tool_input }`). Any empty, non-JSON, missing-path, or multi-file patch payload exits `2` (`fail closed`).
2. Extract the target path. If the path is outside the hook's scope, exit `0` immediately (`allow()`), ensuring unrelated writes are never blocked.
3. Extract only the incoming/added content (`content`, `file_text`, `text`, `new_str`, `newStr`, `Replacement`, or `+` lines of `apply_patch`). An edit that fixes a broken file on disk is evaluated on its incoming content and allowed (`exit 0`).
4. Tested across all 5 Kiro payload shapes (`fs_write create`, `CLI write`, `IDE fs_write`, `strReplace`, `apply_patch`) by `node .kiro/hooks/tests/run.mjs`.

### 6.2 `scripts/verify-tales.mjs` CLI Gate
Validates all tale JSONs (`mocks/theater/data/tales/*.json` and `public/data/tales/*.json`), checks `haSha256`, verifies `scripts/check-tale-sync.mjs`, verifies self-hosted font files exist in `fonts/`, and verifies that every hotspot in every beat stays within `[8, width - 8]` at `360x800` and `1440x900`.
