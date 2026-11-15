# Tatsuniya (Working Title) — Unified Product & Technical Architecture Plan

Status: Consolidated master plan · 2026-11-15  
Author: Unified from two earlier drafts (`product-spec-kiro.md`, `product-surfaces-kiro.md`, now kept local-only in `.archive/docs/`) and the canonical 2.5D Shadow Theater mock ([mocks/theater/index.html](file:///Users/captjay98/projects/tatsuniya/mocks/theater/index.html)).  
No repository app code (`src/`, `package.json`) committed yet — both agents share this single build plan and `mocks/theater/`.

---

## 1. Core Identity & Why People Would Pay

### Positioning
An **unabridged, manuscript-backed archival audio-reader of 1913–1914 Hausa night tales**, experienced by compound lamplight (*fitila*). Built for:

| Audience | Tier | What they pay for |
| --- | --- | --- |
| **Adults & teens of Hausa heritage** (diaspora + Nigeria) | **Night Edition** (one-off **~$9.99 USD** abroad / **PPP-localized ₦** in Nigeria, never a subscription) | Complete **unabridged** tales (lead tale `auta-dodo` human-voiced by Dec 4; remaining tales labeled honestly as text + synthetic `Spitch` audio pending human recording), offline commuting downloads, haunting *fitila* night theater, personal saved wordbook. |
| **University & adult Hausa courses** | **Course Licence** (per class, per term) | One-click **printable parallel handouts** (`1913/1914 Colonial | Modern Boko | English`), word glossaries with page citations, hooked-letter/orthography diffs, Exam Mode, and student seats. |
| **Hausa speakers in Nigeria** | **Free forever** | 3 complete flagship tales (`auta-dodo` human-voiced + `gizo-greedy-birds` and `lion-leopard` with labeled synthetic/text audio) with 100% of reading, lighting, and ritual features, working offline on a cheap 360px Android phone with zero ads. |

*Non-goals (locked):* no children's bedtime product (Dandali owns that space), no AI-generated or AI-"improved" folklore plots, no user accounts/social feeds/streaks.  
*Naming note:* `"Tatsuniya Hausa"` already exists on Android (`Softonic` listing noted in spec). Use `Tatsuniya` for the Kiroween hackathon build, then release publicly under a distinct title such as **Fitila** (*Fitila: Hausa Night Tales, 1913*) before PWA/Play Store distribution.

---

## 2. Visual & Motion Direction: 2.5D Shadow Theater (No 3D, No In-Reader Video)

Visual polish and utility live in two progressive layers driven by the **same per-tale JSON**:

1. **Layer 1 — Theater Stage (Default):** Calm `lamp-ink` soot-and-amber chrome, single top header with accurate provenance (`Malam Shaihu (author), R. S. Rattray (translator), 1913` for Rattray tales; Tremearne & Hausa teller credits for Tremearne tales), full-bleed painted scenes with crop-accurate hotspots, interactive `fitila` oil-lamp cursor/touch beam (`Gentle / Night / Full Dark`), and a one-row bottom player (`Prev / Play-Pause / Next / Source / Settings`).
2. **Layer 2 — Study & Teaching Depth (One tap inside Popover, Source, Library, or Settings):** Every spoken word opens real audio pronunciation + 1913 orthography diff + *"Save word"*; Source opens facing manuscript/print scans + printable Course Packet export; Settings adds speed/loop controls & Exam Mode.

### Medium Decision: Why 2.5D Motion Wins Over 3D or Video

| Medium | Role in Product | Architectural Reason |
| :--- | :--- | :--- |
| **Full 3D (WebGL / Three.js)** | **Excluded** | Looks plastic/gamey without a dedicated 3D art studio, clashes with the museum *lamp-and-ink* craft, blows past `< 200 KB` reader JS + budget-phone thermals, and fights fixed `(x, y)` hotspots and typography legibility. |
| **Pre-rendered Video Loops** | **Excluded inside reader**<br>**Included outside** (`30–45s` promo/judge trailer) | Per-beat MP4/WebM loops balloon a `~3–5 MB` offline pack into `40+ MB`, break `0.75x / 1x / 1.15x` playback and `Loop line`, and destroy *Full Dark* discovery (you cannot sweep *your* lamp to uncover hidden threats inside baked video). Outside the reader, one `30–45s` narrated trailer + exportable dark quote share cards belong on `/` and `/judges`. |
| **2.5D Motion & Light Choreography** | **Core reader visual engine** | Compositor-only `transform` + `opacity` layers deliver genuine shadow-theater depth at minimal KB and degrade cleanly to static states under **Reduced Motion**. |

### The 4 Core 2.5D Motion Pillars
1. **Multi-Plane 2.5D Cutout Layers (`layers[]`):** Climax scenes split into 2–3 depth planes (`background`, independent `midground` threat/Dodo silhouette revealed **only** inside the *fitila* aperture during *Full Dark*, and `foreground` compound arches/foliage) with subtle pointer/breath parallax (`0.35x / 0.7x / 1.15x`).
2. **Beat-by-Beat Camera Choreography (`artFocus` + `artZoom`):** Using compositor `transform` only, consecutive spoken beats pan/zoom smoothly across a single shared painting (`1` plate carrying `3–6` beats seamlessly).
3. **Voice-Reactive *Fitila* Flame:** Live `WebAudio AnalyserNode` gently modulates lamp radius, ember glow intensity, and warmth from the narrator's vocal amplitude (narrowing toward `dread[]` peaks and flaring warm across the closing `hikima`, strictly `< 3 flashes/sec` per WCAG 2.3.1).
4. **Soot-Dissolve & Reduced-Motion Discipline:** Soft vignette transitions + rising embers (`Canvas 2D`), reverting cleanly to static crossfades with zero spatial camera drift whenever OS `prefers-reduced-motion: reduce` or the in-app `Reduced motion` switch is active.

---

## 3. Content Architecture: Unabridged Tales & Corpus Cleanup

### A. One-to-Many Scenes (`4–7 Paintings -> Unabridged Spoken Beats`)
Our reference mock ([86-auta-da-dodo.json](file:///Users/captjay98/projects/tatsuniya/mocks/theater/data/tales/86-auta-da-dodo.json)) ships the **complete, unabridged 6-paragraph main telling** (`100%` coverage, `406/406` tokens, zero omissions) of Tremearne Story 86 (*How Auta Killed Dodo*, 1914 Hausa p. 151 & 1913 English pp. 408–410) using the `v2` schema (`schemaVersion: 2`, `scenes`, `fright`, `beats[].sceneId`).
- **Rule for all 10 tales & Beat Segmentation (Demo vs. Production):** Separate **visual scenes (`scenes[]`)** from **spoken beats (`beats[]`)**. In `mocks/theater/`, `auta-dodo` keeps its 6 source paragraphs as 6 paragraph-level beats so judges can traverse the entire unabridged story in 6 steps; in the production compiler, long paragraphs are split into `1–3` sentence beats (`15–35` beats per tale) so no single beat crowds a `390px` screen.
- **Default Fright Level Rule:** Each tale's `fright.level` (`full-dark` -> `fulldark`, `night` -> `night`, `gentle` -> `gentle`) sets the initial stage lighting on load (unless Reduced Motion is active, which forces `gentle`). Accordingly, `auta-dodo` (`level: "full-dark"`) opens in Full Dark by default so the lamp-aperture reveal is active immediately, and the reader can switch modes anytime in Settings.
- Consecutive beats reuse a scene plate via `sceneId`, panning gently with `artFocus` + `artZoom`, narrowing `fitila` radius toward danger beats, advancing `sourcePage` + scan highlight boxes, and streaming `.opus` tracks.
- **Editorial & Dec 4 Realism Rule:** Commit to **1 human-voiced tale (`auta-dodo`, ~10 min)** for the Dec 4 deadline (with text-only cadence playback until the human recording lands — never playing another tale's audio clip) and label the remaining 9 tales honestly as **text + synthetic audio (`Spitch`, pending the Section 9 listening test)**. Every modern Kano Boko beat is visibly badged as `retelling-draft` (`needsNativeReview: true`) with a verified `haSha256` digest until signed off by a native Hausa reviewer.

### B. Supporting Both Corpora + Mandatory Pre-JSON Cleanup
Inspection of [candidates.json](file:///Users/captjay98/projects/tatsuniya/corpus/candidates.json), [corpus/README.md](file:///Users/captjay98/projects/tatsuniya/corpus/README.md), and all 30 markdown files in `corpus/candidates/` establishes:

| Source Corpus | Candidates Count | Available Archival Assets | Source Modal Behavior |
| :--- | :--- | :--- | :--- |
| **Malam Shaihu / R. S. Rattray, *Hausa Folk-Lore* (1913)** (`hausafolklorecus01rattuoft`, `hausafolklorecus02rattuoft`) | **12** in `candidates/` (Vol. 2 No. 29 sits alongside these 30) | **Facing handwritten Ajami leaf + Romanised Hausa + English** (all 12 Hausa & English raw OCR blocks now extracted) | Full 2-up spread (`Ajami leaf | Printed Romanised + English`) as page-level proof of origin + archive scan link (**Option B — Decided**: no beat-level Ajami cutout toggle in the reader). |
| **A. J. N. Tremearne, *Hausa Superstitions and Customs* (1913) & *Hausa Folk-Tales* (1914)** (`cu31924026472278`, `cu31924026919518`) | **18** in `candidates/` | **Printed Romanised Hausa (1914) + Printed English (1913)** (`hasAjami: false`, no Ajami leaf scans) | `#source-dialog` shows `1914 Hausa Text Page | 1913 English Page` with Tremearne & Hausa teller credits + archive scan link. |

**5 Mandatory Corpus Cleanup Rules Before Compiling Tale JSONs:**
1. **Strip Tremearne folklorist apparatus out of `## English` (`11/18` files):** Move *"In a variant (L.T.H. ...)"*, *"A variant of this is the more common..."*, comparative notes (e.g., `Dr. Haddon op. cit.`), and leaked figure captions (`Fig. 90.`, `Fig. 53.`) out of the main narrative body into optional editorial notes so `## English` matches the 1914 Hausa story (`auta-dodo.md` `413` HA vs `1,346` EN; `lazy-frog.md` `82` HA vs `342` EN).
2. **Clean Rattray Ajami-OCR gibberish & leaked refrains:** Remove mis-OCR'd Arabic script artifacts (`fcH*Mfttt^i^&^£` in `water-of-ladi.md`, `yppfiiM^$^*£&` in `baby-witch-town.md`) and untranslated Hausa chorus fragments mixed at the top of English blocks.
3. **Strip headers, hyphenation, and inline footnote numbers carefully:** Remove running book headers (`410 HAUSA SUPERSTITIONS`, `184 STORIES ABOUT PEOPLE. No. 8`, next-tale header bleeds), rejoin line-wrap hyphens, and move Rattray superscript digits (`14 alagidigua`, `shi 2 toshe`) out of prose — **while explicitly preserving intentional dialect/comic spellings** (e.g., the Hyena's lisp `Fajimata`, `buje`, `yater of Yadi` in `water-of-ladi.md`).
4. **Replace `Age 4+..10+` tags with honest Fright Levels + Content Notes:** Provisional keyword age labels misclassify dark texts (e.g., `baby-witch-town.md` marked `8+` despite throat-slitting/cannibalism; `auta-dodo.md` marked `7+`). Because this is an adults-first app, replace childhood brackets with accurate `fright` levels and plain content warnings.
5. **Sync `candidates.json` & Demo Alignment:** `hausa_words` backfilled on the 12 Rattray objects (2026-11-15; Rattray counts skip line numbers, footnote digits and Ajami OCR noise, so they run ~5-15% below a raw word count). The canonical mock in [mocks/theater/](file:///Users/captjay98/projects/tatsuniya/mocks/theater/index.html) is now driven by **Lead Tale 86 (`auta-dodo`)** in [86-auta-da-dodo.json](file:///Users/captjay98/projects/tatsuniya/mocks/theater/data/tales/86-auta-da-dodo.json) so the **Seven Stones** module matches the exact 1913/1914 Source page (`p. 409 / p. 151`).

### C. The Launch Slate: 10 Locked, All Playable on 4 Dec (Jamal, 2026-11-15)
- **Locked 10:** 5 Late-night, 3 Evening, 2 Dusk. 6,009 Hausa words to review, ~76 min at storyteller pace. 4 Rattray (Witch, Ladi, Gizo and the Lion, Lion and Leopard) and 6 Tremearne. Chosen for fright: this is a Costume Contest entry.
- **All 10 are playable on 4 Dec:** each opens in the reader with its beats, English, word notes, art, sound and fright levels; none is a "coming" card. Reviewed Hausa and its audio follow the review order below.
- **Reserve (not at launch):** `jerboa-lion` (Tremearne 25, 426 words) and `gizo-guinea-fowl` (Tremearne 24, 743 words). Reading copies: `corpus/slot10-reading.md`.
- **Review order:** `auta-dodo` → the free tales (`gizo-greedy-birds`, `lion-leopard`) → `baby-witch-town` → `water-of-ladi`, `dodo-magic-door`, `gizo-lion`, `goat-hyena`, `gizo-hyena-cubs` → `cheated-death` last. Needs ~320 words a day from 16 Nov.
- **Open decision (Jamal):** what a tale shows if its Hausa review is not finished by ~1 Dec. Either (a) playable with the English and the original 1913 Hausa, labelled "Modern Hausa under review", no Spitch audio, or (b) it drops back to a card. (a) needs the steering rule "no text until proofread" relaxed for the 1913 text.
- **Access:** all tales unlocked for judges during judging; post-judging free tier = `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`.
- **Dropped from the earlier list:** `gizo-crows` (1,019 words, no fright), `gizo-rubber-girl` (sexual passage needs cutting), `king-leper` (no fright), `three-youths` (so the **Dilemma vote** interactive has no tale at launch; it waits for a later dilemma tale), `wasp-waist`.
- **Staging rule for `baby-witch-town`:** the nine throats, the eyes in the milk and the boiled daughter are told through darkness, sound and the narration only, never drawn (steering: no gore).

| # | Tale (`id`) | Source | Night | Min | HA words | Fright / Interactive | Notes and content flags |
| --- | --- | --- | --- | :---: | :---: | --- | --- |
| 1 | **How Auta Killed Dodo** (`auta-dodo`) | Tremearne 86 | Late night | 10 | 409 | `full-dark` · **Seven Stones** + 1 shock | **Lead tale (human voice target). Free tier.** Mock built. Flags: killing, eating people, slavery, beating. |
| 2 | **Auta and the Witch** (`baby-witch-town`, *The Baby Who Outwitted the Witch and Built the First Walled Town*) | Rattray I.8 | Late night | 17 | 1,380 | `full-dark` · 1 shock | The scariest of the 30. *Auta* (the youngest) against a shape-shifting witch; ends with the first walled town. Staging rule above. Flags: killing, beating, death. |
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
   - `Gentle / Night / Full Dark` lighting, `fitila` narrowing on threat beats and flaring on closing `hikima`, pointer/touch spotlight revealing monsters + cold proximity cue, and strict `Reduced motion` (`sound + lighting only`).
   - Aradu / Night-3 **Kacici-Kacici Riddle Gate** preserved with clear non-Rattray provenance notice until any Rattray/Tremearne proverbs replace/supplement them.
7. **Product Shell, Trust & Discovery Surfaces (`R7` + Merged High-ROI Additions):**
   - **Edition Shelf & Continue Tonight:** (`Complete` vs `Coming · Text Preview`), About & Sources (honest colonial context, human reviewer/narrator credits, AI-assisted illustrated plates, and clean open-source licensing: the entire repository is licensed under the OSI **MIT License** at [LICENSE](file:///Users/captjay98/projects/tatsuniya/LICENSE), the 1913/1914 Rattray & Tremearne source texts and scans are **Public Domain**, and no proprietary material is kept in this repo), Pricing/Waitlist (`Night Edition` + `Course Licence`).
   - **`/judges` 90-Second Guided Path:** Dedicated unlinked walkthrough (voice highlight → tap word → Source → Full Dark monster reveal + `seven-stones` scare → read-only R8 gate audit + `.kiro` build provenance).
   - **Dark Share Cards, Bookmarks & Mistake Reports:** Exportable soot-and-amber quote/tale share cards (`Hausa + English + Malam Shaihu/Tremearne credit`), saved favorite lines (`Bookmarks`), and a zero-login `"Report a mistake"` beat sheet.

### Gated / Phase 2 / Pending Calls (Explicitly Deferred Pre-Launch Unless Changed)
- **Ajami Handling (`Decided — Option B`):** Show Ajami only as proof of origin (2-up facing leaf scan in `#source-dialog` on Rattray tales + direct link to the Internet Archive scan on Sources). No beat-level Ajami cutout toggle (`#chk-ajami`) in the reader stage, and no calligraphic word hitboxes.
- **Auth, Live Checkout (`Paystack` / `Polar`) & Web Studio CMS (`Open Call — Jamal`):** Waitlists + local `IndexedDB` + Git/Node CLI (`verify-tales.mjs`) remain the recommended Dec 4 architecture rather than ~40 dynamic routes + unverified individual KYC billing.
- **Audio & Language Expansion:** Paid human Nigerian narrators only for `"complete"` status (`Spitch TTS` unverified); `haPhonetic` tone/vowel-length layer gated behind `linguistToneReviewed === true`; French, Simpler Hausa, runtime `Ask` RAG, and `Say it` ASR deferred post-launch; Dilemma-tale voting activates cleanly when Tale #19 enters rotation.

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
    "shock": { "beat": 5, "once": true }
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

### Recommended Stack
- **Zero-framework Vanilla ES Modules + Vite (`vite-plugin-pwa`) + Node R8 CLI tools.**
  - *Why:* Zero framework hydration cost on budget phones, instant first paint (`< 3s` on Slow/Fast 4G), direct access to `WebAudio`, `Canvas 2D`, `Popover API`, `dialog.showModal()`, and clean Workbox offline cache control.

### Production Performance & Engineering (`R6` + `R8`)
- **Media Budget:** All spoken lines encoded as **24–32 kbps `.opus`** (fallback `.m4a` only if needed on legacy iOS), illustrations in **`AVIF`/`WebP`**, scan leaves web-optimized (`<= 140 KB` per leaf vs raw scans). Never preload all audio tracks — stream active beat + preload next beat only (`n + 1`).
- **Per-Tale Offline Packs (`R6.1`):** Each complete tale exposes a `"Download Offline (~3–5 MB)"` toggle using `Cache Storage` to fetch `scenes + audio + scans` cleanly with progress + error/retry UI (`R6.4`).
- **UI Localization (`R6.5`):** Lightweight dictionary (`en` / `ha`) covering all chrome labels, settings, empty/offline states, and errors.
- **Automated Quality Gate (`scripts/verify-tales.mjs` — `R8`):**
  1. Validates JSON against schema (`scenes`, `source`, `review`, `fright`, `hikima`).
  2. Refuses `status: "complete"` if `needsNativeReview === true` or `review.by` is null, and automatically invalidates approval (`haSha256` mismatch) if any `beat.ha` text changes after sign-off.
  3. Checks `.opus` existence and verifies duration covers `words[last].t1`.
  4. Checks every Hausa string uses proper Unicode hooked letters (`ɓ ɗ ƙ ƴ`), verifies Gentium Plus font coverage without glyph fallback, and runs cross-field entity consistency checks (e.g., character names across `ha`, `en`, and `notes`).
  5. Renders every beat via headless Playwright at **`360x800` and `1440x900`** under all fright levels + Reduced Motion, failing CI if any visible hotspot overlaps another pin, leaves viewport bounds, enters the caption safe zone, or breaks `scrollWidth <= innerWidth`.

### Planned Directory Structure in `/Users/captjay98/projects/tatsuniya/`

```text
tatsuniya/
  LICENSE                     # OSI MIT License across the repository (1913/1914 source texts & scans are Public Domain)
  .kiro/                      # Kiro specs, steering rules & automated fright/quality hooks (Required for Kiroween)
    specs/
      tatsuniya/
        requirements.md
        design.md
        tasks.md
    steering/
      product.md
      ui-contract.md          # Locks --soot/--lamp token contract & DOM IDs
      fright-safety.md        # No gore, max 1 shock/tale, <3 flashes/sec, Gentle path required
    hooks/
      fright-budget-check.json
      reduced-motion-check.json
      silence-dread-check.json
  corpus/                     # Existing curated Archive.org OCR & candidate files
  docs/
    product-and-architecture-plan.md   <-- SINGLE MASTER BUILD PLAN
    kiro-usage-log.md
    (earlier drafts product-spec-kiro.md and product-surfaces-kiro.md: local-only in .archive/docs/)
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
  src/
    main.js                   # Router: Shelf / Reader Stage / Judges / Sources / Waitlist Pricing / Wordbook
    ui/
      gate.js                 # Local-clock tsinke + call/response + inert stage masking
      stage.js                # 2.5D multi-plane parallax, artFocus drift, fitila spotlight, crop-mapped hotspots, Full Dark reveal
      player.js               # Audio streaming, AnalyserNode voice flame, speed/loop, word-sync + [t0..t1] word clip seek
      source-sheet.js         # 1913/1914 2-up scan viewer, <mark> highlight, 1913->Boko diff, dark share card & mistake report
      workbench.js            # Printable Class Packet (print CSS + .md download), Exam Mode, Wordbook + Bookmarks + Anki CSV
      library.js              # Shelf filters, "Continue tonight", Offline Cache pack manager
      settings.js             # Tsoro fright, reading layers, reduced motion, language toggle (EN/HA)
    engines/
      ambient-audio.js        # Dusk molo / heartbeat / drone / thunder / cold proximity cues
      shadow-canvas.js        # Atmospheric silhouettes, eyes-in-dark & embers (zeroed cleanly in Reduced Motion)
    styles/
      tokens.css              # Merged soot-and-lamp tokens (lamp-ink + night theater)
      stage.css
      print.css               # Interlinear classroom packet stylesheet (@media print)
  index.html
  package.json
```

---

## 7. Next Steps & Shared Mock

Canonical interactive 2.5D showcase mock inside the repository: [mocks/theater/index.html](file:///Users/captjay98/projects/tatsuniya/mocks/theater/index.html) (combining the `--soot` / `--lamp` / `--lx` / `--ly` / `--creep` / `--dawn` token contract, 2.5D painted plates + ink silhouettes, 100% unabridged Story 86 text + inline sync check `scripts/check-tale-sync.mjs`, 2-up 1913/1914 source scans, Class Packet / Share Card / Mistake Report sheets, and the interactive **Seven Stones** module on Beat 4).

1. **Run the Spitch Listening & Alignment Spike (Section 9 below)** on `auta-dodo` Clips A–D and arrange the human narrator for `auta-dodo` + native reviewer for the 10-tale slate (~5,400 words).
2. **Confirm the remaining trade-offs:** (a) Static Vite PWA + waitlists vs. Auth + Paystack/Polar before Dec 4, and (b) public release title (*Tatsuniya* for hackathon -> *Fitila*).
3. **Ajami decision (`Locked — Option B`):** Show Ajami only as proof of origin via archive scan link and 2-up source sheet; beat-level Ajami toggle removed from the reader.

---

## 8. Fright Design (Costume Contest Core, merged 2026-11-15)

Working proof integrated into [mocks/theater/index.html](file:///Users/captjay98/projects/tatsuniya/mocks/theater/index.html) (Beat 4 Full Dark + Seven Stones module on Story 86).

The entry is judged on a haunting interface, so fright is a first-class feature, not a lighting setting.
Locked by this section:

1. **Four sources of fear:** not seeing (the lamp), something that moves when unlit (creeping Dodo, advancing 35% faster while unlit), sound felt before heard (drone: 3 detuned sawtooths `55/55.9/82.4 Hz`, wind noise, heartbeat `50–140 bpm` + Android vibration above `d > 0.6`, held silence before the throw), and a choice with a clock.
2. **Visual synthesis:** Painted plates provide compound/bush atmosphere while midground ink silhouettes and glowing eyes (`--creep`) carry the creeping monster threat in the dark and give way cleanly when illuminated.
3. **Per-tale `fright` block in the v2 schema:** `{ level, dread[] per beat, silenceBefore[], interactive?, shock? }`. Monster tales get creep, heartbeat and at most one shock. Trickster and wisdom tales stay quiet.
4. **Seven Stones module:** the lead tale ("How Auta Killed Dodo", Tremearne 86) is playable as Auta (`7` heated stones, throw when lit, dawnchord release on stone 7). It attaches to any tale through `interactive`, and "Skip to story" is always available.
5. **WebAudio-synthesised sound bed** (no audio files), complete with sound off, never before the first tap.
6. **Safety:** Gentle mode (no timer, no shock, auto-aim), reduced motion forces Gentle, one dark-red flash per attempt and well under 3 per second (WCAG 2.3.1), no gore, Family mode (F18) hides the after-dark tales.
7. **Ajami (`Decided — Option B`):** Ajami is shown only as proof of origin (archive scan link on Sources and facing leaf in `#source-dialog` for Rattray tales); the reader stage has no beat-level Ajami cutout toggle.
8. **Three Kiro hooks for fright:** fright-budget schema check, reduced-motion fallback check, and a silence check for long runs of high dread (`> 0.7` for `> 4` beats).

---

## 9. Spitch Hausa Listening & Alignment Test Plan (merged 2026-11-15)

- **Material:** 4 clips (~3 min total) from `auta-dodo.md` (Clip A: opening call; Clip B: Auta & Old Woman dialogue; Clip C: seven stones rhythm; Clip D: morning alarm `"U, U, U"`), tested in both **1914 spelling** and **Modern Kano Boko** (`ɓ ɗ ƙ ƴ`) at `0.75x` and `1x` across laptop speakers, mid-range Android speaker, and cheap earbuds, plus Whisper/forced-alignment check (`<= 150 ms` word accuracy).
- **Panel:** >= 3 native Hausa speakers (20-min blind rating `1–5` on naturalness, pronunciation, rhythm, and 10-min listenability).
- **Decision rules:**
  - **Avg >= 4.0:** Ship labeled `"synthetic voice (Spitch)"` (after verifying commercial terms).
  - **Avg 3.0–3.9:** Free tales only (labeled), human narrator for paid Night Edition.
  - **Avg < 3.0 or mispronounced words:** Ship text-only until human narrator is recorded.
