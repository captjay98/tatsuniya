# Implementation Plan: Marketing site

Implements `requirements.md` (MKT-R1 to MKT-R17) per `design.md` (properties MKT-P1 to MKT-P38). Conventions: red first (write the failing test, watch it fail, then build); a task is ticked only after its test is green and the gate passes. Order across specs: the owner's hook gate (FRIGHT 0.1) and the local scaffold (DEPLOY 1.1 to 1.3) come first, then the reader's visual language is fixed (READ 3 to 8, LIB and JUDGE inner pages); this spec then runs in parallel with the later tales (`docs/build-plan.md`, "Task order across specs"). No task deploys, pushes or creates a remote (D14). Build rule: port the mock code, do not regenerate it from the specs (`design-quality.md`).

## 1. Foundations (config, copy lint, labels, routes)

- [x] 1.1 Test then implement `config/marketing.json` and `config/trailer.json` with their Zod schemas, the closed label list `labels.ts`, and `scripts/copy-lint.mjs` over `src/content/marketing/*.ts` (banned phrases, "AI-improved plot" claims, unsourced numbers, labels outside the list).
  - _Requirements: MKT-R1.1, MKT-R1.2, MKT-R1.3, MKT-R1.4_
  - _Properties: MKT-P1_
  - _Test: `scripts/tests/copy-lint.test.mjs`, `tests/unit/MarketingConfigSchemaTest.ts`_
- [x] 1.2 Pin the marketing routes decided by D18 (MKT-OP1 yes: home at `/`, the shelf at `/shelf`, `/tales`, `/tales/:slug`, `/how-its-made`, `/pricing`, `/faq`, `/press`, `/sources`, `/judges`, the 404 route, `/offline.html`) in `docs/interfaces.md` section 6 and the offline shell cache list, with a route-table test that fails on a missing or flat dot-named route file and on a PWA `start_url` other than `/shelf`.
  - _Requirements: MKT-R14.4_
  - _Properties: MKT-P32_
  - _Test: `tests/unit/MarketingRoutesPinTest.ts`_
- [x] 1.3 Test then implement the label guard: every plate, voice and Modern Boko line rendered by a marketing component carries its honest label from `labels.ts`, and the Hausa guard permits only catalogue lines, the opening ritual or signed text.
  - _Requirements: MKT-R1.5, MKT-R1.6_
  - _Properties: MKT-P2, MKT-P3_
  - _Test: `tests/unit/MarketingLabelsTest.ts`, `tests/e2e/marketing-labels.spec.ts`_

## 2. Design exploration and the adapted skill (D9)

- [x] 2.1 Run the design-exploration step: when the Figma or Stitch MCP is connected, produce two or three frames each of the home hero, the tiers and the pricing page under `docs/ui/marketing/exploration/`, and write the choice and reasons in `docs/ui/marketing/direction.md`; when no design MCP is connected, write "not run" with the reason and continue from the mocks. The file also carries the visibility caveat: the global skill `design-taste-frontend` (a skill under `~/.kiro/skills` or another global location) and the design MCPs are not visible to Kiro or to a judge reading the repository; only the repo skill and the recorded outputs are claimed.
  - _Requirements: MKT-R16.1, MKT-R16.2, MKT-R16.4_
  - _Properties: MKT-P37_
  - _Test: `scripts/tests/marketing-direction.test.mjs` (the file exists, says "ran" with at least one frame file or "not run" with a reason, and contains the caveat)_
- [x] 2.2 Check the adapted repo skill `.kiro/skills/marketing-design-taste/SKILL.md` (frontmatter, the rules of MKT-R16.3, the caveat, no stock photography), reconcile it with `design-quality.md` and `art-direction.md` after the exploration, and mirror it into the power when the owner next reinstalls it (`powers/tatsuniya`).
  - _Requirements: MKT-R16.3, MKT-R16.5_
  - _Properties: MKT-P37, MKT-P11_
  - _Test: `scripts/tests/marketing-skill.test.mjs`_

## 3. Shell and shared components

- [x] 3.1 Port the header, buttons, focus ring and tokens from `mocks/theater/` into `MarketingLayout` (mark, five links, "Read free", skip link, footer with Sources, Press, licence line and honest-label line), with no link to `/judges`, and the shared 360, 390 and 1440 layout rules.
  - _Requirements: MKT-R10.2, MKT-R10.3, MKT-R15.1, MKT-R15.2_
  - _Properties: MKT-P22, MKT-P33_
  - _Test: `tests/unit/MarketingLayoutTest.ts`, `tests/unit/MarketingTokensOnlyTest.ts`_
- [x] 3.2 Add the `compact` mode to the JUDGE `WaitlistForm` (email only) and mount it on the home page and tale-page footers with the same schema and server function and the collected-fields and "Nothing is charged" statements.
  - _Requirements: MKT-R7.2, MKT-R7.3_
  - _Properties: MKT-P18_
  - _Test: `tests/unit/WaitlistFormCompactTest.ts`, `tests/e2e/marketing-waitlist.spec.ts`_
- [x] 3.3 Place `/sources` and `/judges` in the marketing layout, link `/sources` from the footer, how-its-made and FAQ, keep `/judges` `noindex` and unlinked, and leave their content to the JUDGE spec.
  - _Requirements: MKT-R10.1, MKT-R10.2, MKT-R10.3_
  - _Properties: MKT-P22_
  - _Test: `tests/e2e/judges-unlinked.spec.ts`_

## 4. The lamp-lit hero

- [x] 4.1 Test then implement the pure `lampPosition(t, mode, input, bounds)` with the modes `idle-drift`, `hint`, `idle-sweep` and `user-control`.
  - _Requirements: MKT-R2.1, MKT-R2.2_
  - _Properties: MKT-P4_
  - _Test: `tests/property/LampPositionPropertyTest.ts`_
- [x] 4.2 Build `LampHero` from the reader's lamp mask: drift, "drag the lamp" hint, idle sweep, pointer, finger drag (`touch-action: none` and pointer capture on `#hero-stage` only), arrow keys and the "Light the lamp" button.
  - _Requirements: MKT-R2.1, MKT-R2.2_
  - _Properties: MKT-P4, MKT-P5_
  - _Test: `tests/e2e/hero-lamp.spec.ts` (360x640 touch swipe outside and drag inside the stage)_
- [x] 4.3 Build the hero's reveal: the `auta-dodo` plate and the creature frame sequence in the aperture only, the product name and one plain sentence, "Read a tale free", `100vh` before `100dvh`, and the labels.
  - _Requirements: MKT-R2.3, MKT-R2.6_
  - _Properties: MKT-P7, MKT-P2_
  - _Test: `tests/e2e/hero-fit.spec.ts` (360x640 and 390x844)_
- [x] 4.4 Build the opt-in `HeroSound` (headphones prompt, heartbeat, breath, footsteps; Night cap; no peak) and prove that nothing sounds, vibrates or autoplays on load.
  - _Requirements: MKT-R2.4, MKT-R17.1, MKT-R17.3_
  - _Properties: MKT-P6, MKT-P38_
  - _Test: `tests/e2e/hero-silent-by-default.spec.ts`, `tests/unit/HeroSoundCapTest.ts`_
- [x] 4.5 Build the Calm hero (static plate, same text and actions) for Reduced Motion, Gentle, no JavaScript and the "Calm" control stored in local storage only, and the flash counter test.
  - _Requirements: MKT-R2.5, MKT-R17.2_
  - _Properties: MKT-P6, MKT-P30_
  - _Test: `tests/e2e/hero-calm.spec.ts`, `tests/unit/FlashRateTest.ts`_

## 5. The trailer

- [x] 5.1 Test then implement `trailerTimeline` and `scaleTo` over `config/trailer.json`: contiguous shots, the default 40 s, a configured length in min and max, the 1.5 s silence, at most one peak, the end card, the `Ga ta nan` line kept in shot 3 with `earCheck` recorded (D18), and a clip taken from a tale refused when its bytes exceed `clipBudgetPerTaleBytes` (600000).
  - _Requirements: MKT-R3.1, MKT-R3.2, MKT-R3.4, MKT-R3.6, MKT-R3.8_
  - _Properties: MKT-P9, MKT-P3_
  - _Test: `tests/property/TrailerTimelinePropertyTest.ts`_
- [x] 5.2 Write the shot list of `design.md` into `config/trailer.json` and the voice-over script and captions into `src/content/marketing/trailer.ts`, with the honest labels on the end card, and check that every named plate, creature and capture exists and no shot shows a feature the built app lacks.
  - _Requirements: MKT-R3.2, MKT-R3.3, MKT-R3.4, MKT-R16.5_
  - _Properties: MKT-P10, MKT-P11_
  - _Test: `scripts/tests/trailer-assets.test.mjs`, `tests/unit/TrailerCaptionsTest.ts`_
- [ ] 5.3 Build the synthesised sound cues in WebAudio (drone, heartbeat, breath, footsteps, one peak, silence) with no audio file other than the Spitch voice-over, and generate the voice-over with the narration pipeline in the narrator-male voice of `config/voices.json` (D18 MKT-OP3, provisional `aliyu`), labelled "synthetic voice (Spitch)".
  - _Requirements: MKT-R3.3_
  - _Properties: MKT-P10_
  - _Test: `tests/unit/TrailerSoundCuesTest.ts`, `scripts/tests/trailer-audio-sources.test.mjs`_
- [x] 5.4 Build `TrailerPlayer`: poster first, "Play trailer (sound)" and "Play without sound", lazy load on first press, captions, transcript, pause, the Calm cut, and nothing playing on load.
  - _Requirements: MKT-R3.5, MKT-R3.6, MKT-R17.1, MKT-R17.2_
  - _Properties: MKT-P12_
  - _Test: `tests/e2e/trailer-player.spec.ts`_
- [ ] 5.5 Build `scripts/render-trailer.mjs` (same timeline, headless browser, `OfflineAudioContext`, `ffmpeg` mux) writing the record (tool, date, length, bytes), printing "not rendered" and exiting non-zero without `ffmpeg`, and render the file once the plates and the voice exist.
  - _Requirements: MKT-R3.7_
  - _Properties: MKT-P13_
  - _Test: `scripts/tests/render-trailer.test.mjs` (result file `docs/evidence/ui/trailer-render.md`)_

## 6. Pages

- [x] 6.1 Build the home sections after the hero in order: trailer, how it works (four steps with real captures and labels), the seven tales, the tiers and the closing action.
  - _Requirements: MKT-R2.7, MKT-R4.1, MKT-R4.3_
  - _Properties: MKT-P8, MKT-P15_
  - _Test: `tests/e2e/home-sections.spec.ts`, `tests/unit/TiersModuleTest.ts`_
- [x] 6.2 Build the seven launch-tale cards plus three "Coming" stretch cards (D22) from `index.json` in build order, with title, credit, fright level, content notes, provenance label, audio badge and a "Ready" or "Coming" status from the file, linking each to its page.
  - _Requirements: MKT-R4.2, MKT-R4.4_
  - _Properties: MKT-P14_
  - _Test: `tests/unit/TaleCardsCatalogueTest.ts`_
- [x] 6.3 Build `/tales` and `/tales/:slug` with the fields of MKT-R5.1, the spoiler-free preview plate and first beat, the content notes before the plate, the darkest-tale sentence and "Coming" with the waitlist link; the unknown slug returns the 404 route.
  - _Requirements: MKT-R5.1, MKT-R5.2, MKT-R5.3, MKT-R5.4, MKT-R5.5, MKT-R17.3, MKT-R17.4_
  - _Properties: MKT-P16, MKT-P14, MKT-P38_
  - _Test: `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts`_
- [x] 6.4 Build `/how-its-made` from the catalogue and review fields with the required statements and "not recorded" for an absent source.
  - _Requirements: MKT-R6.1, MKT-R6.2, MKT-R6.3, MKT-R6.4, MKT-R6.5, MKT-R6.6, MKT-R6.7_
  - _Properties: MKT-P17_
  - _Test: `tests/unit/HowItsMadePageTest.ts`_
- [x] 6.5 Mount `/pricing` in the marketing layout, reusing the JUDGE forms, schema, states and function with no second implementation, and the no-JavaScript reading note.
  - _Requirements: MKT-R7.1, MKT-R7.3, MKT-R7.4_
  - _Properties: MKT-P18_
  - _Test: `tests/e2e/marketing-pricing.spec.ts`_
- [x] 6.6 Build `/faq` with the ten questions, answers of at most 60 words from recorded facts, the review-state answer from the catalogue, and `FAQPage` data from the same source.
  - _Requirements: MKT-R8.1, MKT-R8.2, MKT-R8.3, MKT-R8.4_
  - _Properties: MKT-P19_
  - _Test: `tests/unit/FaqPageTest.ts`_
- [x] 6.7 Build `/press`: description, fact sheet, labels, credits, logo and mark SVG, screenshots, trailer file and OG image with sizes and licence lines, the Kiro counts from `judge-facts.json`, and the optional contact line.
  - _Requirements: MKT-R9.1, MKT-R9.4, MKT-R9.5, MKT-R10.1_
  - _Properties: MKT-P20, MKT-P21_
  - _Test: `tests/unit/PressPageTest.ts`_
- [x] 6.8 Add the press-only framing and Bonus material: the Costume Contest statement quoting the rules, the blog outline from `docs/devlog.md` and the `#KiroweenHackathon26` post, with no prize or placing claim, and a scan proving that the contest and the hashtag appear on no other route.
  - _Requirements: MKT-R9.2, MKT-R9.3_
  - _Properties: MKT-P20_
  - _Test: `tests/unit/ContestOnlyOnPressTest.ts`, `scripts/tests/press-material.test.mjs`_
- [x] 6.9 Build the 404 route (lamp that went out, one sentence, two links, status 404, `noindex`) and `/offline.html` (static, no framework script, link to the shelf, in the shell cache), both Calm.
  - _Requirements: MKT-R11.1, MKT-R11.2, MKT-R11.3_
  - _Properties: MKT-P23_
  - _Test: `tests/e2e/error-pages.spec.ts`, `tests/e2e/offline-page.spec.ts`_

## 7. SEO, prerender, budgets, accessibility

- [x] 7.1 Test then implement `seo.ts` (title at most 60, description at most 155, canonical, one `h1`, Open Graph and Twitter tags, `lang`), `scripts/make-og.mjs` (1200x630 with the label on the image) and the per-route head.
  - _Requirements: MKT-R12.1, MKT-R12.2_
  - _Properties: MKT-P24_
  - _Test: `tests/unit/SeoHeadTest.ts`, `scripts/tests/make-og.test.mjs`_
- [x] 7.2 Generate `sitemap.xml`, `robots.txt` and the JSON-LD (allowed types only; no `Review`, `AggregateRating`, priced `Offer`, or `VideoObject` before the trailer exists).
  - _Requirements: MKT-R12.3, MKT-R12.4_
  - _Properties: MKT-P25_
  - _Test: `tests/unit/SitemapRobotsJsonLdTest.ts`_
- [x] 7.3 Prove that no marketing route makes a request to another origin and loads no tracker, script or font from outside.
  - _Requirements: MKT-R12.5, MKT-R15.5_
  - _Properties: MKT-P26_
  - _Test: `tests/e2e/marketing-no-third-party.spec.ts`_
- [x] 7.4 Implement `scripts/marketing-budget.mjs` (JS gzip, images, HTML per built route against `config/marketing.json`), add it to `npm run verify`, and keep the reader budget separate.
  - _Requirements: MKT-R13.1, MKT-R13.2_
  - _Properties: MKT-P27_
  - _Test: `scripts/tests/marketing-budget.test.mjs`_
- [x] 7.5 Measure LCP, CLS and the longest task at 390x844 with mid-tier mobile throttling on the built site and write `docs/evidence/ui/marketing-perf.md` (numbers or "not run").
  - _Requirements: MKT-R13.3_
  - _Properties: MKT-P28_
  - _Test: `tests/e2e/marketing-perf.spec.ts` (result file `docs/evidence/ui/marketing-perf.md`)_
- [x] 7.6 Run axe-core, target size, text size, landmark, skip-link, caption and no-horizontal-scroll checks on every marketing route at 360x800 and 1440x900.
  - _Requirements: MKT-R13.4, MKT-R13.6_
  - _Properties: MKT-P29_
  - _Test: `tests/e2e/marketing-a11y.spec.ts`_
- [x] 7.7 Honour `prefers-reduced-data` and `prefers-reduced-motion`, and add the `100vh` fallback lint over marketing CSS.
  - _Requirements: MKT-R13.5_
  - _Properties: MKT-P30, MKT-P7_
  - _Test: `tests/e2e/marketing-reduced.spec.ts`, `scripts/tests/dvh-fallback.test.mjs`_
- [x] 7.8 Prerender every marketing route to static HTML with text, links and JSON-LD readable without JavaScript, and prove that `submitWaitlist` is the only server function a marketing route uses.
  - _Requirements: MKT-R14.1, MKT-R14.3_
  - _Properties: MKT-P31_
  - _Test: `tests/e2e/marketing-prerender-nojs.spec.ts`, `scripts/tests/prerender-output.test.mjs`_
- [x] 7.9 Check the Cloudflare static-assets config for the marketing output (immutable caching for fingerprinted files, short HTML cache, 404 and `noindex` handling) without running a deploy.
  - _Requirements: MKT-R14.2, MKT-R14.4_
  - _Properties: MKT-P32_
  - _Test: `scripts/tests/wrangler-marketing.test.mjs`_

## 8. Visual language and the review gate (D8, D9)

- [x] 8.1 Layout and hierarchy pass for every marketing route at 360, 390 and 1440 px (heading hierarchy, measure, token spacing, one idea per screen on a phone, equal edges), with the plate or lamp first and the text complete with art and sound off.
  - _Requirements: MKT-R15.2, MKT-R15.3_
  - _Properties: MKT-P33, MKT-P34_
  - _Test: `tests/e2e/marketing-layout.spec.ts`_
- [ ] 8.2 Add the visual review gate: `scripts/marketing-shots.mjs` saves every route at 360x800, 390x844 and 1440x900 under `docs/evidence/ui/marketing/`, the overflow, clipping, 44 px, contrast, third-party and label checks run, the qa agent reviews against `art-direction.md` into `docs/evidence/qa/marketing-review.md`, and the owner signs each route.
  - _Requirements: MKT-R15.4, MKT-R15.5, MKT-R11.4_
  - _Properties: MKT-P35, MKT-P23_
  - _Test: `tests/e2e/marketing-visual.spec.ts`, result file `docs/evidence/qa/marketing-review.md` (qa review and owner signature)_
- [ ] 8.3 Add the visual-parity task: screenshot the hero, the header and the buttons in the app and in the mock at the three viewports and record every difference as fixed or accepted by the owner.
  - _Requirements: MKT-R15.6, MKT-R15.1_
  - _Properties: MKT-P36, MKT-P33_
  - _Test: `tests/e2e/visual-parity-marketing.spec.ts`, result file `docs/evidence/ui/marketing/parity-marketing.md`_
- [ ] 8.4 Run the whole marketing suite and `npm run verify` on the built site once, record the commands and results in `docs/evidence/ui/marketing-verify.md` ("not run" for anything not run), and hand the owner the sign-off list (routes, trailer, Hausa lines, voice choice).
  - _Requirements: MKT-R13.2, MKT-R15.4_
  - _Properties: MKT-P27, MKT-P35_
  - _Test: `scripts/tests/marketing-verify-record.test.mjs`_
