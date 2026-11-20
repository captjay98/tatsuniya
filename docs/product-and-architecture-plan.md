# Tatsuniya (Working Title) — Unified Product & Technical Architecture Plan

Status: Consolidated master plan · 2026-11-15  
Author: Unified from earlier specification drafts (`product-spec-kiro.md`, `product-surfaces-kiro.md`) and the canonical 2.5D Shadow Theater mock ([mocks/theater/index.html](../mocks/theater/index.html)).  
No repository app code (`src/`, `package.json`) committed yet — both agents share this single build plan and `mocks/theater/`.


> **Owner decisions of 17 Nov 2026 (`docs/decisions.md`, D1 to D14, the delegated decisions D15 to D19 of 18 Nov 2026 and the owner decision D22 of 18 Nov 2026) supersede this plan** wherever they differ: seven launch tales ship (D22; the earlier ten is historical), built one at a time in the D22 build order, with three stretch tales built only if time remains; scenes as many as the story needs (D3); video, sprites, shaders and one interactive moment are allowed (D4, section 2 rewritten); fright is a dread budget with a new top level (D5, section 8); Spitch with two voices and no licence gate (D10); Cloudflare Workers with D1 (D12); Costume Contest (D13). Sections below were updated to match; any older figure left in a historical sentence is marked as such.

> **Status after 17 Nov 2026:** product scope, tiers and schedule still live here, but where this plan and `.kiro/specs/*` disagree on requirements, design or tasks, the specs win. Found contradictions are in `docs/spec-issues.md`. Example: the schema in section 5 is superseded by `docs/interfaces.md` section 1.1 (TATSU-SI-32), and the free tier named in section 3C is three tales (TATSU-SI-6).

---

## 1. Core Identity & Why People Would Pay

### Positioning
An **unabridged, manuscript-backed archival audio-reader of 1913–1914 Hausa night tales**, experienced by compound lamplight (*fitila*). Built for:

| Audience | Tier | What they pay for |
| --- | --- | --- |
| **Adults & teens of Hausa heritage** (diaspora + Nigeria) | **Night Edition** (one-off **~$9.99 USD** abroad / **PPP-localized ₦** in Nigeria, never a subscription) | The seven-tale bundle (D22) of complete **unabridged** tales (lead tale `auta-dodo` human-voiced by Dec 4; remaining tales labeled honestly as text + synthetic `Spitch` audio pending human recording), offline commuting downloads, haunting *fitila* night theater, personal saved wordbook. |
| **University & adult Hausa courses** | **Course Licence** (per class, per term) | One-click **printable parallel handouts** (`1913/1914 Colonial | Modern Boko | English`), word glossaries with page citations, hooked-letter/orthography diffs, Exam Mode, and student seats. |
| **Hausa speakers in Nigeria** | **Free forever** | 3 complete flagship tales (`auta-dodo` human-voiced + `gizo-greedy-birds` and `lion-leopard` with labeled synthetic/text audio) with 100% of reading, lighting, and ritual features, working offline on a cheap 360px Android phone with zero ads. |

*Non-goals (locked):* no children's bedtime product (Dandali owns that space), no AI-generated or AI-"improved" folklore plots, no user accounts/social feeds/streaks.  
*Naming (decided 2026-11-15):* the app is **Tatsuniya**, served as a web app on a subdomain of the owner's portfolio. An Android app named "Tatsuniya Hausa" exists, which only matters for a future Play Store listing; revisit the name then, not before. *Fitila* is the lamp inside the app, not a product name.

---

## 2. Visual & Motion Direction: 2.5D Shadow Theater with Layers, Sprites, Shaders and Short Clips (owner decision D4, 17 Nov 2026)

Visual polish and utility live in two progressive layers driven by the **same per-tale JSON**:

1. **Layer 1 — Theater Stage (Default):** Calm `lamp-ink` soot-and-amber chrome, single top header with accurate provenance (`Malam Shaihu (author), R. S. Rattray (translator), 1913` for Rattray tales; Tremearne & Hausa teller credits for Tremearne tales), full-bleed painted scenes with crop-accurate hotspots, interactive `fitila` oil-lamp cursor/touch beam (`Gentle / Night / Full Dark`), and a one-row bottom player (`Prev / Play-Pause / Next / Source / Settings`).
2. **Layer 2 — Study & Teaching Depth (One tap inside Popover, Source, Library, or Settings):** Every spoken word opens real audio pronunciation + 1913 orthography diff + *"Save word"*; Source opens facing manuscript/print scans + printable Course Packet export; Settings adds speed/loop controls & Exam Mode.

### Medium Decision (rewritten 17 Nov 2026, D4): 2.5D is the base; richer motion is allowed, byte-budgeted

The 15 Nov table excluded full 3D and in-reader video. The owner then chose "as much animation as needed" for a fright-led Costume Contest entry. The table keeps what each earlier exclusion protected and says how it is protected now. The 200 KB gzipped reader JS budget, Reduced Motion, the WCAG flash limit (fewer than 3 flashes per second), the Gentle path and no autoplay audio are unchanged.

| Medium | Role in product (17 Nov 2026) | Why the earlier decision was made, and what protects it now |
| :--- | :--- | :--- |
| **Full 3D (WebGL / Three.js scenes)** | **Still not the base.** Shader and WebGL effects (fog, flicker, embers, soot dissolve) are allowed; modelled 3D scenes are not planned. | Earlier reasons: looks plastic without a 3D art studio, clashes with the lamp-and-ink craft, breaks the 200 KB JS budget and budget-phone thermals, fights fixed `(x, y)` hotspots. Protection now: effects are shaders over painted plates, lazy-loaded, with a Canvas 2D fallback and a thermal-aware frame cap; hotspots stay on the plate. |
| **Multi-plane parallax layers** | **Core.** | Compositor-only transform and opacity layers; static states under Reduced Motion. |
| **Creature animation as sprite or frame sequences** (WebP or AVIF atlas, 8 to 24 frames) | **Allowed**, revealed only inside the lamp aperture. | Keeps the lamp-discovery design that baked video destroys; bytes counted in the pack budget. |
| **Short looping video clips** (WebM or AV1, configured maximum bytes) | **Allowed in the reader** for climax moments: lazy-loaded inside the tale pack, composited through the lamp mask, independent of narration speed and Loop line, poster frame under Reduced Motion, disabled in Gentle. Also used outside the reader (the 30 to 45 s trailer). | Earlier reasons for excluding: per-beat loops would grow a 3 to 5 MB pack to over 40 MB, break 0.75x / 1x / 1.15x playback and Loop line, and destroy Full Dark discovery. Protection now: a few clips only (per-tale clip budget is an open point, `docs/decisions.md`), the pack budget is configured (`pack.maxBytes`, default 8 MB), the lamp mask restores discovery, and clips never follow narration speed. |
| **One interactive moment per tale** | **Allowed** where the tale serves it (Seven Stones is the model). | "Skip to story" stays available. |
| **2.5D Motion & Light Choreography** | **Core reader visual engine.** | Minimal KB, degrades to static states. |

### The 4 Core 2.5D Motion Pillars
1. **Multi-Plane 2.5D Cutout Layers (`layers[]`):** Climax scenes split into 2–3 depth planes (`background`, independent `midground` threat/Dodo silhouette revealed **only** inside the *fitila* aperture during *Full Dark*, and `foreground` compound arches/foliage) with subtle pointer/breath parallax (`0.35x / 0.7x / 1.15x`).
2. **Beat-by-Beat Camera Choreography (`artFocus` + `artZoom`):** Using compositor `transform` only, consecutive spoken beats pan/zoom smoothly across a single shared painting (`1` plate carrying `3–6` beats seamlessly).
3. **Voice-Reactive *Fitila* Flame:** Live `WebAudio AnalyserNode` gently modulates lamp radius, ember glow intensity, and warmth from the narrator's vocal amplitude (narrowing toward `dread[]` peaks and flaring warm across the closing `hikima`, strictly `< 3 flashes/sec` per WCAG 2.3.1).
4. **Soot-Dissolve & Reduced-Motion Discipline:** Soft vignette transitions + rising embers (`Canvas 2D`), reverting cleanly to static crossfades with zero spatial camera drift whenever OS `prefers-reduced-motion: reduce` or the in-app `Reduced motion` switch is active.

---

## 3. Content Architecture: Unabridged Tales & Corpus Cleanup

### A. One-to-Many Scenes (`one scene per location or dread shift -> Unabridged Spoken Beats`)
> **Scene count (D3, 17 Nov 2026).** There is no fixed cap. A tale has one scene per location or dread shift (guideline 5 to 9; more for monster tales), not one per paragraph. The earlier "4 to 7" is withdrawn. Pack size is a configured budget (`pack.maxBytes`, default 8 MB per tale pack; `pack.plateTargetBytes`, default 250 KB per plate), enforced by the compiler and the quality gate, not hard-coded.

Our reference mock ([86-auta-da-dodo.json](../mocks/theater/data/tales/86-auta-da-dodo.json)) ships the **complete, unabridged 6-paragraph main telling** (`100%` coverage, `406/406` tokens, zero omissions) of Tremearne Story 86 (*How Auta Killed Dodo*, 1914 Hausa p. 151 & 1913 English pp. 408–410) using the `v2` schema (`schemaVersion: 2`, `scenes`, `fright`, `beats[].sceneId`).
- **Rule for all launch (and stretch) tales & Beat Segmentation (Demo vs. Production):** Separate **visual scenes (`scenes[]`)** from **spoken beats (`beats[]`)**. In `mocks/theater/`, `auta-dodo` keeps its 6 source paragraphs as 6 paragraph-level beats so judges can traverse the entire unabridged story in 6 steps; in the production compiler, long paragraphs are split into `1–3` sentence beats (`15–35` beats per tale) so no single beat crowds a `390px` screen.
- **Default Fright Level Rule (updated 17 Nov 2026, D5 and D7):** the tale's level applies after the first run; the first-run level is Night (D16, 18 Nov 2026, closes SI-24); Reduced Motion forces Gentle. The text below is the earlier rule: Each tale's `fright.level` (`full-dark` -> `fulldark`, `night` -> `night`, `gentle` -> `gentle`) sets the initial stage lighting on load (unless Reduced Motion is active, which forces `gentle`). Accordingly, `auta-dodo` (`level: "full-dark"`) opens in Full Dark by default so the lamp-aperture reveal is active immediately, and the reader can switch modes anytime in Settings.
- Consecutive beats reuse a scene plate via `sceneId`, panning gently with `artFocus` + `artZoom`, narrowing `fitila` radius toward danger beats, advancing `sourcePage` + scan highlight boxes, and streaming `.opus` tracks.
- **Editorial & Dec 4 Realism Rule:** Commit to **1 human-voiced tale (`auta-dodo`, ~10 min)** for the Dec 4 deadline (with text-only cadence playback until the human recording lands — never playing another tale's audio clip) and label the remaining launch tales (6 of 7 under D22) honestly as **text + synthetic audio (`Spitch`, two voices chosen by the owner listening test, Section 9)**. Every modern Kano Boko beat is visibly badged as `retelling-draft` (`needsNativeReview: true`) with a verified `haSha256` digest until signed off by a native Hausa reviewer.

### B. Supporting Both Corpora + Mandatory Pre-JSON Cleanup
Inspection of [candidates.json](../corpus/candidates.json), [corpus/README.md](../corpus/README.md), and all 30 markdown files in `corpus/candidates/` establishes:

| Source Corpus | Candidates Count | Available Archival Assets | Source Modal Behavior |
| :--- | :--- | :--- | :--- |
| **Malam Shaihu / R. S. Rattray, *Hausa Folk-Lore* (1913)** (`hausafolklorecus01rattuoft`, `hausafolklorecus02rattuoft`) | **12** in `candidates/` (Vol. 2 No. 29 sits alongside these 30) | **Facing handwritten Ajami leaf + Romanised Hausa + English** (all 12 Hausa & English raw OCR blocks now extracted) | Full 2-up spread (`Ajami leaf | Printed Romanised + English`) as page-level proof of origin + archive scan link (**Option B — Decided**: no beat-level Ajami cutout toggle in the reader). |
| **A. J. N. Tremearne, *Hausa Superstitions and Customs* (1913) & *Hausa Folk-Tales* (1914)** (`cu31924026472278`, `cu31924026919518`) | **18** in `candidates/` | **Printed Romanised Hausa (1914) + Printed English (1913)** (`hasAjami: false`, no Ajami leaf scans) | `#source-dialog` shows `1914 Hausa Text Page | 1913 English Page` with Tremearne & Hausa teller credits + archive scan link. |

**5 Mandatory Corpus Cleanup Rules Before Compiling Tale JSONs:**
1. **Strip Tremearne folklorist apparatus out of `## English` (`11/18` files):** Move *"In a variant (L.T.H. ...)"*, *"A variant of this is the more common..."*, comparative notes (e.g., `Dr. Haddon op. cit.`), and leaked figure captions (`Fig. 90.`, `Fig. 53.`) out of the main narrative body into optional editorial notes so `## English` matches the 1914 Hausa story (`auta-dodo.md` `413` HA vs `1,346` EN; `lazy-frog.md` `82` HA vs `342` EN).
2. **Clean Rattray Ajami-OCR gibberish & leaked refrains:** Remove mis-OCR'd Arabic script artifacts (`fcH*Mfttt^i^&^£` in `water-of-ladi.md`, `yppfiiM^$^*£&` in `baby-witch-town.md`) and untranslated Hausa chorus fragments mixed at the top of English blocks.
3. **Strip headers, hyphenation, and inline footnote numbers carefully:** Remove running book headers (`410 HAUSA SUPERSTITIONS`, `184 STORIES ABOUT PEOPLE. No. 8`, next-tale header bleeds), rejoin line-wrap hyphens, and move Rattray superscript digits (`14 alagidigua`, `shi 2 toshe`) out of prose — **while explicitly preserving intentional dialect/comic spellings** (e.g., the Hyena's lisp `Fajimata`, `buje`, `yater of Yadi` in `water-of-ladi.md`).
4. **Replace `Age 4+..10+` tags with honest Fright Levels + Content Notes:** Provisional keyword age labels misclassify dark texts (e.g., `baby-witch-town.md` marked `8+` despite throat-slitting/cannibalism; `auta-dodo.md` marked `7+`). Because this is an adults-first app, replace childhood brackets with accurate `fright` levels and plain content warnings.
5. **Sync `candidates.json` & Demo Alignment:** `hausa_words` backfilled on the 12 Rattray objects (2026-11-15; Rattray counts skip line numbers, footnote digits and Ajami OCR noise, so they run ~5-15% below a raw word count). The canonical mock in [mocks/theater/](../mocks/theater/index.html) is now driven by **Lead Tale 86 (`auta-dodo`)** in [86-auta-da-dodo.json](../mocks/theater/data/tales/86-auta-da-dodo.json) so the **Seven Stones** module matches the exact 1913/1914 Source page (`p. 409 / p. 151`).

### C. The Launch Slate: 7 Locked, 3 Stretch (D22, 18 Nov 2026; the 10-tale slate of Jamal, 2026-11-15, is historical)
- **D22 (current):** seven launch tales in build order: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town` (4,455 Hausa words, 59 plan minutes). Three stretch tales (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`), built only if time remains, shown as "Coming", never advertised as launch tales. Free tier: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`; Night Edition: the seven-tale bundle. Native-review order follows the build order. Wording: "seven tales, with more to come". The bullets below are the 15 Nov slate, kept as history except where marked.
- **Locked 10 (historical, 15 Nov; now 7 locked and 3 stretch):** 5 Late-night, 3 Evening, 2 Dusk. 6,009 Hausa words to review, ~76 min at storyteller pace. 4 Rattray (Witch, Ladi, Gizo and the Lion, Lion and Leopard) and 6 Tremearne. Chosen for fright: this is a Costume Contest entry.
- **All 10 are playable on 4 Dec (historical; now the 7 launch tales):** each opens in the reader with its beats, English, word notes, art, sound and fright levels; none is a "coming" card. Reviewed Hausa and its audio follow the review order below.
- **Reserve (not at launch):** `jerboa-lion` (Tremearne 25, 426 words) and `gizo-guinea-fowl` (Tremearne 24, 743 words). Reading copies: `corpus/slot10-reading.md`.
- **Review order and build order (D22):** `auta-dodo` → `gizo-greedy-birds` → `lion-leopard` → `dodo-magic-door` → `water-of-ladi` → `cheated-death` → `baby-witch-town` last (the two heaviest last), then the stretch tales `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`. The table below is numbered by the old slate position, not build order; rows 5, 6 and 7 are now stretch. Needs ~320 words a day from 16 Nov.
- **Resolved (D2, 17 Nov 2026; TATSU-SI-36):** every tale is finished and reviewed by the owner as Hausa reviewer, built one at a time in the build order above, so any prefix is shippable. There is no card fallback for a launch tale (a stretch tale is a labelled "Coming" entry, not a fallback, D22) and no "Modern Hausa under review" alternative; a tale shows `Modern Boko draft` until its review record exists.
- **Access:** all launch tales unlocked for judges during judging; post-judging free tier = `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`.
- **Dropped from the earlier list:** `gizo-crows` (1,019 words, no fright), `gizo-rubber-girl` (sexual passage needs cutting), `king-leper` (no fright), `three-youths` (so the **Dilemma vote** interactive has no tale at launch; it waits for a later dilemma tale), `wasp-waist`.
- **Staging rule for `baby-witch-town`:** the nine throats, the eyes in the milk and the boiled daughter are told through darkness, sound and the narration only, never drawn (steering: no gore).

| # | Tale (`id`) | Source | Night | Min | HA words | Fright / Interactive | Notes and content flags |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 1 | **How Auta Killed Dodo** (`auta-dodo`) | Tremearne 86 | Late night | 10 | 409 | `full-dark` · **Seven Stones** + dread budget (monster tale) | **Lead tale (human voice target). Free tier.** Mock built. Flags: killing, eating people, slavery, beating. |
| 2 | **Auta and the Witch** (`baby-witch-town`, *The Baby Who Outwitted the Witch and Built the First Walled Town*) | Rattray I.8 | Late night | 17 | 1,380 | `full-dark` · dread budget (monster tale) | The scariest of the 30. *Auta* (the youngest) against a shape-shifting witch; ends with the first walled town. Staging rule above. Flags: killing, beating, death. |
| 3 | **The Water of Ladi** (`water-of-ladi`) | Rattray II.23 | Late night | 7 | 558 | `night` · sung refrain | Strip Ajami OCR noise, the untranslated song at the top of the English, headers and footnote digits. **Preserve the Hyena's lisp** ("Fajimata"). Flags: eating people, death. |
| 4 | **Dodo, the Robber and the Magic Door** (`dodo-magic-door`) | Tremearne 14 | Late night | 6 | 390 | `full-dark` · tension only | "Zirka buɗe", the talking spittle. Strip variant notes from the English. Flags: killing, eating people. |
| 5 | **Gizo and the Lion** (`gizo-lion`, *The Spider and the Lion*) | Rattray II.27 | Evening | 9 | 835 | `night` · none | Red-hot skewers ("Chuwai!"), the kazaura tree. Flags: killing, beating, death. |
| 6 | **The Goat Frightens the Hyena** (`goat-hyena`) | Tremearne 23 | Evening | 4 | 401 | `night` · call-and-response | "Na kashe giwa goma." / "Gaskiya ne kuwa." Flags: killing. |
| 7 | **Gizo and the Hyena Cubs** (`gizo-hyena-cubs`, *How the Spider Ate the Hyena-Cubs' Food*) | Tremearne 18 | Evening | 4 | 318 | `night` · none | "Naku duka" (For-you-all). No content flags. |
| 8 | **The Greedy Spider and the Birds** (`gizo-greedy-birds`) | Tremearne 36 | Dusk | 3 | 281 | `gentle` · none | **Free tier.** No content flags. |
| 9 | **The Lion and the Leopard** (`lion-leopard`) | Rattray II.22 | Dusk | 2 | 182 | `gentle` · **Chant (`isChant`)** | **Free tier.** Strip running headers; mark the song `isChant: true`. Flags: killing. |
| 10 | **The Boy Who Cheated Death** (`cheated-death`) | Tremearne 96 | Late night | 14 | 1,255 | `full-dark` · chase | Ride to Death's town; the chase (stool, hammer, firewood); Rago's house. Reviewed last. Flags: killing, eating people, slavery, marriage/wives, death. |

---

## 4. Feature Decisions (Locked vs. Phase 2 vs. Cut)

### Locked NOW (Core App + Paid Value)
1. **Real Human Hausa Narration + Forced Word Alignment (`R1`):**
   - Replace synthetic voice placeholders with real Nigerian voice narration encoded as **24–32 kbps `.opus`** (tiny on Nigerian mobile connections). WebAudio (`tatsuniya-audio.js`) remains strictly for dusk ambiance, *molo* plucks, thunder, and Full Dark proximity cold cues.
   - Forced alignment produces `words: [{ w, t0, t1 }]` matching exact `.opus` timings; every narrator is credited (`narrator: { name, dialect }`).
2. **Instant Single-Word Pronunciation & Learner Controls:**
   - **Tap-word audio:** Inside `#note-popover`, *"Hear word"* seeks the already-loaded beat `.opus` to `[t0, t1 + 0.06]` and stops cleanly — **no separate `w-*.opus` files needed.**
   - **Speed & Loop:** Add `0.75x / 1x / 1.15x` playback speed (`preservesPitch = true`) and **"Loop line (*maimaita layi*)"** inside Settings (plus an unobtrusive active-chip indicator while enabled so the bottom bar remains 1 row at `390px`).
   - **Sung Refrains (*Waƙoƙin Tatsuniya*):** Beats tagged `isChant: true` (e.g., Hyena's *"Zaki bari, damisa bari!"*) style as indented call-and-response verse with a quick `"Loop chant"` action.
3. **1913/1914 -> Modern Kano Boko Orthography Diff (`Literacy Bridge`):**
   - Inside `#source-dialog` and `#note-popover`, highlight concrete historical spelling shifts (`maata -> mata`, `chiwo -> ciwo`, `karia -> ƙarya`, `tanbo -> tambo`, post-1930s hooked `ɓ/ɗ/ƙ/ƴ` standardization). 100% factual directly from the texts on hand.
4. **Printable Class Packet & Exam Mode (`B2B Course Licence Wedge`):**
   - **"Export / Print Class Packet"** button generates a clean `@media print` sheet & downloadable `.md` handout straight from the tale JSON: bibliographic citation, 3-column interlinear table (`Colonial Text | Modern Boko | English`), full vocabulary/idiom glossary, and source page list. Zero backend required.
   - **"Exam / Recitation Mode"** toggle in Settings hides English translation and word hints for self-testing or classroom use.
5. **Continue Tonight + Personal Wordbook + Anki CSV (`Retention Without Accounts`):**
   - `IndexedDB` / `localStorage` remembers exact `{ taleId, beatIndex, completedTales[], prefs }` -> one-tap **"Continue tonight"** on the Library shelf (`x / 30 read`).
   - **"Save word (*ajiye kalma*)"** inside `#note-popover` saves `{ ha, haPhonetic, gloss, colonialForm, sourceCite }` to local Wordbook with in-app flashcard review and **Anki UTF-8 `.csv` export**.
6. **Haunting Mechanics (`Costume Contest` Core):**
   - Local-clock *Tsinke* day ritual -> *"Ga ta nan"* call/response (tap + optional Mic reply) -> `inert` + invisible stage behind gate.
   - `Gentle / Night / Full Dark / Nightmare (tsoro)` lighting (D15), `fitila` narrowing on threat beats and flaring on closing `hikima`, pointer/touch spotlight revealing monsters + cold proximity cue, and strict `Reduced motion` (`sound + lighting only`).
   - Aradu / Night-3 **Kacici-Kacici Riddle Gate** preserved with clear non-Rattray provenance notice until any Rattray/Tremearne proverbs replace/supplement them.
7. **Product Shell, Trust & Discovery Surfaces (`R7` + Merged High-ROI Additions):**
   - **Edition Shelf & Continue Tonight:** (`Complete` vs `Coming · Text Preview`), About & Sources (honest colonial context, human reviewer/narrator credits, AI-assisted illustrated plates, and clean open-source licensing: the entire repository is licensed under the OSI **MIT License** at [LICENSE](../LICENSE), the 1913/1914 Rattray & Tremearne source texts and scans are **Public Domain**, and no proprietary material is kept in this repo), Pricing/Waitlist (`Night Edition` + `Course Licence`).
   - **`/judges` 90-Second Guided Path:** Dedicated unlinked walkthrough (voice highlight → tap word → Source → Full Dark monster reveal + `seven-stones` scare → read-only R8 gate audit + `.kiro` build provenance).
   - **Dark Share Cards, Bookmarks & Mistake Reports:** Exportable soot-and-amber quote/tale share cards (`Hausa + English + Malam Shaihu/Tremearne credit`), saved favorite lines (`Bookmarks`), and a zero-login `"Report a mistake"` beat sheet.

### Gated / Phase 2 / Pending Calls (Explicitly Deferred Pre-Launch Unless Changed)
- **Ajami Handling (`Decided — Option B`):** Show Ajami only as proof of origin (2-up facing leaf scan in `#source-dialog` on Rattray tales + direct link to the Internet Archive scan on Sources). No beat-level Ajami cutout toggle (`#chk-ajami`) in the reader stage, and no calligraphic word hitboxes.
- **Auth, Live Checkout (`Paystack` / `Polar`) & Web Studio CMS (`Open Call — Jamal`):** Waitlists + local `IndexedDB` + Git/Node CLI (`verify-tales.mjs`) remain the recommended Dec 4 architecture rather than ~40 dynamic routes + unverified individual KYC billing.
- **Audio & Language Expansion:** Paid human Nigerian narrators only for `"complete"` status (`Spitch TTS` accepted as the narrator, two voices, D10); `haPhonetic` tone/vowel-length layer gated behind `linguistToneReviewed === true`; French, Simpler Hausa, runtime `Ask` RAG, and `Say it` ASR deferred post-launch; Dilemma-tale voting activates cleanly when Tale #19 enters rotation.

---

## 5. Canonical Data Schema (`v2`, Backwards-Aligned to Spec Section 5)

```json
{
  "schemaVersion": 2,
  "id": "29-gizo-da-dodo",
  "shortId": "29",
  "roman": "XXIX",
  "night": 3,
  "status": "complete",
  "title": { "ha": "Wannan tatsuniyar Gizo ce", "en": "The Spider and the Dodo" },
  "source": {
    "collection": "rattray-1913",
    "work": "Hausa Folk-Lore, Customs, Proverbs, Etc.",
    "author": "Malam Shaihu",
    "collectorTranslator": "R. S. Rattray",
    "year": 1913,
    "volume": 2,
    "story": 29,
    "pages": "106-122",
    "hasAjami": true,
    "scans": {
      "primary": "https://archive.org/details/hausafolklorecus02rattuoft",
      "hausa": "https://archive.org/details/hausafolklorecus02rattuoft"
    }
  },
  "narrator": { "name": "TBD", "dialect": "Kano", "year": 2026 },
  "review": {
    "status": "reviewed",
    "by": "Reviewer Name",
    "date": "2026-11-xx",
    "haSha256": "...",
    "needsNativeReview": false,
    "linguistToneReviewed": false
  },
  "fright": {
    "level": "full-dark",
    "dread": [0.1, 0.25, 0.55, 0.85],
    "silenceBefore": [4],
    "interactive": null,
    "events": [{ "beat": 5, "kind": "shock", "score": 5 }],
    "budget": { "maxPeaks": 3, "peakScore": 4, "recoverySeconds": 8, "maxTotal": 18 }
  },
  "scenes": {
    "courtyard": {
      "art": "art/29-courtyard.avif",
      "fallbackArt": "art/29-courtyard.webp",
      "artSize": { "w": 1376, "h": 768 },
      "layers": [
        { "role": "bg", "src": "art/29-courtyard.avif", "depth": 0.35 },
        { "role": "mid-threat", "src": "art/29-dodo-layer.webp", "depth": 0.72, "revealInDark": true },
        { "role": "fg", "src": "art/29-thatch-fg.webp", "depth": 1.15 }
      ],
      "alt": "Wake standing beside her earthen oil lamp..."
    }
  },
  "beats": [
    {
      "n": 2,
      "sceneId": "courtyard",
      "artFocus": [0.7, 0.54],
      "artZoom": 1.06,
      "monster": false,
      "isChant": false,
      "isHikima": false,
      "ha": "Gizo ke da matarsa, sunanta Wake, tana da saniyarta.",
      "haPhonetic": null,
      "colonialText": "Gizo ke da maata tasa, sunanta wake, ta-na da saniarta.",
      "en": "Gizo had a wife named Bean (Wake), and she owned a cow of her own.",
      "sourcePage": 106,
      "sourceImages": {
        "leftLeaf": "scans/29/p106-ajami.webp",
        "rightLeaf": "scans/29/p106-text.webp",
        "leftBox": { "top": 19.0, "height": 5.5, "left": 8.0, "width": 84.0 },
        "rightBox": { "top": 17.5, "height": 4.2, "left": 14.0, "width": 72.0 }
      },
      "audio": "audio/29/02.opus",
      "words": [{ "w": "Gizo", "t0": 0.05, "t1": 0.5 }],
      "notes": [
        {
          "w": "matarsa,",
          "pos": "noun + poss.",
          "gloss": "His wife.",
          "diff1913": "1913 'maata tasa' -> modern 'matarsa'."
        }
      ],
      "hotspots": [
        { "id": "wake-cow", "x": 0.74, "y": 0.66, "r": 0.15, "label": { "ha": "Saniyar Wake", "en": "Wake's White Cow" }, "note": "..." }
      ]
    }
  ],
  "hikima": {
    "ha": "Domin hakanan, mugun kwaɗayi da mugun rowa ba su da kyau. Kungurus kan kusu!",
    "en": "Therefore evil greed and grasping stinginess bring ruin.",
    "provenance": "Rattray 1913, vol. 2, p. 122 (verbatim modernized)"
  }
}
```

---

## 6. Technical Stack, PWA Engineering & Repo Layout

### Recommended Stack (Synced to `.kiro/steering/start-on-cloudflare.md`, 2026-11-15)
- **TanStack Start + Cloudflare Vite plugin -> Cloudflare Workers static assets + D1 + Canvas 2D Painted Cutouts.**
  - *Stage & Reader Engine (`stage-contract.md`, `domain-reader-engine.md`):* Shell routes are prerendered in React/TanStack Start, while the reader itself mounts as a **client-only island** once per page so React never diffs or re-renders inside `#stage-viewport`. The stage drives `#parallax-rig`, `#plane-mid` (`#dodo-threat-plane`), `WebAudio` (`tatsuniya-audio.js`), and `Popover API` / `dialog.showModal()`.
  - *Locked Creature Rendering (`2026-11-15` decision via `mocks/monster-compare/`):* **2.5D Painted Woodblock-Gouache Transparent Cutouts** (`.webp` primary + `.png` fallback) composited over empty scene plates using Canvas 2D `source-atop` *fitila* shadow masks, ember eye tracking, and furnace chest-whorl glow (`4.2 KB` JS gz + `~68 KB` sprite; zero WebGL, works over `file://` and HTTP, zero external CDN requests).
  - *Minimal Backend (`start-on-cloudflare.md`):* Only two API actions (`waitlist` and `mistake report`) backed by Cloudflare D1 with Zod validation and rate limiting; Service Worker caches per-tale offline asset packs (`<= 200 KB` gzipped reader JS, `<= 140 KB` scan leaves, `24-32 kbps` `.opus`).

### Production Performance & Engineering (`R6` + `R8`)
- **Media Budget:** All spoken lines encoded as **24–32 kbps `.opus`** (fallback `.m4a` only if needed on legacy iOS), illustrations in **`AVIF`/`WebP`**, scan leaves web-optimized (`<= 140 KB` per leaf vs raw scans). Never preload all audio tracks — stream active beat + preload next beat only (`n + 1`).
- **Per-Tale Offline Packs (`R6.1`):** Each complete tale exposes a `"Download Offline"` toggle (size shown from the configured pack budget, default 8 MB per tale, D3) using `Cache Storage` to fetch `scenes + audio + scans` cleanly with progress + error/retry UI (`R6.4`).
- **UI Localization (`R6.5`):** Lightweight dictionary (`en` / `ha`) covering all chrome labels, settings, empty/offline states, and errors.
- **Automated Quality Gate (`scripts/verify-tales.mjs` — `R8`):**
  1. Validates JSON against schema (`scenes`, `source`, `review`, `fright`, `hikima`).
  2. Refuses `status: "complete"` if `needsNativeReview === true` or `review.by` is null, and automatically invalidates approval (`haSha256` mismatch) if any `beat.ha` text changes after sign-off.
  3. Checks `.opus` existence and verifies duration covers `words[last].t1`.
  4. Checks every Hausa string uses proper Unicode hooked letters (`ɓ ɗ ƙ ƴ`), verifies Gentium Plus font coverage without glyph fallback, and runs cross-field entity consistency checks (e.g., character names across `ha`, `en`, and `notes`).
  5. Renders every beat via headless Playwright at **`360x800` and `1440x900`** under all fright levels + Reduced Motion, failing CI if any visible hotspot overlaps another pin, leaves viewport bounds, enters the caption safe zone, or breaks `scrollWidth <= innerWidth`.

### Planned Directory Structure in `tatsuniya/`

```text
tatsuniya/
  LICENSE                     # OSI MIT License across the repository (1913/1914 source texts & scans are Public Domain)
  .kiro/                      # Kiro steering rules, automated fright/quality hooks, agents & skills (Required for Kiroween)
    steering/                 # 10 rule files (scope, stack, fright & safety, orthography, art, pipeline...)
    hooks/                    # fright-budget, reduced-motion-fallback, silence-check + scripts/tests
  corpus/                     # Existing curated Archive.org OCR & candidate files
  docs/
    product-and-architecture-plan.md   <-- MASTER PRODUCT PLAN (scope, tiers, schedule)
    build-plan.md                      <-- DETAILED BUILD PLAN (requirements R1-R10, design, task order)
    kiro-usage-log.md
  mocks/
    theater/                    # Canonical 2.5D Shadow Theater + Seven Stones reference mock (works on file:// & HTTP)
      index.html
      motion-theater.css
      motion-theater.js
      tatsuniya-shadows.js
      tatsuniya-audio.js
      fonts/                    # Self-hosted Gentium Plus & Cormorant Garamond .woff2 (latin + latin-ext ɓ ɗ ƙ ƴ)
      art/
      audio/
      data/
      scans/
  assets-src/                 # High-res raw plates, lossless recordings, raw scans (not shipped)
  scripts/
    verify-tales.mjs          # R8 JSON, audio duration, Gentium glyphs, consistency & 360px/1440px crop checks
    encode-media.sh           # ffmpeg AVIF/WebP + 24kbps Opus converter
    export-packet.mjs         # Batch Class Packet generator (also available client-side in app)
  public/
    manifest.webmanifest
    fonts/                    # Self-hosted Gentium Plus & Cormorant Garamond .woff2 (zero Google CDN dependency)
    data/tales/               # Compiled v2 JSONs + index.json
    art/                      # Optimized AVIF/WebP plates & 2.5D transparent foreground/threat cutout layers
    scans/                    # Optimized 1913/1914 leaf scans (proof of origin in #source-dialog + archive link)
    audio/                    # 24kbps Opus beat tracks
  src/                        # TanStack Start directory routes + framework-free stage engine:
                              # see docs/build-plan.md Part B §1 for the canonical tree
  package.json, vite.config.ts, wrangler.jsonc, migrations/
```

---

## 7. Next Steps & Shared Mock

Canonical interactive 2.5D showcase mock inside the repository: [mocks/theater/index.html](../mocks/theater/index.html) (combining the `--soot` / `--lamp` / `--lx` / `--ly` / `--creep` / `--dawn` token contract, 2.5D painted plates + ink silhouettes, 100% unabridged Story 86 text + inline sync check `scripts/check-tale-sync.mjs`, 2-up 1913/1914 source scans, Class Packet / Share Card / Mistake Report sheets, and the interactive **Seven Stones** module on Beat 4).

1. **Run the Spitch Listening & Alignment Spike (Section 9 below)** on `auta-dodo` Clips A–D and arrange the human narrator for `auta-dodo` + native Hausa reviewer for the seven launch tales (`4,455` HA words / `59` min under D22; the earlier 10-tale slate was `6,009` / `76`; `corpus/candidates.json`; needed before audio generation or marking any tale `complete`).
2. **Locked Stack, Slate & Visual Medium (`2026-11-15`):** Stack is synced to **TanStack Start on Cloudflare Workers with static assets + D1 waitlists/reports (hosting confirmed, D12, 17 Nov 2026)** (`.kiro/steering/start-on-cloudflare.md`; Auth + Paystack/Polar remain deferred to Phase 2). Monster rendering is locked to **2.5D Painted Woodblock-Gouache Cutouts + Canvas 2D *fitila* Lighting** (proven in `mocks/monster-compare/`). The **10-tale launch slate was confirmed on 15 Nov and replaced by the seven-tale launch set in D22** (`6,009` HA words / `76` min in `corpus/candidates.json`; `gizo-guinea-fowl` and `jerboa-lion` remain in `reserve`). Remaining pre-ship calls: the fallback rule for any unproofread tale by ~1 Dec. The portfolio domain's DNS is on Cloudflare, so the app deploys to a Workers custom subdomain.
3. **Dual-Text & Ajami Decision (`stage-contract.json` Amendment 2, `2026-11-15`):** Amendment 2 reversed the brief print-only experiment — `beat.ha` (modern Kano Boko with `ɓ ɗ ƙ ƴ` in Gentium Plus) leads as main text, `beat.colonial1913` stays beside it as proof (`sub-boko`, `src-colonial-line`, `src-modern-line`, `note-pop-diff` restored), and Ajami remains facsimile scan proof inside the Source dialog (`src-ajami-box`, `src-ajami-img`) only.

---

## 8. Fright Design (Costume Contest Core, merged 2026-11-15)

Working proof integrated into [mocks/theater/index.html](../mocks/theater/index.html) (Beat 4 Full Dark + Seven Stones module on Story 86).

The entry is judged on a haunting interface, so fright is a first-class feature, not a lighting setting.
Locked by this section:

> **Rewritten 17 Nov 2026 (D5).** The earlier text capped a tale at one shock and was written before the owner chose "as scary as possible, configurable". The Kiroween rules contain no content restriction beyond a generic ban on inappropriate content, so every limit below is the owner's choice. The one-shock cap is withdrawn.

1. **Sources of fear, sound first:** sound felt before heard (synthesised WebAudio drone, wind, heartbeat, breath, footsteps just outside the lamp, spatialised audio, held silences, a "best with headphones" prompt, optional phone vibration on a peak), not seeing (the lamp flickers, shrinks and dies), something that moves when unlit, words that fade or drop as the threat nears, and a choice with a clock.
2. **Visual synthesis:** painted plates, layers, sprite sequences revealed inside the aperture, shader fog and embers, and short lamp-masked clips (section 2); midground ink silhouettes and glowing eyes (`--creep`) carry the threat in the dark.
3. **Per-tale `fright` block and dread budget:** `{ level, dread[], silenceBefore[], events[], budget, interactive? }`. `events[]` are scored scare events (score 1 to 5); `budget` sets the maximum number of peaks (events at or above a threshold score), the minimum recovery silence between peaks and a total score. All are configurable per tale and clamped by a global max-intensity setting. Defaults are proposals in `docs/decisions.md` (owner-tunable).
4. **Intensity ladder:** Gentle (sauƙi), Night (dare), Full Dark (duhu) and Nightmare (tsoro), id `nightmare` (D15). First-ever open at Night, then each tale's own level capped by max intensity; Reduced Motion forces Gentle (D16).
5. **Seven Stones module:** unchanged; "Skip to story" is always available.
6. **Kept safety rules:** no autoplay sound (first user gesture); fewer than 3 flashes per second (WCAG 2.3.1); a Gentle path always (no timer, no peaks, auto-aim); Reduced Motion forces Gentle and disables vibration; content notes shown before a tale; Family mode hides the after-dark tales (the full-dark level and above). **Staging rule:** `baby-witch-town` violence is told through darkness and sound, never drawn; this is scarier and a cultural-respect choice. No copyrighted music in the video; sound is synthesised plus the Spitch voice.
7. **Ajami (`Decided — Option B`):** Ajami is shown only as proof of origin (archive scan link on Sources and facing leaf in `#source-dialog` for Rattray tales); the reader stage has no beat-level Ajami cutout toggle.
8. **Three Kiro hooks for fright:** fright-budget schema check, reduced-motion fallback check, and a silence check. The first and third enforce the OLD one-shock rule and the old silence rule until the owner applies the replacement in `docs/hook-patches.md` (TATSU-SI-57).

---

## 9. Spitch Hausa Listening & Alignment Test Plan (merged 2026-11-15)

> **Updated 17 Nov 2026 (D10).** Narration uses two Spitch voices, one female and one male, chosen by an owner listening test on candidates such as aliyu, hasan, amina, hana and zainab (Spitch lists 31 voices and no gender field). The reviewer is Jamal Ibrahim Umar. Which voice tells which tale or character is a configurable mapping.

- **Material:** 4 clips (~3 min total) from `auta-dodo.md` (Clip A: opening call; Clip B: Auta & Old Woman dialogue; Clip C: seven stones rhythm; Clip D: morning alarm `"U, U, U"`), tested in both **1914 spelling** and **Modern Kano Boko** (`ɓ ɗ ƙ ƴ`) at `0.75x` and `1x` across laptop speakers, mid-range Android speaker, and cheap earbuds, plus Whisper/forced-alignment check (`<= 150 ms` word accuracy).
- **Panel:** >= 3 native Hausa speakers (20-min blind rating `1–5` on naturalness, pronunciation, rhythm, and 10-min listenability).
- **Decision rules:**
  - **Avg >= 4.0:** Ship labeled `"synthetic voice (Spitch)"`. (The earlier "after verifying commercial terms" gate was removed 17 Nov 2026, D10: the owner pays for the generation and holds the output.)
  - **Avg 3.0–3.9:** Free tales only (labeled), human narrator for paid Night Edition.
  - **Avg < 3.0 or mispronounced words:** Ship text-only until human narrator is recorded.
