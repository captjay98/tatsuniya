# Design: Marketing site

Implements `requirements.md` (MKT-R1 to MKT-R17). Cites JUDGE-R1 to JUDGE-R4, TATSU-R2, READ-R1, FRIGHT (levels, safety), LIB-R7, DEPLOY-R4, DEPLOY-R5, DEPLOY-R7, IFACE section 6; `docs/decisions.md` D4, D5, D6, D7, D9, D10, D11, D12, D13; `.kiro/steering/design-quality.md`, `art-direction.md`, `fright-and-safety.md`, `honesty.md`, `tech-and-budgets.md`.

## Overview

Plain prerendered TanStack Start routes in the same app as the reader, sharing its tokens, fonts, buttons and the lamp component. Almost every page is static HTML plus a very small island. Three things need script: the hero lamp, the trailer player and the waitlist form. The hero and the trailer are lazy islands whose scripts count against `config/marketing.json`, not against the reader's 200 KB. All public copy lives in `src/content/marketing/*.ts` and every number on a page is read from a file at build time. No third-party origin is ever contacted.

## Routes (to be pinned in `docs/interfaces.md` section 6 by MKT 1.2)

```
Path             File                                  Render        Offline       Notes
/                src/routes/index.tsx                  prerendered   shell cache   marketing home (MKT-OP1 decided yes, D18)
/shelf           src/routes/shelf/index.tsx            prerendered   shell cache   the library (LIB), moved from "/"
/tales           src/routes/tales/index.tsx            prerendered   shell cache   plain list, JS redirects to /shelf
/tales/:slug     src/routes/tales/$slug/index.tsx      prerendered   shell cache   tale preview (MKT-R5)
/how-its-made    src/routes/how-its-made/index.tsx     prerendered   shell cache
/pricing         src/routes/pricing/index.tsx          prerendered   shell cache   JUDGE owns the forms
/faq             src/routes/faq/index.tsx              prerendered   shell cache
/press           src/routes/press/index.tsx            prerendered   shell cache
/sources         src/routes/sources/index.tsx          prerendered   shell cache   JUDGE owns the facts
/judges          src/routes/judges/index.tsx           prerendered   shell cache   noindex, unlinked
404 route        src/routes/$.tsx (not-found)          prerendered   shell cache   status 404, noindex
/offline.html    public/offline.html                   static        shell cache   no framework JS
```

## Components

- **`MarketingLayout`**: header (mark, five links: Tales, How it's made, Pricing, FAQ, Sources; "Read free" button), skip link, `main`, footer (Sources, Press, licence line, honest-label line, the compact waitlist form). It never links `/judges`.
- **`LampHero`**: island. State machine `idle-drift -> hint -> idle-sweep -> user-control`, any pointer, touch or key input moves to `user-control` and cancels the drift. Pure function `lampPosition(t, mode, input, bounds)` is tested without a DOM. The stage sets `touch-action: none` and pointer capture; the rest of the page does not. A "Calm" control and the Calm hero are the fallback (MKT-R2.5, MKT-R17.2).
- **`HeroSound`**: opt-in WebAudio bed reusing the reader's synth voices, capped at the Night level, no peak.
- **`TrailerPlayer`**: lazy island. Reads `config/trailer.json`, runs a timeline of plate, caption and sound cues, shows the poster first and the two start buttons, captions, transcript and pause.
- **`TaleCard`, `TierCard`, `HowStep`, `FaqItem`, `FactRow`, `PressAsset`**: static components fed by `index.json` and `src/content/marketing/*.ts`.
- **`WaitlistForm`**: the single JUDGE component, with a `compact` prop (email only) for the home page and tale pages (MKT-R7.2).
- **`labels.ts`**: the closed list of honest labels, shared with the reader and `scripts/copy-lint.mjs`.
- **`seo.ts`**: `head()` builders, JSON-LD builders, `sitemap` and `robots` generators.
- **Scripts**: `scripts/copy-lint.mjs`, `scripts/marketing-budget.mjs`, `scripts/render-trailer.mjs`, `scripts/make-og.mjs` (1200x630 from a plate plus the label), `scripts/marketing-shots.mjs` (the gate's screenshots).

## Data models

`config/marketing.json` (owner-tunable; the keys are the contract):

```
{
  "origin": "https://<set by the owner>",
  "budgets": {
    "homeJsGzipBytes": 70000, "otherJsGzipBytes": 25000,
    "heroPosterBytes": 80000, "imageBytes": 150000, "homeHtmlBytes": 40000,
    "lcpMs": 2500, "cls": 0.05, "longTaskMs": 200
  },
  "contact": null,
  "heroTale": "auta-dodo",
  "heroMaxLevel": "night"
}
```

`config/trailer.json`:

```
{
  "targetSeconds": 40, "minSeconds": 30, "maxSeconds": 45,
  "voice": { "role": "narrator-male", "id": "aliyu", "lang": "en" },   // D18 MKT-OP3: the narrator-male voice of config/voices.json (provisional, D17)
  "shots": [ { "id": "s1", "at": 0.0, "dur": 4.0, "plate": null, "sound": ["drone","heartbeat"], "vo": null, "caption": null }, ... ],
  "hausaLines": [ { "id": "ga-ta-nan", "shot": "s3", "text": "Ga ta nan.", "lang": "ha", "earCheck": "pending" } ],   // D18 MKT-OP4: shipped; ear check not blocking
  "picture": "plates-and-frames", "clipBudgetPerTaleBytes": 600000   // D18 MKT-OP5: a WebM clip only within this budget
}
```

A shot's `at` and `dur` are seconds; `scaleTo(config, seconds)` stretches or trims the holds (never the end card or the silence) to a requested length within the min and max.

## Trailer

Default 40 seconds. No music. Picture (D18 MKT-OP5): plates and frame sequences only by default; a short WebM clip from a tale's pack is allowed only while the clip bytes taken from that tale stay at or under `clipBudgetPerTaleBytes` (600 KB). Sound is synthesised in WebAudio (drone, heartbeat, breath, footsteps outside the lamp, one peak sting, a held silence); the only voice is the narrator-male Spitch voice of `config/voices.json` (D18 MKT-OP3; provisional `aliyu` until the owner's ear test, D17), labelled "synthetic voice (Spitch)", and every line is also a caption. Rendering for the press kit: `scripts/render-trailer.mjs` plays the same timeline in a headless browser, records the picture, renders the sound with an `OfflineAudioContext` and muxes with `ffmpeg` if installed; if `ffmpeg` is missing the script says "not rendered" and exits non-zero (the in-page trailer still works).

| # | Time | Picture | Sound | Voice-over (caption identical) |
|---|---|---|---|---|
| 1 | 0.0 to 4.0 | Black. One ember. The product name does not appear yet. | Room tone, a slow heartbeat. | none |
| 2 | 4.0 to 9.0 | The lamp ignites; the `auta-dodo` plate shows only inside the lamp circle. | Breath, one low note. | "Hausa folk-tales, as they were first written down." |
| 3 | 9.0 to 15.0 | The Hausa line appears word by word with the English line beneath; the gloss opens on one word. | Footsteps just outside the lamp. | (Hausa) "Ga ta nan." (traditional opener of the ritual; owner ear check pending, not blocking, D18) |
| 4 | 15.0 to 21.0 | The lamp is dragged; a creature frame sequence moves inside the aperture only. | Heartbeat rises, spatialised to the left. | "You choose how dark." |
| 5 | 21.0 to 26.0 | The level control steps Gentle, Night, Full Dark, Nightmare (D15); the shelf cards dim. | Drone deepens, no peak. | none |
| 6 | 26.0 to 31.0 | The two-up source sheet: the 1913 page and the Modern Boko line with the diff. | Drone thins to a single tone. | "Every word traced to the page it came from." |
| 7 | 31.0 to 34.5 | The lamp shrinks; the words drop one by one; the lamp goes out. | The one peak sting at 33.0, then the sound cuts. | none |
| 8 | 34.5 to 36.5 | Black, held. | Silence (2.0 s). | none |
| 9 | 36.5 to 40.0 | End card: "Tatsuniya", "Seven tales, with more to come. Free to start.", "AI-assisted art. Synthetic narration (Spitch). Modern Boko draft." | One soft tone. | "Tatsuniya." |

Voice-over script (English, about 22 words, plus the Hausa opener "Ga ta nan." in shot 3, D18 MKT-OP4): "Hausa folk-tales, as they were first written down. [Ga ta nan.] You choose how dark. Every word traced to the page it came from. Tatsuniya." The Calm cut keeps the same shots, replaces shot 7 with a cross-fade to black and drops the sting. The 15 to 60 second range is allowed in config; only a length inside min and max ships.

## Hero

Boot order: poster (the Calm hero image, AVIF, inline-sized) paints first; the island hydrates after first paint; `drift` runs on a fixed path for 4 seconds, then the "drag the lamp" hint shows for 3 seconds, then a slow sweep of 12 seconds per loop continues until input. Input snaps the lamp to the pointer with 80 ms smoothing. Keyboard arrows move 8 percent of the stage per press. The lamp aperture is a CSS mask over the plate; the creature frames (when present) are an atlas drawn in the aperture only. The hero never exceeds the Night level and never plays a peak.

## Correctness properties

- **P1: Copy is plain and supported.** For any string in `src/content/marketing/*.ts`, `scripts/copy-lint.mjs` accepts it only if it has no banned phrase, no claim that AI wrote or improved a plot, and every number is bound to a source key. A string with "AI-improved", "revolutionary" or an unsourced count is refused. Validates: MKT-R1.1, MKT-R1.2, MKT-R1.3.
- **P2: Labels are closed and always shown.** For any marketing route that renders a plate, a voice or a Modern Boko line, the built HTML contains the matching label from the closed list, and no label outside the list appears. Validates: MKT-R1.4, MKT-R1.5, MKT-R3.2.
- **P3: Hausa on the site is quoted or signed.** For any `lang="ha"` text on a marketing route, it is either a tale line from the catalogue or the opening ritual, or the config marks it signed. Validates: MKT-R1.6, MKT-R3.8.
- **P4: The lamp is never lost.** For any time, input sequence and bounds (including 360x640), `lampPosition` stays inside the stage bounds, moves with no input after the first beat, and a user input always takes control. Validates: MKT-R2.1, MKT-R2.2.
- **P5: Touch capture is limited to the stage.** On a 360x640 page, a vertical swipe outside `#hero-stage` scrolls the page and a drag inside it moves the lamp and does not scroll. Validates: MKT-R2.2, MKT-R2.6.
- **P6: The hero is silent and calm by default.** With a fresh profile, no `AudioContext` is running and no vibration call has been made on `/`; with Reduced Motion, Gentle or no JavaScript, the Calm hero shows and nothing animates. Validates: MKT-R2.4, MKT-R2.5, MKT-R17.1, MKT-R17.2.
- **P7: The hero fits a small phone.** At 360x640 (with the `100vh` fallback) the name, the sentence and the "Read a tale free" button are inside the viewport with no scroll. Validates: MKT-R2.3, MKT-R2.6, MKT-R13.5.
- **P8: The home sections are in order.** The built `/` has, in order, the hero, trailer, how it works, the tales, the tiers and the closing action, each a section with one heading. Validates: MKT-R2.7, MKT-R4.1, MKT-R4.3.
- **P9: The trailer timeline is consistent.** For any valid `config/trailer.json` and any requested length in min and max, shots are contiguous with no gap or overlap, the sum equals the length within 0.5 s, the silence before the end card is at least 1.5 s, there is at most one peak, shots outside the range fail, the `Ga ta nan` line is present in shot 3 with an `earCheck` value, and the clip bytes taken from any one tale are at most `clipBudgetPerTaleBytes`. Validates: MKT-R3.1, MKT-R3.2, MKT-R3.4, MKT-R3.6, MKT-R3.8.
- **P10: The trailer is silent music-wise and captioned.** Every sound cue is a synthesised voice from the allow-list, the only audio file is the Spitch voice-over, and every voice-over line has an identical caption and a transcript entry. Validates: MKT-R3.3, MKT-R3.5.
- **P11: The trailer shows only what exists.** Every plate, creature and capture a shot names resolves to a file in the repository, and no shot names a feature absent from the built routes. Validates: MKT-R3.4, MKT-R16.5.
- **P12: The trailer never starts by itself and obeys safety.** On load no media plays; the two start buttons exist; the flash counter of the timeline is below 3 per second in every one-second window; the Calm cut has no peak and no flicker. Validates: MKT-R3.5, MKT-R3.6, MKT-R17.1, MKT-R17.2.
- **P13: The export is honest.** `render-trailer.mjs` writes the record (tool, date, length, bytes) when it renders and prints "not rendered" with a non-zero exit when `ffmpeg` is missing; the press page shows the file only when it exists. Validates: MKT-R3.7, MKT-R9.1.
- **P14: How-it-works and tales come from the catalogue.** The seven launch cards then three stretch cards equal the entries of `index.json` in order, a stretch card is always "Coming", each status equals its pack state, a tale without a ready pack has no Read link, and removing an entry removes its card. Validates: MKT-R4.2, MKT-R4.4, MKT-R5.4.
- **P15: Tiers match pricing.** The tier cards on `/` and the tiers on `/pricing` come from one module, show no price, and carry "Nothing is charged." Validates: MKT-R4.3, MKT-R7.3.
- **P16: Tale preview is complete and spoiler-free.** Each `/tales/:slug` shows the fields of MKT-R5.1, content notes before any plate, the first beat only, the darkest-tale sentence where the tale's `fright` or flag requires it, and an unknown slug gives the 404 route. Validates: MKT-R5.1, MKT-R5.2, MKT-R5.3, MKT-R5.5, MKT-R17.3, MKT-R17.4.
- **P17: How-its-made is derived.** Every count and status on the page equals the catalogue or review field it is read from, and an absent source prints "not recorded"; the required statements (plates AI-assisted, narration synthetic, no AI plot, a person decides, licences) are present. Validates: MKT-R6.1, MKT-R6.2, MKT-R6.3, MKT-R6.4, MKT-R6.5, MKT-R6.6, MKT-R6.7.
- **P18: One form implementation.** `/pricing`, the home and the tale-page footers render the same `WaitlistForm`, post to `submitWaitlist` with the same schema, and keep typed values on failure; the page states what is collected and that nothing is charged. Validates: MKT-R7.1, MKT-R7.2, MKT-R7.3, MKT-R7.4.
- **P19: FAQ is complete and structured.** `/faq` has the ten questions, each answer at most 60 words, the review answer equals the catalogue state, no answer contains "natural" or "native" for a voice, and the `FAQPage` JSON-LD equals the visible text. Validates: MKT-R8.1, MKT-R8.2, MKT-R8.3, MKT-R8.4.
- **P20: The contest is named only in the press kit.** Across all built marketing routes, "Costume Contest" and "KiroweenHackathon26" appear only on `/press` and its downloads, no prize or placing claim appears anywhere, and the press page lists the assets and facts of MKT-R9.1, with a contact line only if configured. Validates: MKT-R9.1, MKT-R9.2, MKT-R9.3, MKT-R9.5.
- **P21: Kiro counts are supported.** The press page's counts equal `judge-facts.json`; a missing source prints "not run". Validates: MKT-R9.4, MKT-R10.1.
- **P22: `/judges` is unlinked.** No built marketing page, sitemap or nav contains a link to `/judges`; the route is prerendered, `noindex`, and uses the shared layout; `/sources` is linked from the footer, how-its-made and FAQ. Validates: MKT-R10.1, MKT-R10.2, MKT-R10.3.
- **P23: The error pages are Tatsuniya.** An unknown path returns status 404, `noindex`, the lamp-out page with two links; `/offline.html` has no framework script, links the shelf and is in the shell cache; under Reduced Motion neither animates. Validates: MKT-R11.1, MKT-R11.2, MKT-R11.3.
- **P24: Head tags are right.** For each indexable route: one `h1`, unique title at most 60 characters, description at most 155, canonical from the config origin, OG and Twitter tags with a 1200x630 image and alt, and no tag points to another origin except the canonical origin. Validates: MKT-R12.1, MKT-R12.2.
- **P25: Sitemap, robots and structured data are honest.** The sitemap lists exactly the indexable prerendered routes (no `/judges`, 404, offline); JSON-LD contains only the allowed types, and no `Review`, `AggregateRating`, priced `Offer` or `VideoObject` before the trailer exists. Validates: MKT-R12.3, MKT-R12.4.
- **P26: No third party.** For any marketing route, a headless load makes zero requests to another origin and loads no tracker or analytics script. Validates: MKT-R12.5, MKT-R15.5.
- **P27: Budgets hold.** For every built marketing route, JS gzip, image bytes and HTML bytes are at or under the numbers in `config/marketing.json`; raising a number needs only the config; the reader budget script is unchanged. Validates: MKT-R13.1, MKT-R13.2.
- **P28: Lab performance is recorded.** The measured LCP, CLS and longest task at 390x844 are written to `docs/evidence/ui/marketing-perf.md` and are at or under the configured targets, or the file says "not run". Validates: MKT-R13.3.
- **P29: Accessibility holds.** On every marketing route at 360x800 and 1440x900: axe-core has zero serious or critical findings, every control is at least 44x44, text at least 12 px, one `h1`, landmarks and a skip link exist, there is no horizontal scroll and no layout shift above the configured CLS. Validates: MKT-R13.4, MKT-R13.6, MKT-R15.5.
- **P30: Reduced data and motion.** With `prefers-reduced-data` or `prefers-reduced-motion`, no hero sequence or trailer preload is requested. Validates: MKT-R13.5, MKT-R2.5.
- **P31: The build is files.** The build output contains an HTML file for every route in the list, each with its text, links and JSON-LD readable with JavaScript disabled, and the only server function bound to a marketing route is `submitWaitlist`. Validates: MKT-R14.1, MKT-R14.3.
- **P32: Cloudflare serves it right.** `wrangler.jsonc` serves the output as static assets with immutable caching for fingerprinted files, short HTML cache, and 404 and `noindex` handling; the routes are in `docs/interfaces.md` section 6 and the shell cache list; no deploy command is run by any task. Validates: MKT-R14.2, MKT-R14.4.
- **P33: Same visual language.** Every marketing route uses only token values from `tokens.css` and the reader's fonts and components; a ported element keeps the mock's ids and tokens; no colour, font or spacing literal outside the tokens appears in marketing CSS. Validates: MKT-R15.1, MKT-R15.2.
- **P34: Art leads, text stays.** On each route the plate or lamp is the first visual, and with art and sound off the text carries the full meaning (no information only in a plate or a sound). Validates: MKT-R15.3.
- **P35: The visual review gate holds.** Shots exist at 360x800, 390x844 and 1440x900 for every marketing route, the qa review file lists a finding or "none" for each, and each route has an owner signature; an unsigned route fails the gate. Validates: MKT-R15.4, MKT-R11.4.
- **P36: Parity with the mock is recorded.** The parity file lists every difference in the hero, header and buttons at the three viewports, each marked fixed or accepted. Validates: MKT-R15.6.
- **P37: Exploration is recorded truthfully.** `docs/ui/marketing/direction.md` says "ran" with frame files or "not run" with a reason, states the global-skill and MCP visibility caveat, and the repo skill exists with its frontmatter. Validates: MKT-R16.1, MKT-R16.2, MKT-R16.3, MKT-R16.4.
- **P38: Dark plates are announced.** Before any dark plate or trailer sound, content notes, fright level and the headphones prompt are shown, and no marketing page draws violence (the darkest tales show silhouette, light and caption only). Validates: MKT-R17.3, MKT-R17.4.

## Decided points (formerly open; decided 18 Nov 2026 by the assistant under the owner's delegation, `docs/decisions.md` D18)

- **MKT-OP1: the home route. Yes.** The marketing home is at `/`, the shelf moves to `/shelf`, and the installed PWA opens at `/shelf` (`start_url`). `docs/interfaces.md` section 6 is updated to match.
- **MKT-OP2: screenshot folder. Unified on `docs/evidence/ui/`.** Marketing shots go to `docs/evidence/ui/marketing/`, JUDGE shots to `docs/evidence/ui/judges/`, library and inner-page shots to `docs/evidence/ui/library/` and `docs/evidence/ui/inner/`; `docs/ui/shots/` is no longer used.
- **MKT-OP3: trailer voice.** The narrator-male voice of `config/voices.json` (provisional `aliyu`, D17) until the owner's ear test says otherwise; changing the voice map changes the trailer voice.
- **MKT-OP4: Hausa line in the trailer. Included.** `Ga ta nan` is the traditional storytelling opener already used in the product's opening ritual; it ships in shot 3, flagged `earCheck: "pending"` for the owner's ear check, which does not block (MKT-R3.8).
- **MKT-OP5: clip use.** Plates and frame sequences by default; a short WebM clip is allowed only while the clip bytes taken from a tale stay at or under `clipBudgetPerTaleBytes` (600 KB) in `config/trailer.json` (MKT-R3.4).
