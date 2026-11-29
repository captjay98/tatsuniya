# Decisions

Owner decisions recorded 17 Nov 2026 from the owner's chat messages (verbatim request is in the run brief), and delegated decisions recorded 18 Nov 2026. Each decision has an id (D1 to D23), the reasoning, the documents it changes and the `TATSU-SI-n` entries it closes or updates (`docs/spec-issues.md`). Where a decision is a recommendation the owner may change, it is marked **Recommendation**; the points that remain open are listed under "Points still open".

**Rule of precedence.** `.kiro/specs/*` win over `docs/build-plan.md` and `docs/product-and-architecture-plan.md` (TATSU-R3.1). This file wins over both where it is newer. Hook scripts, fixtures and tests are owner-only (see `docs/hook-patches.md`); until the owner applies a patch, the spec text says which rule is in force.

| Id | Date | Decision (short) |
|---|---|---|
| D1 | 17 Nov 2026 | All effort goes to Tatsuniya; aim for 100 percent |
| D2 | 17 Nov 2026 | All ten tales ship, built one at a time, in the native-review order; SI-36 resolved (count and order superseded by D22) |
| D3 | 17 Nov 2026 | No fixed plate count; scene per location or dread shift; pack size is a configured budget |
| D4 | 17 Nov 2026 | Animation as much as needed: layers, sprite sequences, shaders, short clips, one interactive moment |
| D5 | 17 Nov 2026 | Fright: dread budget replaces the one-shock cap; a new top intensity level; sound leads |
| D6 | 17 Nov 2026 | Audio and visuals over text for night tales; Listen mode; text always available |
| D7 | 17 Nov 2026 | Full Dark first run: drifting lamp, drag hint, idle sweep, touch drag; device and 360 px findings become requirements |
| D8 | 17 Nov 2026 | Inner pages are first-class design work with a visual review gate; port the mock, do not regenerate |
| D9 | 17 Nov 2026 | The marketing site is a first-class deliverable with its own spec `marketing-site` |
| D10 | 17 Nov 2026 | Narration: Spitch, two voices; the licence gate is removed |
| D11 | 17 Nov 2026 | Art: test `agy` with one plate first; record the real result; Orca for orchestration |
| D12 | 17 Nov 2026 | Hosting: Cloudflare Workers with static assets and D1 |
| D13 | 17 Nov 2026 | Category: Tatsuniya enters Costume Contest; Bonus plan |
| D14 | 17 Nov 2026 | Local first: no remote repo yet; the first build task is the local scaffold |
| D15 | 18 Nov 2026 | Top intensity level: "Nightmare (tsoro)", id `nightmare` (Hausa word pending the reviewer's glance, not blocking) |
| D16 | 18 Nov 2026 | First run at Night, then each tale's own level capped by max intensity; Reduced Motion forces Gentle (closes SI-24) |
| D17 | 18 Nov 2026 | Voices: provisional male `aliyu`, female `amina`; default map alternates by build order; re-encode to about 28 kbps |
| D18 | 18 Nov 2026 | Marketing: home at `/`, shelf at `/shelf`; shots in `docs/evidence/ui/`; trailer voice narrator-male; "Ga ta nan" in; clips only within 600 KB per tale |
| D19 | 18 Nov 2026 | Dread budget: the proposed defaults are the starting values, per tale and owner-tunable (one table below) |
| D20 | 18 Nov 2026 | `auta-dodo` citation stays `EN pp. 408-410 · HA p. 151`; the provenance checker compares the main telling only (`mainTellingEndsWith`); Hausa runs onto p. 152 |
| D21 | 18 Nov 2026 | The phone screen must not be too full (READ-R19) |
| D22 | 18 Nov 2026 | Launch set of seven tales (five scary, two gentle); `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion` become stretch |
| D23 | 18 Nov 2026 | Orca lanes are optional and used when `orca status` is ready; the dedicated branch `autopilot/run-1` stays the default |
| D26 | 20 Nov 2026 | Narration: Gemini 3.8 Flash TTS is the default synthetic narrator, the owner is the Hausa reviewer, Spitch stays as a supported fallback (assumption); the code and specs are not yet changed |
| D27 | 20 Nov 2026 | One working branch (`autopilot/run-1`, off `main`), a commit per finished batch (usually a spec section, about 4 tasks), merge to `main` at the end; no per-turn checkpoints; never push; the kiro-usage-log is merged into the devlog |
| D28 | 21 Nov 2026 | Plates: `agy` with `gemini-4-hydrogen-high` at `--effort high` (owner's choice after a four-way bench); the image quota, not the model, is the main limit |
| D30 | 21 Nov 2026 | Gemini narration voices: three Voice Design ids from the listening bench, confirmed by the owner on 22 Nov 2026 |
| D32 | 22 Nov 2026 | Owner approves `YarnGPT2` (`saheedniyi/YarnGPT2`, Apache-2.0) as local fallback if Gemini TTS fails (`Spitch` cloud fallback; `Murya`/`MMS`/`Soro` CC-BY-NC kept non-shipping) |
| D31 | 22 Nov 2026 | Owner approves `deploy 1.2` `package.json` scaffold + Nov 22 exact pins, `.kiro/agents/` updates (`c458e3a`/S1–S10), `TATSU-SI-4` contract ids (`#threshold-gate`, `#player-bar`), and remaining `S2–S9` defaults so autopilot runs continuously to `S10` |
| D29 | 21 Nov 2026 | Primary plate renderer: Direct Gemini Image API (`models/gemini-nano-banana-2.1` via `GEMINI_API_KEY` and `scripts/render-plate.mjs` + `magick` cutout matte extraction), keeping `agy` (`gemini-4-hydrogen-high`) as offline/no-key fallback |
| D33 | 22 Nov 2026 | Reader fonts (`READ-R2.1`, `TATSU-SI-65`): self-host the mock's five faces (`Gentium Plus` 400/400i/700, `Cormorant Garamond` 500/500i — ten `latin`/`latin-ext` `.woff2` files); do not add unused 600/700i faces |
| D34 | 22 Nov 2026 | Split `READ 6.5` (`TATSU-SI-67`): `reader-engine 6.5` covers the reader UI and mode chip; shelf and landing Nightmare badges belong to `library-offline-pwa` and `marketing-site` |

D15 to D19 were **decided by the assistant under the owner's delegation: "you can decide all of these open decisions"** (owner message, 18 Nov 2026). Each can be changed by the owner; a change is a new dated entry here, not an edit of these. D20 (the `auta-dodo` citation, TATSU-SI-51, and the provenance checker) is decided below on the same basis.

---

## D1. All effort goes to Tatsuniya (17 Nov 2026)

**Decision.** Tatsuniya is the only active project. The target is 100 percent of the spec, not a minimum slice.

**Count.** The brief asked for seven workflows; `demo-rehearsal` (cold read and demo run-through before filming, S9) is an eighth. Pass 1 recorded it as an owner addition; the final reviewer could not confirm that from the message history. If the owner did not ask for it, delete `.kiro/workflows/demo-rehearsal.workflow.json`, its test rows and its S9 step.

**Reasoning.** A second active entry would split a fixed number of days before 4 Dec 2026 while Tatsuniya still has all its build work in front of it. Parking other work is reversible.

**Changes.** `docs/HANDOVER.md` states the focus.

## D2. All ten tales ship, one at a time (17 Nov 2026)

**Decision.** All ten tales of the launch slate ship playable. They are built one at a time, so any prefix of the list is shippable. Order follows the native-review order: `auta-dodo`; then `gizo-greedy-birds` and `lion-leopard`; then `baby-witch-town`; then `water-of-ladi`, `dodo-magic-door`, `gizo-lion`, `goat-hyena`, `gizo-hyena-cubs`; then `cheated-death`. Every tale is finished and reviewed; there is no card fallback.

**Reasoning.** The plan's open decision (a) "playable, labelled Modern Hausa under review" or (b) "drop back to a card" existed because review time was uncertain. The owner is the named Hausa reviewer and has chosen to finish and review every tale. Building one tale at a time means a late finish costs the last tale, never a half-built set. A tale still shows its honest label (`Modern Boko draft`) until its review record exists; that is a label, not a fallback.

**Changes.** Closes TATSU-SI-36. Updates SI-2 and SI-44 (clean transcript scope), SI-6 and SI-40 (free tier stays the owner's), SI-21. The plan section 3C open decision is replaced.

## D3. Scenes: as many as the story needs; pack size is a configured budget (17 Nov 2026)

**Decision.** There is no fixed cap on plates. A tale gets one scene per location or dread shift (guideline 5 to 9 scenes, more for monster tales), not one per paragraph. This replaces the plan's "4 to 7" (and the steering's "3 to 5"). Pack size is a configuration value, not a hard-coded cap: key `pack.maxBytes`, default 8 MB per tale pack; key `pack.plateTargetBytes`, default 250 KB per plate (AVIF or WebP target). The compiler and the quality gate enforce the configured numbers.

**Reasoning.** The earlier cap (4 to 7 plates, 3 to 5 MB packs) was set before the owner chose scary over small. A fixed number of paintings per tale forces some tales to reuse a plate across a change of place, which weakens dread. A budget keeps the offline promise (a tale must download on a mobile connection) while letting the story decide the count. A number in config can be tuned after real sizes are measured; a number in code needs a release.

**Changes.** Updates SI-10 (pack size), SI-29 (plate size stays 1376x768), SI-32 (schema shapes), SI-30 (task numbering). Schema, compiler checks and tasks gain the config keys.

## D4. Animation: as much as needed (17 Nov 2026)

**Decision.** The plan's exclusion of video and 3D inside the reader is superseded by a reasoned allowance:
(a) multi-plane parallax layers;
(b) creature animation as sprite or frame sequences (WebP or AVIF atlas, 8 to 24 frames), revealed only inside the lamp aperture;
(c) Canvas, WebGL or shader fog, flicker, embers and soot dissolve;
(d) short looping video clips (WebM or AV1, a configured maximum number of bytes) for climax moments, lazy-loaded inside the tale pack, composited through the lamp mask, independent of narration speed and Loop line, with a poster frame for Reduced Motion and disabled in Gentle;
(e) one interactive moment per tale where it serves the tale (Seven Stones is the model).
Kept: Reduced Motion, the WCAG flash limit (fewer than 3 flashes per second), the Gentle path, no autoplay audio, and the 200 KB gzipped reader JS budget.

**Reasoning.** The earlier table excluded full 3D (plastic look, thermals, budget), and excluded video loops because per-beat loops would inflate packs from about 4 MB to over 40 MB, break playback speed and Loop line, and destroy lamp discovery (you cannot sweep a lamp over baked video). Each of those reasons is answered rather than ignored: clips are few, short, byte-budgeted and lazy; they are composited through the lamp mask so discovery survives; they are decoupled from narration speed. The 200 KB JS budget is kept, so shader and clip code must be small or lazy-loaded. Whether clips are worth their bytes is an open point (below).

**Changes.** Product plan section 2 "Medium Decision" table rewritten. Updates SI-9 (JS budget stays), SI-35 (performance claim), SI-42 (reduced-motion rules in three files).

## D5. Fright: dread budget, top level, sound first (17 Nov 2026)

**Decision.** "As scary as possible", configurable. The one-shock-per-tale cap is replaced by a per-tale **dread budget**:
- a set of scored scare events (each has a beat, a kind, a score from 1 to 5);
- a minimum recovery silence between peaks (a peak is an event at or above a threshold score);
- a maximum number of peaks per tale;
- all of the above configurable per tale and clamped by a global max-intensity setting.
The intensity ladder gains a level above Full Dark (named Nightmare (tsoro) by D15). Gentle, Night and Full Dark stay. Sound design leads: heartbeat, breath, footsteps just outside the lamp, spatialised audio, held silences, a "best with headphones" prompt, optional phone vibration on a peak (off in Gentle and Reduced Motion). The lamp flickers, shrinks and dies; words fade or drop as the threat nears.
Kept: no autoplay sound (first user gesture), the WCAG flash limit, Gentle, Reduced Motion, content notes shown before a tale, and the `baby-witch-town` staging (violence told through darkness and sound, never drawn).

**Reasoning.** The Kiroween rules contain no content restriction beyond a generic ban on inappropriate content, so every limit is the owner's choice. The old cap was one shock per tale; the owner chose to go as far as the rules allow and keep it configurable. The kept rules are kept for different reasons: the flash limit is seizure safety; Gentle, Reduced Motion and content notes are accessibility and consent; browsers block autoplay audio anyway. The `baby-witch-town` staging is scarier than showing it and is a cultural-respect choice; it is recorded as such. No copyrighted music may appear in the video, so sound is synthesised (WebAudio) plus the Spitch voice.

**Hook status.** The `fright-budget` and `silence-check` hooks enforce the OLD one-shock rule. Hooks are owner-only; the exact replacement is in `docs/hook-patches.md`. Until the owner applies it, the specs say which rule is in force, and the task order puts the hook change before the first fright task.

**Changes.** Updates SI-24, SI-31, SI-5, SI-37, SI-41, SI-42, SI-19.

## D6. Audio and visuals over text for night tales (17 Nov 2026)

**Decision.** On night tales the text recedes and appears word by word with the narration while art and sound dominate. Text is always available (it is a scholarly edition) and the story is fully intelligible with sound off. A **Listen mode** and named reading-density states are defined in the reader-engine spec and `docs/interfaces.md`.

**Reasoning.** The mock puts the Hausa line first and the art behind it; for a horror reader that inverts the experience. Keeping text one tap away protects the edition's purpose and accessibility; sound-off intelligibility protects deaf and hard-of-hearing readers and quiet places.

**Changes.** Updates SI-33 (Hear word needs a Hausa voice), SI-34 (text under 12 px), SI-23.

## D7. Full Dark first run, touch and device findings (17 Nov 2026)

**Decision.** In Full Dark the lamp drifts on its own for the first beat, a short "drag the lamp" hint shows, and a slow idle sweep keeps the art visible with no input. Finger drag on touch is required. Whether first run starts below Full Dark stays configurable (SI-24). The following findings become requirements and tasks: the mock is blank at 360x640 on Android 11 and Chrome 91 because `100dvh` has no `vh` fallback (`docs/evidence/device/README.md`); the header wraps to three lines at 360 and drops the "(tsinke)" label; the plate is almost black at 360 so hotspot labels are barely legible; a long paragraph beat runs under the header; the overflow menu covers the English line.

**Reasoning.** At full dark the first view is nearly black and, on a 360 px phone, the plate is almost invisible; hover is not available on touch. Checked in the mock code (not assumed): pointer events move the lamp (`motion-theater.js` pointermove and pointerdown on the stage), but there is no `touch-action: none`, no pointer capture and no idle drift, so touch-drag reliability is unproven; `motion-theater.css` uses `100dvh` (line 197) and `min(88dvh, 820px)` (line 1127) with no fallback.

**Recommendation recorded (SI-24), superseded by D16 (18 Nov 2026).** First run starts at Night; the tale's own level applies afterwards. The owner may change it.

## D8. Inner pages are first-class design work (17 Nov 2026)

**Decision.** Settings, the overflow menu, the source sheet, shelf and library, class packet and wordbook, sources and the waitlist forms are first-class design work. Add requirements, tasks and a **visual review gate**: a screenshot at 360, 390 and 1440 px of every inner page, reviewed against the art-direction steering by the qa agent and signed by the owner; plus a visual-parity task that screenshots the app against the mocks. Build rule: **port** the mock code into the app; do not regenerate it from the specs.

**Reasoning.** The owner's review found the inner pages plain; the specs did not require polish. Porting keeps the polish the mock already has and removes the risk that a regenerated screen drifts from it.

**Changes.** Updates SI-7, SI-8, SI-26, SI-34, SI-18.

## D9. Marketing site is a first-class deliverable (17 Nov 2026)

**Decision.** A new spec `marketing-site` (requirement ids `MKT-R*`, design with correctness properties, tasks red first) covers: a home page whose lamp-lit hero is itself an experience, the 30 to 45 second trailer, how it works, the ten tales, tiers, a tales preview, how the edition is made (sources, provenance, honest labels), pricing and waitlist (the existing JUDGE-R3 forms), FAQ, press kit, `/sources`, `/judges` (existing), 404 and offline pages. Brand and copy rules (plain, honest, no hype, no claim of AI-improved plots), SEO and Open Graph, performance and accessibility budgets, prerender, the reader's visual language. A design-exploration step may use the available design MCPs (Figma, Stitch; optional) and the global `design-taste-frontend` skill adapted into a repo skill if useful. The trailer is specified: shot list, voice-over script, no copyrighted music.

**Reasoning.** The first plan had only `/judges`, `/sources`, pricing forms and a trailer. A product that wants to be bought needs a front door that is as haunting as the reader. **Caveat:** global skills (`~/.kiro/skills`) and design MCPs are not visible in the repository; judges read only the repo. What matters is adapted into `.kiro/skills/` and only that is claimed.

**Changes.** Updates SI-27, SI-6, SI-40, SI-12, SI-11.

## D10. Narration: Spitch, two voices; licence gate removed (17 Nov 2026)

**Decision.** Narration is Spitch with two voices, one female and one male. Spitch `/v1/voices` lists 31 system voices (aliyu, amara, amina, boma, comfort, daniel, ebuka, favour, femi, funmi, haile, hana, hasan, henry, john, jude, justice, kani, kingsley, lina, lucy, ngozi, obinna, remi, sade, segun, tega, tena, tesfaye, ufoma, zainab) and gives no gender field. The pair is chosen by an owner listening test (candidates: aliyu, hasan, amina, hana, zainab). The reviewer is Jamal Ibrahim Umar (named in `/LICENSE`). Which voice tells which tale or character is a configurable mapping. A Hausa synthesis returned HTTP 200, Ogg Opus, 23 KB for about 1.5 s, so a re-encode to about 28 kbps is needed.

**The licence gate is removed.** The earlier "written permission" position (`docs/licences/spitch-permission*.md`, status NOT OBTAINED, review-only output) was removed on 17 Nov 2026 by owner decision: the owner pays Spitch for the generation and holds the output. The two licence files are deleted and every reference is removed. Historical rows in `docs/devlog.md` and `docs/kiro-usage-log.md` stay as history with one line saying so. `scripts/narrate.mjs` behaviour was not changed by that run; patch 8 (`docs/hook-patches.md`, reported done by the orchestrator on 18 Nov 2026) removes the read (TATSU-SI-54). The provisional pair and the mapping are D17.

**Reasoning.** The owner paid for the audio and owns what is generated; a written-permission hurdle on one's own paid output was treated as unwarranted friction. This is the owner's position and is recorded as such; this repository does not claim Spitch has confirmed it in writing.

**Changes.** Updates SI-14, SI-15, SI-33. Opens SI-54.

## D11. Art generation with `agy` (17 Nov 2026)

**Decision.** Use the `agy` CLI (`~/.local/bin/agy`; `agy models` lists `gemini-4-hydrogen-medium`; flags `--model`, `--effort`, `-p`) with model `gemini-4-hydrogen-medium` at `--effort medium`, if it can produce images. Test with ONE plate first and record the real result in `docs/evidence/art/`; claim it works only if an image file was produced. Fall back to other available image tools and say which. Use the Orca CLI for orchestration and parallel workers and its browser for visual checks. Plate briefs are recorded in `art/briefs/<tale-id>.md` (tool, prompt, date, commercial-use terms). Plates are labelled AI-assisted in the product; every plate gets the owner's Hausa-reader review.

**Reasoning.** A text model may not produce images; a capability claim without a file is the failure the honesty rules forbid. The test decides the pipeline.

**Test result (18 Nov 2026).** `agy` produced a real PNG (1376x768) from one prompt on the first attempt; see `docs/evidence/art/agy-test.md` and the open-points table. Commercial-use terms of the output remain to be confirmed by the owner for the tool used.

**Changes.** Updates SI-29; opens a new entry for the `agy` result once it exists.

## D12. Hosting: Cloudflare Workers with static assets and D1 (17 Nov 2026)

**Decision.** Confirmed: Cloudflare Workers with static assets and D1. The open point in `docs/hosting-options.md` is closed. The `deploy` spec's target-agnostic interface is kept, with Cloudflare as the one implementation.

**Reasoning.** Static assets are free and unlimited, D1 and the rate-limit binding are already designed, TanStack lists Cloudflare as an official partner, and the owner's domain DNS is on Cloudflare. AWS would be assembly work (SI-12 reading).

**Changes.** Closes the host half of SI-12; SI-20 and SI-45 (pins) stay open until scaffolding.

## D13. Category and Bonus plan (17 Nov 2026)

**Decision.** Tatsuniya enters the **Costume Contest** (rules: "a haunting user interface that's polished and unforgettable"). A project may win ONE Overall or ONE Category prize plus any number of Bonus prizes; one person may submit multiple distinct projects (Official Rules, "Multiple Submissions").

**Bonus plan.**
- Blog (2,000 credits, 100 winners): a post on a third-party platform during the Submission Period, built from `docs/devlog.md`.
- Social Blitz: a public post whose first words are `#KiroweenHackathon26`.
- Best Demo: a demo video under 3 minutes that shows the haunting interface in the first seconds.
- Tatsuniya is not entered for Best Startup.

**Reasoning.** Category fit is the strongest for a fright-led interface. The rule that one project wins one Overall or Category prize makes Bonus prizes the only extra prizes, and they are cheap by-products of work already planned (devlog, video).

**Changes.** The submission checklist skill (`.kiro/skills/submission-checklist/SKILL.md`) carries the Bonus plan. Re-read the live rules page before relying on the credit numbers; they are the owner's statement of the rules, not re-checked here.

## D14. Local first (17 Nov 2026)

**Decision.** No remote repository yet. The app is scaffolded locally later (the next run). This run changes specs and docs only. The first build task in the specs is the local scaffold (`package.json`, TanStack Start per `docs/framework-pins.md`), with the hook patch applied first.

**Reasoning.** A remote adds publishing steps (licence visibility, secrets scan, CI) before there is anything to publish; scaffolding locally lets the hooks run on real code first. Closes SI-13 once the scaffold exists; SI-20 stays open until pins are re-checked on that day.

## D15. Top intensity level: Nightmare (tsoro) (18 Nov 2026)

Decided by the assistant under the owner's delegation: "you can decide all of these open decisions".

**Decision.** The level above Full Dark is called **Nightmare** in English and **tsoro** in Hausa (fear, dread). It is shown as **"Nightmare (tsoro)"**, in the same style as "Gentle (sauƙi)", "Night (dare)" and "Full Dark (duhu)". The internal value is `nightmare` everywhere: `fright.level`, the reader setting, `html[data-fright]`, `config/fright.json` `levelThresholds`, the settings control `[data-set-fright="nightmare"]`, and the hook patch 6 text. The ladder is gentle < night < full-dark < nightmare, with score caps 0, 3, 4 and 5. The Hausa word is **pending the owner's glance** as the named Hausa reviewer (Jamal Ibrahim Umar). That check does not block the build: if he changes the word, only the label changes and the id `nightmare` stays.

**Reasoning.** The earlier proposal ("Pitch", Hausa "duhu ƙirin") built a Hausa phrase from an intensifier that no Hausa speaker had checked, and "pitch" collides with audio pitch (`preservesPitch`) in a product where sound leads. "Nightmare" says what the level is for and needs no explanation. `tsoro` is a common, single Hausa word, so it is less likely to be wrong than a coined phrase. A fixed id separate from the label means a wording change never breaks saved settings, tale JSON or the hook.

**Changes.** `.kiro/specs/fright-engine/requirements.md` (glossary, FRIGHT-R1, R2, R6, R9, R11, R12), `design.md` (ladder table, P1, P12, P14, P19), `tasks.md` (1.6, 3.5, new 2.9), `.kiro/specs/reader-engine/tasks.md` (new 6.5, the Nightmare control in settings), `.kiro/steering/fright-and-safety.md`, `domain-reader-engine.md` (`data-fright` values and the six-token note), `domain-sources-and-orthography.md`, `docs/interfaces.md` (sections 1.1, 1.5, 3, 8), `docs/ui/screens.md` (S1 badge, S3, S7), `.kiro/specs/marketing-site/design.md` (trailer shot 5), `docs/hook-patches.md` patch 6 (the level list, caps, scripts and fixture `18-nightmare-top-level.json`; settled question 2). Updates TATSU-SI-5.

## D16. First-run intensity (18 Nov 2026)

Decided by the assistant under the owner's delegation: "you can decide all of these open decisions".

**Decision.** The first-ever open on a device uses **Night** (or the tale's own level if that is lower). After that, each tale applies **its own declared level**, capped by the reader's global max intensity (and by the reader's last explicit choice, if there is one). **Reduced Motion forces Gentle**, on the first run and afterwards. The start level is the config key `firstRunLevel` (default `night`) in `config/fright.json`.

**Reasoning.** At Full Dark the first view is nearly black, and on a 360 px phone the plate is almost invisible (D7). A first run at Night shows the art and the lamp, and a one-tap "Go darker" invites the step down. Starting there costs nothing for the reader who wants fear: from the second tale the tale's own level applies, so the monster tales open at Full Dark or Nightmare. Forcing Gentle under Reduced Motion keeps one rule for accessibility, not two.

**Changes.** FRIGHT-R9.5, FRIGHT-P19, READ-R13.1 and R13.3, the reader-engine design (`startLevel`), reader task 6.4, fright task 1.6, `docs/interfaces.md` sections 1.5 and 3, `docs/ui/screens.md` S7, `fright-and-safety.md`. **Closes TATSU-SI-24.**

## D17. Narration voices, mapping and encoding (18 Nov 2026)

Decided by the assistant under the owner's delegation: "you can decide all of these open decisions".

**Decision.**
- **Pair (provisional).** narrator-male `aliyu`, narrator-female `amina`. These are Hausa-typical names. Spitch's `/v1/voices` has no gender field, so the genders are an **assumption to confirm by ear**. On 18 Nov 2026 samples of the same Hausa lines were generated for the five candidates at `docs/narration/voice-samples/{aliyu,hasan,amina,hana,zainab}.opus` for the owner's listening test. Measured with `ffprobe`, they are 5.3 to 9.7 s each at about 141 to 155 kbps. The owner swaps the pair by changing one config mapping: the two ids under `voices` in `config/voices.json` (voice id per role, narrator-male and narrator-female). The per-tale map refers to roles, not ids, so it does not change.
- **Default mapping: alternation by build order.** Odd-numbered build-order tales use the male voice (1 `auta-dodo`, 3 `lion-leopard`, 5 `water-of-ladi`, 7 `gizo-lion`, 9 `gizo-hyena-cubs`). Even-numbered tales use the female voice (2 `gizo-greedy-birds`, 4 `baby-witch-town`, 6 `dodo-magic-door`, 8 `goat-hyena`, 10 `cheated-death`). `auta-dodo` is narrated by the male voice.
- **Per-character voices: not supported by today's pipeline, so alternation is the default.** Inspected on 18 Nov 2026: `scripts/narrate.mjs` takes a single `--voice` per run (default `hasan`), puts that voice in every beat's request and cache key, and sends one `beats[].ha` text per beat. It cannot change voice inside a beat or per beat. The map keeps `characters` and `Beat.speaker` so per-character voices can work at beat granularity: a beat whose whole `ha` is one character's line is voiced by that character's voice. The first planned use is the Old Woman's lines in `auta-dodo` in the female voice. This waits for corpus task 7.5 (per-beat voice in `narrate.mjs`, red first). A voice change in the middle of a beat is not planned.
- **Encoding for shipping.** Every file is re-encoded to `ogg_opus`, mono, 24 kHz, at about **28 kbps** (`ffmpeg -ac 1 -ar 24000 -c:a libopus -b:a 28k`). The settings are `config/voices.json` `encode`. A shipped file above 32 kbps or above `audioBeatMaxBytes` fails. The API's raw output is far above this: about 90 kbps by the owner's figure, 141 to 155 kbps measured on the 18 Nov samples.

**Reasoning.** Alternation gives each voice five tales, so the listening test result has to hold for both voices across registers (monster and trickster tales). It needs no pipeline change to ship. Mapping by role rather than by id keeps the owner's swap to two strings. The re-encode is what makes ten tales fit the pack budget (D3). At 28 kbps, a 167 s tale is about 0.6 MB of narration.

**Changes.** CORP-R11.1, R11.2, R11.3, R11.4, R11.5 and R11.6; CORP-P20; corpus tasks 7.1, 7.2 and 7.3, plus new 7.5; `docs/interfaces.md` sections 1.5, 9.1 and 9.2; `.kiro/steering/narration-pipeline.md`. Updates TATSU-SI-15 (the per-tale audio badge still waits on the recorded listening test, CORP 4.5 and 7.3).

## D18. Marketing open points MKT-OP1 to MKT-OP5 (18 Nov 2026)

Decided by the assistant under the owner's delegation: "you can decide all of these open decisions".

**Decision.**
- **MKT-OP1: yes.** The marketing home is at `/` and the shelf at `/shelf`; the PWA `start_url` is `/shelf` and `/tales` redirects to `/shelf`.
- **MKT-OP2: one screenshot folder, `docs/evidence/ui/`.** It has the subfolders `marketing/`, `judges/`, `library/` and `inner/`. `docs/ui/shots/` is retired in the specs, skills, README and the `a11y-perf-auditor` agent's write paths.
- **MKT-OP3: trailer voice.** The narrator-male voice of D17 (provisional `aliyu`), until the owner's ear test says otherwise. It follows `config/voices.json`.
- **MKT-OP4: "Ga ta nan" is included in the trailer** (shot 3). It is a traditional storytelling opener already used in the product's opening ritual (Tsinke), not a marketing sentence of our own (MKT-R1.6). It is flagged `earCheck: "pending"` in `config/trailer.json` for the owner's ear check, which does not block.
- **MKT-OP5: picture.** The trailer uses plates and frame sequences only by default. A short WebM clip is allowed only while the bytes taken from one tale's clips stay within a per-tale trailer clip budget of **600 KB** (`clipBudgetPerTaleBytes: 600000`).

**Reasoning.** A visitor expects a front door at the bare domain, and an installed reader expects to land on its shelf. One evidence folder is one place for the qa agent, the gate and the judges to look. The trailer voice follows the narration so the film sounds like the product. "Ga ta nan" is the most recognisable Hausa line the product already speaks, and leaving it out would make the trailer less Hausa than the app. 600 KB is under one pack clip (`clipMaxBytes` 1 MB), so the trailer can never cost more than one tale's own climax clip.

**Changes.** `.kiro/specs/marketing-site/requirements.md` (MKT-R3.3, R3.4, R3.8), `design.md` (route table, trailer config, shot 3, decided points, P9), `tasks.md` (1.2, 5.1, 5.3, 8.3 result path); `docs/interfaces.md` section 6; `docs/ui/screens.md` S1; LIB-R1.1 and LIB-R5.1 (`start_url`); the screenshot paths in the class-packet, library, judges and marketing specs, the `tale-eval` skill (repo and power copy), `.kiro/README.md` and `.kiro/agents/a11y-perf-auditor.json`.

## D19. Dread-budget numbers (18 Nov 2026)

Decided by the assistant under the owner's delegation: "you can decide all of these open decisions".

**Decision.** The proposed defaults become the **starting values**. They stay per tale and owner-tunable: each tale declares its own `fright.budget`, which may be stricter but never looser than the site ceilings in `config/fright.json`. The owner tunes them after playing `auta-dodo` at each level (fright task 3.5), and a tuned value is a new dated entry here. This table is the one source; the fright-engine design, `fright-and-safety.md`, `docs/interfaces.md` section 1.5 and the patch 6 text in `docs/hook-patches.md` agree with it.

Monster tales: `auta-dodo`, `baby-witch-town`, `dodo-magic-door`, `cheated-death`. Other tales: the remaining six.

| Key | Monster tales | Other tales | Kind | Where |
|---|---|---|---|---|
| Event score | integer 1 to 5 | integer 1 to 5 | fixed scale | `fright.events[].score` |
| `peakThreshold` (a peak is a score at or above it) | 4 | 4 | floor: a tale may raise it, never lower it | `fright.budget`, ceiling in `config/fright.json` |
| `maxPeaks` | 3 | 1 | ceiling 3 | `fright.budget` |
| `maxTotalScore` (sum of scores) | 18 | 8 | ceiling 18 | `fright.budget` |
| `minRecoverySeconds` after a peak (no event of score 2 or more) | 8 s, and at least 2 beats | 8 s, and at least 2 beats | floor: a tale may lengthen it, never shorten it | `fright.budget`; the hook checks the 2 beats, build and play check the seconds |
| `maxVibrationPulses` (haptic events, each a peak) | 2 | 2 | ceiling 2; none in Gentle or Reduced Motion | `fright.budget` |
| Quiet start | no peak in the first 20 percent of beats | same | fixed | compiler, hook |
| Quiet close | no peak on the last beat (the `hikima` is quiet) | same | fixed | compiler, hook |
| Held silence | every peak's beat is in `silenceBefore` | same | fixed | `silence-check` hook |
| `maxIntensity` (global) | 1 (range 0 to 1; the reader may only lower it) | 1 | config | `config/fright.json` |
| `levelThresholds` (lowest `maxIntensity` that allows a level) | nightmare 0.9, fulldark 0.5, night 0.2; below 0.2 only Gentle | same | config | `config/fright.json` |
| Highest score played per level | gentle 0, night 3, full-dark 4, nightmare 5 | same | fixed | FRIGHT-R9.2, hook |
| Flash rate | fewer than 3 per second | same | fixed, not tunable upward (seizure safety) | WCAG 2.3.1 |

**Reasoning.** These sit well above the old cap of one shock, but they keep a shape (build, peak, recover) so the fear is paced rather than constant, which makes the peaks land. Taking the defaults as starting values gives the build real numbers to test against now. The honest caveat is that they are untested until someone plays them. Treating `peakThreshold` and `minRecoverySeconds` as floors (patch 6, settled question 1) is the only reading in which "a tale may not exceed the ceilings" means "a tale may not be looser".

**Changes.** `.kiro/steering/fright-and-safety.md` (table heading), `docs/interfaces.md` section 1.1 (`DreadBudget` comment) and 1.5, fright task 3.5, `docs/hook-patches.md` patch 6 (settled questions). Updates TATSU-SI-31 and SI-57.

## D20. `auta-dodo` citation and the provenance checker (18 Nov 2026)

Decided by the assistant under the owner's delegation: "you can decide all of these open decisions".

**Decision.** The citation "EN pp. 408-410 · HA p. 151" is correct for the main telling and stays. The earlier assistant statement that it should probably be 408-412 was **wrong** (it was made from the checker's FAIL without reading the scan). The checker was wrong, not the citation: it compared the last sentence of the whole candidate `## English` section, which includes Tremearne's variant, and the compiler strips variants into `editorialNotes` (R1.2). The corpus text was not edited.

**Evidence** (scan OCR, `.cache/provenance/cu31924026472278_djvu.xml`, read again for this decision):
- Leaf 455 (p. 408) carries the title "How AUTA KILLED DODO" and the first sentence. Leaf 456 is p. 409.
- Leaf 457 (p. 410): "...he chose a house and gave it to him. That is all." and then, on the same page, "A variant of this is the more common, perhaps." The variant (Barra and Auta, the King's two sons, the boots) runs through p. 411 and ends on leaf 459 (p. 412) with "...and then he produced Dodo's tail." That is the sentence the checker flagged: it belongs to the variant, not to the main telling.

**Checker change.** `scripts/provenance-citations.json` takes an optional `english.mainTellingEndsWith` probe per tale (`auta-dodo`: "That is all."). `mainTellingEnd()` in `scripts/lib/provenance.mjs` cuts the English at that probe before taking the closing words, and `scripts/check-provenance.mjs` locates those words against the cited pages. A probe that is not in the text throws (no silent fallback). Tales without a probe behave as before. Tests in `scripts/tests/provenance.test.mjs` (no failing run was recorded before the change, so they are not claimed as red-first) prove that `auta-dodo` passes with 408-410 and that a genuinely wrong citation (408-409) still FAILs, as does the unprobed variant ending. Result: `docs/evidence/provenance/auta-dodo.txt`, PASS 9, FAIL 0.

**Hausa side (finding, nothing changed).** Hausa Folk-Tales (1914): story 86 starts on p. 151 (leaf 166, first sentence score 1.00) and **ends on p. 152** (leaf 167, "Wannan ya kare" in the first lines), where the next story begins. So the Hausa text spans pp. 151-152, which matches `.kiro/steering/domain-sources-and-orthography.md` ("starts on p. 151 and continues onto p. 152"). The citation "HA p. 151" is the start page, not the full range. It is not wrong, but when `sourcePage` is filled for the Hausa beats (task 4.10), the closing beats cite p. 152. The checker does not yet check the Hausa last sentence; that is not required by the task and was not added. The steering note that p. 152 is "not yet scanned in this repo" is out of date: the cached OCR now has it.

**Changes.** `scripts/lib/provenance.mjs`, `scripts/check-provenance.mjs`, `scripts/provenance-citations.json`, `scripts/tests/provenance.test.mjs`, `docs/evidence/provenance/auta-dodo.{txt,json}`, SI-51, `docs/HANDOVER.md`, `docs/START-HERE.md`.

---

## Points still open

D15 to D19 closed the five points that were listed here on 17 Nov (the top level's name, the first-run level, the voice pair and mapping, the dread-budget numbers, and the marketing points). What remains is not a design choice for the assistant:

| Point | State | Who |
|---|---|---|
| **`agy` output terms** | `agy` produced a real 1376x768 PNG on 18 Nov 2026 (`docs/evidence/art/agy-test.md`). The pipeline is in use under D11 with two rules: briefs draw an empty plate plus a separate creature layer, and the second and third plates test style consistency. The commercial-use terms of the output are not confirmed anywhere in the repo. | Owner (terms, review) |
| **Pack clip budget** | Starting values are in `config/pack.json`: at most 2 clips per monster tale, 1 MB each, 2 MB per tale, none on trickster tales. They are re-measured against `auta-dodo`'s real pack before the second monster tale. | Owner, after the first measurement |
| **Hausa words to glance at** | `tsoro` (D15) and the trailer's "Ga ta nan" (D18). Neither blocks. | Owner, as Hausa reviewer |
| **The voice pair by ear** | `aliyu` and `amina` are provisional (D17). Changing them is two ids in `config/voices.json`. | Owner, listening test |

## Not verified

- No requirement text was written by this file; the specs carry them.
- The Bonus prize credit figures in D13 come from the owner's statement; the live rules page was not re-read in this step.
- The Hausa word `tsoro` as a level label, and the genders of `aliyu` and `amina`, are assumptions until the owner's glance and ear test.
- The dread-budget numbers have not been played.

---

## D21. The phone screen must not be too full (owner review, 18 Nov 2026)

**Decision.** After looking at the mock, the owner said "mobile is way too full". Added `READ-R19` (reader-engine): at 480 px wide or less the plate keeps a configured share of the viewport (default 50 percent in `listening` and `immersive`, 40 percent in `reading`), English collapses behind one tap, the header and provenance line take one line each, the player bar is one row, and every secondary control moves into one "More" sheet. Chrome share is configured (default at most 50 percent of the viewport). Nothing is removed, only collapsed. Tasks `READ 7.5` and `7.6`; property `READ-P33`.

**Reasoning.** QA-5 and the owner's own view agree: on a 360 px phone the text, English line, header and controls cover the art, and the art is what the product sells. The earlier text cap (READ-R17.1, 45 percent) was one part of the problem; the rest was stacking.

**Also from the same review (confirmed by the owner).** The voice pair is `aliyu` and `amina` (D17, now confirmed). The art direction (agy plate) is liked. The known defects in the Android, 360 px and header findings are confirmed by eye. The mock's missing sound is explained, not a code defect: `audio` is `null` on all six beats and the ambient bed is off by default.

---

## D22. Launch set of seven tales (owner decision, 18 Nov 2026)

**Decision.** The launch set is seven tales, not ten. Launch tales in build order: 1 `auta-dodo` (lead; human-grade narration pair voices; Seven Stones), 2 `gizo-greedy-birds`, 3 `lion-leopard`, 4 `dodo-magic-door`, 5 `water-of-ladi`, 6 `cheated-death`, 7 `baby-witch-town`. The five scary, late-night tales are `auta-dodo`, `dodo-magic-door`, `water-of-ladi`, `cheated-death` and `baby-witch-town`; `gizo-greedy-birds` and `lion-leopard` are two small, non-scary tales that show the gentle side. `goat-hyena`, `gizo-hyena-cubs` and `gizo-lion` (locked under D2) become **stretch**: kept in the corpus and the catalogue data, built only if time remains, never advertised as launch tales. Stretch order: `goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`. Tales are still built one at a time, so any prefix of the build order is shippable.

**Free tier and paid tier.** Free: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard` (as before). Paid Night Edition: the seven-tale bundle. Stretch tales arrive as updates if built. The Edition shelf shows seven playable tales and the three stretch tales as "Coming" (the plan's honest labels are "Complete" and "Coming · Text Preview").

**Native-review order.** The owner is the named Hausa reviewer; his review order follows the build order above.

**Numbers.** Seven tales are 4,455 Hausa words (74 percent of the ten-tale 6,009; `hausa_words` in `corpus/candidates.json`). Plan minutes 10+6+7+14+17+3+2 = 59. Narration cost: `docs/narration/cost-estimate.md`.

**Reasoning.** The owner wanted the scary core as strong as possible (three monster tales, one why-story with the darkest staging) while keeping a gentle pair. Seven is more than the five the assistant proposed; the owner accepted the extra review, art and narration load. The heaviest tales (`cheated-death`, 1,255 words; `baby-witch-town`, 1,380 words) are built last, so a time squeeze costs the least valuable ones.

**Honest risks.** Seven tales means roughly 40 to 60 scenes of art plus creature cutouts and seven proofreading sessions by the owner. `baby-witch-town` has the strictest staging rule: violence is told through darkness and sound, never drawn (FRIGHT-R6.1). Because the two heaviest tales are last, the product may ship at five or six; marketing copy must say what is complete and never promise seven before they exist.

**Changed in this step (data, scripts, decisions).** `corpus/candidates.json` (`launch`: `stretch` for the three, `locked` kept for the seven; no OCR or tale content touched), `scripts/lib/catalogue.mjs` (new), `scripts/narrate.mjs` (dry run labels launch and stretch tales; speech estimate 16.7 characters per second, measured), `scripts/tests/catalogue.test.mjs` (new), `docs/narration/cost-estimate.md` (new), `docs/decisions.md`, `docs/spec-issues.md`, `docs/hook-patches.md` (a note, no patch). Specs, steering, plans, START-HERE, the power and marketing copy are propagated by the other steps of the same workflow.

**SI entries updated.** SI-36 (all ten becomes all seven launch tales; stretch tales are labelled "Coming"), SI-44 (clean-transcript scope), and the corpus-gate remark "before the ten tales compile". D2's count and order are superseded; its rule (one at a time, any prefix shippable, no card fallback for a launch tale) stands.

**Scripts that read the catalogue.** Only `scripts/narrate.mjs` (through `scripts/lib/catalogue.mjs`). `check-tale-sync`, `make-contract`, `check-provenance` and `traceability` do not read `corpus/candidates.json`, so they needed no code change. `scripts/tests/catalogue.test.mjs` pins the seven and the three, the free tier, the word and minute totals, the narrate labels, the measured speech rate and `traceability --check`.

**Open points (owner to decide).**
1. *Should `stretch` be a first-class status in the contract JSON?* Recommendation: not in `contract/stage-contract.json`. It lists reader DOM ids and CSS tokens, the amended contract does not model tales, and a new key there is a contract change needing approval. Make it first-class in the library data instead: `status: "launch" | "stretch"` and `order` in the library `index.json`, built from `corpus/candidates.json`, so the shelf renders "Complete" and "Coming" from one list. Not implemented; `make-contract` is unchanged.
2. *Does a hook rule count tales?* Recommendation: no, so no patch is proposed. A search of the hooks and `docs/hook-patches.md` found no rule that depends on "ten tales" or a tale list. The catalogue equality lives in `node --test`, which needs no owner-only file.

## D23. Orca lanes are optional; the branch stays the default (18 Nov 2026)

**Decision.** The in-repo skill `orca-lanes` (bound to the conductor, plate-renderer, tatsuniya-qa and visual-reviewer) uses Orca only when `orca status --json` reports the runtime `ready` and the session is in an Orca terminal. Otherwise every lane takes its existing sequential path (Playwright through `scripts/qa-matrix.mjs`, plain shell for `agy`). The autopilot's default is still the branch `autopilot/run-1` in this folder (`docs/AUTOPILOT.md` section 3). Orca worktrees are used only if the owner wants to keep working in the main folder, or for two tales built at once.

**Reasoning.** (1) Orca was checked on 18 Nov 2026 from this session: status ready (app 1.4.261), tab, viewport, screenshot, console and network all worked (`docs/evidence/orca/README.md`). (2) A worktree starts from commits only, so it has none of the uncommitted work and no git-ignored `.env`, and the hooks' manifest and start commands assume this path; so it cannot be the default. (3) Parallel plate rendering needs no worktree: one terminal per scene brief writing to `build/art-scratch/`. (4) The skill is in the repository so the Kiro judges can read it; the global `orca-cli` skill is not visible to them. (5) The agents may read and browse through Orca but never run `orca open`, `orca worktree rm`, close terminals, send terminal input, or delete anything. They also cannot start terminals or worktrees (`orca terminal create`, `terminal split`, `worktree create`, `agent launch`, `orchestration dispatch` are denied, because `--command` would run anything past the git denies); parallel plate terminals and per-tale worktrees are owner-run, and the agents' default is the sequential path.

**Honest limits.** One finding from the test: `orca viewport` is reset by a page reload, so the skill sets it after load and checks `innerWidth`. Only 360x800 was captured in the test; 390x844 and 1440x900 were not run. Whether Orca is usable inside the owner's autopilot session is not known until it runs there; the skill's gate handles both cases.

## D24. Eight workflows, one conductor, commit policy (18 Nov 2026)

**Decision (the assistant's call under the owner's delegation; the brief asked for seven, `demo-rehearsal` is the assistant's addition).** The workflow set becomes **eight**, all flat files in `.kiro/workflows/`: the five that existed (`deliver-spec-tasks`, `compile-and-audit-a-tale`, `narrate-a-tale`, `deploy-and-verify`, `submission-readiness`) plus three new ones: `render-plates` (brief, render with `agy`, convert to the `config/pack.json` budget, opus review with at most 2 retries, a gallery with 'owner decision' for what stays rejected), `visual-gate` (screenshots at 360x800, 390x844 and 1440x900 per fright level, opus review against the mock, art-direction, design-quality, READ-R19 and the marketing-design-taste rules, engineer fixes, 3 rounds then pause) and `demo-rehearsal` (a read-only cold read on a phone plus every moment of `docs/demo-script.md` run against the running app, an opus verdict that never fixes anything; inspired by the cold-reader agent in Dead-Air's ship-check and the independent release review in cowboys-vs-wizards, not copied). `compile-and-audit-a-tale` also runs the `sound-designer` in its parallel `enrich` step, so each tale gets a sound cue sheet. `narrate-a-tale` is rewritten (below). The stage-to-workflow map is `STAGE_WORKFLOWS` in `scripts/ledger.mjs`, `docs/AUTOPILOT.md` and the `autopilot-run` skill.

**What is deliberately not a workflow.** The review pack and morning report are two deterministic scripts (`scripts/review-board.mjs`, `scripts/morning-report.mjs`) that an agent only repairs; run-the-whole-stage would need nested workflows, which are not supported, and stage control belongs to the conductor and the ledger. Workflows are rare among entrants (about 1 percent, `docs/research/kiroween-landscape.md`), so each of ours must do real work or be dropped, and one that has not run once by the end is reported as `not run`.

**Narration.** The "never makes a live Spitch call" rule came from the licence worry that D10 removed. New flow: dry-run estimate, then a live run only when `SPITCH_API_KEY` is in the environment, a cost cap is given (default 2.50 dollars per tale per run, enforced by `scripts/narrate.mjs --max-usd`, tested red first) and `node scripts/narrate.mjs --probe` (one GET `/v1/voices`, status printed, key never) passes; the probe only proves the key is accepted, it cannot see credits, so a 402 can still arrive on the first synthesis, and the cap applies to the character-based estimate, not to actual billing; a 402 on synthesis stops the run with exit 3 and BLOCKED plus the owner's top-up command, and the fake provider output stays as the proof. The key is read from the environment only.

**Schema findings.** The workflow files use `type` step, repeat or parallel; `modelId` on a step (this is the model field; reviewers `claude-opus-5.5`, others `auto`); `repeat` with `maxIterations`, `onMaxIterations` and `stopWhen`; `parallel` with `joinPolicy` and a fixed `branches` list. There is no for-each: parallelism is a fixed list of branches, so per-scene parallelism is not available in the engine, only through terminals the owner starts (a shell and Orca concern). `kiro-cli` has no workflow validate command (only `kiro-cli agent validate`), so the shape is checked against the five original files by `scripts/tests/workflows.test.mjs`. The power format carries `plugin.json`, `mcp.json` and `skills/`, not workflows, so the workflows are not in `powers/tatsuniya`.

**Commit policy.** Decided in this pass from the brief ("only the conductor and engineer may commit, locally, on branch autopilot/run-1") and the owner's remark that agents that cannot commit is madness: `tatsuniya-engineer` may `git add <files>` and `git commit -m` locally, only when the conductor's task asks (the conductor prompt now has an explicit commit step after each audited batch), on `autopilot/run-1`, never on `main`. Its deny list now blocks `--amend`, `--no-verify`, `git add -A`, `git add .` (exactly, not `git add .kiro/...`), `--all`, `-f`, push, reset and clean; the conductor still never commits itself and says so to the engineer in the task. A permission rule cannot check the branch name: the branch rule is in the prompt, the workflow prompts and the conductor's task, and `git log` on the branch is the proof. If the owner disagrees, remove `git add *` and `git commit -m *` from the engineer's shell allow list and the commit text from its prompt.

**Reasoning.** The pipeline needs 40 to 60 plates and the visual verdict repeated for every screen, which a single `deliver-spec-tasks` run cannot do; the demo is half of a Devpost score and nothing else rehearses it. Honest risk: none of the eight has run; the first run will find failures.

## D25 Credit caps (19 Nov)

Every review loop is capped at 2 rounds; the `render-plates` retry at 1. `aggregate` runs `wf-review-aggregator` and `precheck` runs `wf-planner`, both on `auto`. Reviewer agents stay on opus. Built-in `wf-*` agents are exempt from the `.kiro/agents` lookups in the workflow tests.

## D26 Narration provider and Hausa reviewer (20 Nov 2026)

**Decision (owner, chat message of 20 Nov 2026: "we are obviously using gemini for narration, Jamal (me) reviewer").**
- Narrator: Gemini 3.8 Flash TTS is the default synthetic narrator, through the `SpeechAdapter` of `docs/interfaces.md` section 9 and `config/voices.json`.
- Hausa reviewer: Jamal Ibrahim Umar, the owner.
- Spitch stays as a supported fallback provider. **Recommendation, the assistant's assumption:** the owner did not answer that question, and the working Spitch pipeline is kept so nothing is lost. The owner may remove it.

**Reasoning.** The `synthetic-narration` skill, the `narrate-a-tale` workflow, the `audio-label` hook (kind `synthetic`, `spitch` kept as a legacy alias) and `docs/interfaces.md` section 9 already describe a provider-neutral adapter with Gemini as the default. This records the choice they assume.

**Honest limits.**
- Hausa is listed as supported, but its quality is untested. Google's model page (`aistudio.google.com/docs/models/gemini-3.8-flash-tts`, read 20 Nov 2026) lists Hausa among 130+ supported languages and detects the input language automatically; `docs/narration/tts-alternatives.md` said "not shown" because the earlier read of that page returned no text. "Supported" is not "sounds right" (tone, vowel length, hooked letters `ɓ ɗ ƙ ƴ`). The repo holds no Gemini audio, no Gemini listening result and no code that calls Gemini. `.kiro/steering/narration-pipeline.md` cites a "19 Nov 2026 listening-bench decision" and two voice ids, but no file in the repo backs it. A blind listening test comes before any audio ships, as it did for Spitch.
- Audio of a `ha` text that the reviewer has not yet read stays labelled synthetic and unreviewed. The word "reviewed" is allowed only after Jamal's review is recorded (`review.needsNativeReview`).
- A `GEMINI_API_KEY` is needed for a live run. No key is held in the repo; `.env` currently names only `SPITCH_API_KEY`.

**Changes not yet made (the code and specs still say Spitch).**
1. `scripts/narrate.mjs`: add a `gemini` provider next to `spitch` and `fake` behind the adapter, read `GEMINI_API_KEY`, write `<nn>.synthetic.opus`, and keep the hash cache and the cost cap. Today it supports only `--provider spitch|fake`, needs `SPITCH_API_KEY` and writes `<nn>.spitch.opus`.
2. Create `config/voices.json` (it does not exist yet).
3. Specs: `corpus-and-tale-pipeline` (requirements, design and tasks mention Spitch 14 times and Gemini once).
4. Skills and agents that name Spitch: `narrate-tale`, `narration-handoff`, `spitch-narration`, the `narration-pipeline` agent, and their copies under `powers/tatsuniya/`.
5. Tests: `scripts/tests/narrate.test.mjs`.
6. A Hausa listening test for Gemini 3.8 Flash TTS, then the ear check of D17 (the voice pair) repeated for the new provider.

**Closes.** The readiness gate's manual item "Hausa narrator and native reviewer named" now reads this section.

## D27 One working branch, and the cleanup of 20 Nov 2026 (20 Nov 2026)

**Decision (owner, chat message of 20 Nov 2026: "we should work on one branch off main").**
- All work happens on one branch, `autopilot/run-1`, which was branched from `main` and is not renamed (agent prompts, tests and the checkpoint script name it). `main` stays the stable line.
- One commit per finished batch, not per task: when a batch's tasks are ticked by the `task-auditor` and the gates pass (usually a spec section; the 281 tasks fall in 65 sections, a task is about 144 characters of text, so per task would be about 281 noisy commits). Made by `tatsuniya-engineer` locally when a task asks (D24), by the assistant when the owner asks, or by the owner with `bash scripts/checkpoint.sh`. No per-turn checkpoint commits. Nothing is ever pushed; there is no remote (D14).
- When the build is done, the branch is merged into `main` (fast-forward). Whether the history is squashed first, and when a public remote is added for the contest submission, are still open.

**Cleanup the owner approved the same day** (map in the devlog): the patch 9 bundle and its scripts, `scripts/kiro-hook-smoke.sh`, `scripts/agent-smoke.mjs`, the "this file is gone" tests, the code blocks of the applied patches in `docs/hook-patches.md` (75 KB to 40 KB), and a shorter `.kiro/README.md`; and `docs/kiro-usage-log.md` merged into the "Kiro usage log" section of `docs/devlog.md`. Parked, not deleted: the conductor, `scripts/ledger.mjs`, `scripts/morning-report.mjs`, `docs/AUTOPILOT.md` and `docs/AUTOPILOT-PROMPT.md`, and seven of the eight workflows (all but `deliver-spec-tasks` are used later: per tale, per screen, or at the final gates). Kept because a spec task needs them: all five Spitch voice samples (CORP 7.3).

## D28 Plate model: gemini-4-hydrogen-high at high effort (21 Nov 2026)

**Decision (owner, chat message of 21 Nov 2026: "hydrogen high should do").** The `plate-renderer`, the `render-plates` workflow, the art-direction steering and the Orca lane skill use `agy --model gemini-4-hydrogen-high --effort high --print-timeout 300s --mode accept-edits`. D11 (the `agy` pipeline) stands; only the model and effort change from `gemini-4-hydrogen-medium` at `--effort medium`.

**Evidence.** A bench of four configurations (hydrogen medium, hydrogen high, neon medium, neon high) on one scene with identical production prompts: `docs/evidence/art/agy-model-bench.md` and the five images in `docs/evidence/art/model-bench/` (local, not committed). Hydrogen high gave the darkest and most dread plate (mean brightness 0.062, lower third 0.039) in 85 s. The other three were: the old model (graphic style, a moon artifact), neon medium (closest to woodcut warmth, lightest lower third, 128 s) and neon high (close to photoreal, lamp barely visible).

**Honest limits.**
- One sample per configuration; every image is made by the same tool (`gemini-3.1-flash-image`), so style differences are partly sampling noise. No plate has had a Hausa reader's review, and the commercial-use terms of `agy` output are still not confirmed.
- The creature cutout was NOT tested on hydrogen high: its call hit the image quota (`429`, reset `2026-11-21T14:32:23Z`). Only the old model produced a cutout (a real alpha channel, made by post-processing the image). Re-run the hydrogen-high cutout after the reset before relying on it.
- Quota: the image tool stopped after about 8 images in 5 minutes. Across the seven launch tales the product needs roughly 40 to 60 scenes of art plus creature cutouts (D-record on the seven-tale scope), so about 55 to 80 images before retries. Renders must be one image at a time, spread over time, and a `429` must end the run as BLOCKED with the reset time. (An earlier line here said a single tale needs 40 to 60 plates; that was wrong, corrected 21 Nov 2026.)

## D29 Primary plate renderer: Direct Gemini Image API (gemini-nano-banana-2.1) with agy fallback (21 Nov 2026)

**Decision (owner approval, 21 Nov 2026).** Because `agy` stops at roughly 8 images per 5-hour quota window (`D28`) while `GEMINI_API_KEY` in `.env` is verified live (`HTTP 200` on `models/gemini-nano-banana-2.1` and `models/gemini-3.8-flash-tts`), `scripts/render-plate.mjs` calling **`models/gemini-nano-banana-2.1`** via `x-goog-api-key: $GEMINI_API_KEY` becomes the primary plate and cutout renderer, while `agy --model gemini-4-hydrogen-high --effort high --print-timeout 300s --mode accept-edits` stays as the offline/no-key fallback.

**Safeguards built into `scripts/render-plate.mjs`.**
1. One image at a time, sequential, SHA-256 cached (`build/art-scratch/<tale>/render-cache.json`) so retries never re-pay.
2. `--dry-run`, `--probe`, and `--max-usd` cap (pre-call estimate `$0.05`/image at `1376x768` (live cost was $0.042 to $0.051; the list price of $0.0336 covers image output only), default cap `$2.00`/tale/run; ~55–80 images across the 7 launch tales is about $2.60–$3.70 before retries, roughly $4–$6 with retries).
3. Stops immediately with exit `3` (`BLOCKED`) on `402`/`429` with key redaction; never fakes output.
4. Creature cutouts request a flat chroma backdrop and extract true RGBA transparency locally with ImageMagick (`magick`); share cutouts across tales where appropriate (e.g. `dodo` across `auta-dodo` and `dodo-magic-door`).

### D29 addendum (21 Nov 2026, after review)

- **Approval source.** The Antigravity session reports the owner's message of 21 Nov 2026 at 22:53 (WAT) answering "yes" to using `gemini-nano-banana-2.1` through `GEMINI_API_KEY` in place of `agy`. The key came from the owner (labelled disposable) and was written to `.env` with the owner's "yes please" at 13:11. The key was never found in any tracked file.
- **Terms read (21 Nov 2026, [Gemini API Additional Terms](https://aistudio.google.com/docs/terms)).** Google says it will not claim ownership of generated content; it may generate the same or similar content for others (art made this way is not exclusive); the user is responsible for the use of the content; only Paid Services may be used when serving API clients in the EEA, Switzerland or the UK (Tatsuniya has no runtime API, so probably not applicable). The page says nothing about SynthID or labelling; those claims are unverified, and the "AI-assisted art" label stays. The owner's explicit commercial-use sign-off is still to be recorded in `docs/`.
- **Renderer hardening (test first, `scripts/tests/render-plate.test.mjs`, 15 of 15).** The output is normalised to the target size (`--size`, default 1376x768) with a logged note; the cutout matte keys out every pixel near `#00FF00` (holes included) and despills the fringe, and always writes a real RGBA PNG; the cost is booked from the API's real token usage when present; the cache key includes the size; a 200 answer with no image names its `finishReason` and costs nothing.
- **Proven live (22 Nov 2026, run by the owner's session through `scripts/render-plate.mjs`, verified by me from the files on disk).** `--probe`: `HTTP 200`. Plate `lair-plate.png`: 1376x768 RGB PNG, 1,400,025 bytes, sha256 `17e0fc84ff6fd7c7ff96cdf0a2ce881d503f3eebf7789034899287a1627a8413`, real cost $0.0508. Cutout `lair-creature.png`: 1376x768 RGBA PNG, 834,023 bytes, sha256 `cdc0b544c25563c4f27bc8a828d33b81e82aeb694e73eae064d810809ae88fbb`, 87.1 % transparent, real cost $0.0419, 0 % opaque pixels with green dominating. Cache total $0.0927 (`build/art-scratch/auta-dodo/render-cache.json`). Files are in `build/art-scratch/auta-dodo/lair/` (gitignored); copies in `docs/evidence/art/live-proof/` (local).
- **What I saw.** The plate is the best of the bench so far: a mud-walled ruin with a lit doorway and thorn trees, a dark quiet foreground, no creature. The cutout is a true silhouette with two ember eyes, clean on light and nearly invisible on dark. **Open for the Hausa reader:** the creature has branching stag-like antlers, not the horned Dodo of the brief; whether that shape belongs to the Dodo is the owner's call (`cultural-respect-and-content-safety`).
- **Owner sign-off, relayed in chat on 22 Nov 2026.** Commercial use of the generated art is approved under the Gemini API terms above (non-exclusive outputs, Google claims no ownership), keeping the "AI-assisted art" label. The 10:14 edits of 21 Nov (`task-auditor` on `auto`, the reviewer-list tests, the root `README.md`) are kept as committed in `c458e3a`; the author is still unidentified.

## D30 Gemini narration voices (21 Nov 2026, confirmed 22 Nov 2026)

Reported by the Antigravity session from its listening bench (`hausa-bench`, kept outside this repository, in its scratch folder). **Confirmed by the owner in chat on 22 Nov 2026** (the owner's relayed confirmation names all three):
- Primary narrator, male storyteller (Kano): `voice_qeanv3czt2hb`
- Option 2, female elder: `voice_zv4j2l3z45uf`
- Dodo dialogue (multi-speaker test `b4-gemini38-dodo-dialogue.wav`): `voice_bm03xb340plq`

These are Gemini Voice Design voices created in the owner's project. They supersede the D17 Spitch pair `aliyu` and `amina`. `config/voices.json` (still not built, TATSU-SI-61) will hold them. Hausa quality is untested (D26): a blind listening test comes before any audio ships.

**Dodo prompt revised (22 Nov 2026).** After the live cutout came back with branching stag-like antlers, the owner asked for heavy curved bull or ram horns on a towering ogre shape, without deer antlers. The prompt, the negative prompt (it names deer antlers, branching and tines) and the run command are in `art/briefs/auta-dodo.md`, section "Creature `dodo`"; the old antlered render stays on disk for comparison. The re-render needs the key in the owner's shell and has not been run.


## D31. Scaffold, agent permissions, and S2–S9 pre-approvals (22 Nov 2026, owner confirmed)

**Decision (owner run in shell on 22 Nov 2026).**
- **Local scaffold (`deploy 1.2`):** Owner approves creating local `package.json`, `vite.config.ts`, `tsconfig.json`, `.env.example`, tests, and the blank root route on branch `autopilot/run-1` (no remote repo, no push) with the 2026-11-22 exact npm pins (`@tanstack/react-start` `1.169.7`, `@tanstack/react-router` `1.170.46`, `@cloudflare/vite-plugin` `1.70.1`, `wrangler` `4.166.0`, `vite` `8.3.8`, `@vitejs/plugin-react` `6.3.0`, `react`/`react-dom` `19.3.1`, `zod` `4.6.7`, `typescript` `7.0.2`, `vitest` `5.1.1`, `@playwright/test` `1.65.1`, `@types/node` `26.6.6`, `@types/react`/`@types/react-dom` `19.3.0`).
- **Agent rules (`.kiro/agents/`):** Owner confirms keeping the 22 Nov permission updates across `tatsuniya-conductor.json` (Kiro V3 parent-rule delegation fix, delegated local add-by-name / `commit -m` on `autopilot/run-1`, `**/.env.example` exclude, 3-lane Opus alignment with `c458e3a`, continuous run rule), `tatsuniya-engineer.json` (`**/.env.example` exclude, `contract/stage-contract.json` open for owner-approved id additions only, no shell heredoc writes), `narration-pipeline.json` (`.synthetic.opus` + `node scripts/narrate.mjs *`), `task-auditor.json`, and `tatsuniya-reviewer.json`, matching `scripts/tests/agents.test.mjs`.
- **Pre-approved S2–S9 build decisions:**
  1. `TATSU-SI-4` (`reader-engine 2.2`): Owner approves adding `#threshold-gate` and `#player-bar` to `contract/stage-contract.json` and updating its `amendments` while keeping all existing ids and tokens unchanged.
  2. `TATSU-SI-6`: Free tier stays `auta-dodo`, `gizo-greedy-birds`, `lion-leopard` (all tales unlocked during judging).
  3. `TATSU-SI-52`: Verified scan page citations live in `scripts/provenance-citations.json` (extending D20).
  4. `config/marketing.json`: Optional contact line stays omitted unless set later; local placeholder origin stays offline until owner live-deploy go-ahead (`DEPLOY 5.3`).
  5. `D5`/`D19`/`D22`/`D26`/`D30`: Run cleanly with `D19` starting dread defaults, `D22` seven launch tales, and `D30` Gemini voices in `config/voices.json` (`TATSU-SI-61`). Only genuinely human tasks (Hausa proofreading sign-off `CORP 9.x`, visual-gate signatures, playtest tuning `FRIGHT 3.5`, live paid audio if keys/credits are absent, live `wrangler` deploy) defer cleanly to `S10` without halting `S2–S9`.

## D32. Local commercial TTS fallback: YarnGPT2 (22 Nov 2026, owner confirmed)

**Decision (owner confirmed in shell on 22 Nov 2026).**
- **Fallback chain (`TATSU-SI-61`):** Primary synthetic narration stays Gemini 3.8 Flash TTS with the `D30` voices. If Gemini fails or hits quota/key limits, `scripts/narrate.mjs` and `config/voices.json` may fall back to local **`YarnGPT2`** (`saheedniyi/YarnGPT2`, **Apache-2.0**, speakers `hausa_male2` / `hausa_female2` with `num_beams=5`, e.g. via the `hausa-bench` Python runner when present locally), alongside **Spitch** as cloud fallback and `--provider fake` for offline pipeline proofs.
- **Licence guard:** Local `CC-BY-NC*` models tested in the bench (`Murya`, `Meta MMS-TTS`, `Soro-TTS`) remain draft/pipeline-only and must never be shipped in `public/audio/` without a separate commercial licence.

## D33. Reader self-hosted fonts follow the mock's five faces (22 Nov 2026, owner approved)

**Decision (`READ-R2.1`, `READ 2.3`, `TATSU-SI-65`, 22 Nov 2026).**
- `READ-R2.1` and `READ 2.3` are amended to self-host the mock's actual **five font faces** (`10` `.woff2` files across `latin` and `latin-ext` in `public/fonts/` and `src/styles/fonts.css`): **Gentium Plus** `400`, `400 italic`, `700` and **Cormorant Garamond** `500`, `500 italic`.
- The CSS in `src/stage/reader.css` (ported from `mocks/theater/motion-theater.css`) uses weights `400` and `500`; the four extra weights (`Gentium Plus 700 italic`, `Cormorant Garamond 600, 600 italic, 700`) never shipped in the mock and are not added. All eight hooked Hausa glyphs (`ɓɗƙƴƁƊƘƳ`) remain verified offline by `scripts/tests/font-glyphs.test.mjs` and `tests/e2e/fonts-offline.spec.ts`.

## D34. Split READ 6.5 shelf and landing Nightmare badges into LIB and MKT (22 Nov 2026, owner approved)

**Decision (`READ 6.5`, `TATSU-SI-67`, 22 Nov 2026).**
- `reader-engine 6.5` covers the reader UI (the segmented control `data-set-fright="nightmare"` labelled "Nightmare (tsoro)", mode chip, "Go darker" reaching Nightmare from Full Dark, disabled reasons, and 360 px 44 px targets).
- The shelf and landing Nightmare badges are deferred to `library-offline-pwa` (`LIB 2.1`) and `marketing-site` (`MKT`) where those routes live.

## D35. `narrator.dialect` may be null (24 Nov 2026, owner approved)

**Decision (owner message of 24 Nov 2026, recorded in `docs/RUN-LEDGER.json` notes).**
- `narrator.dialect` in tale JSON schema v2 is `"Kano" | null` (`src/lib/tale-schema.js`, `docs/interfaces.md` 1.1). `"Kano"` stays the only non-null value; `narrator.year` stays a required integer.
- `auta-dodo` sets `narrator.dialect` to `null` because the 1913-1914 source does not state a dialect. The beat 10 word-note key `masu-ganga` becomes `masu ganga` (key only; no tale text changes).
- Not changed: `src/lib/compile-tale.js:244` still writes `"Kano"` for every compiled tale, so a recompile of `auta-dodo` will put `"Kano"` back until that line is changed (open, see `docs/spec-issues.md`).

## D36. Compiler alignment-override map for unequal sentence counts (24 Nov 2026, owner approved, option b)

**Decision (owner message of 24 Nov 2026, `auta-dodo-sentence-alignment`).**
- Where a paragraph's 1913 English and 1914 Hausa sentence counts differ, the pairing is given by `corpus/align/<slug>.json` (indexes only, no text; outside `corpus/clean/`; documented in `docs/interfaces.md` 1.4). `src/lib/compile-tale.js` uses it only for the paragraphs it lists; any other count mismatch still fails.
- `corpus/align/auta-dodo.json` lists paragraphs 2 (8 HA, 7 EN), 3 (5, 3), 6 (5, 3) and 7 (8, 6). All four failed, not only paragraph 2. The pairing is read off the existing hand-split `public/data/tales/auta-dodo.json` beats (2-4, 5-6, 10-12, 13-16), whose English joins back to each paragraph's `en` exactly (checked).
- A map that drops, repeats or reorders a sentence, or gives a beat more than 3 Hausa sentences, fails the compile. No tale text changes.

## D37. Compact waitlist form on tale landing pages (24 Nov 2026, conductor ruling B-1, owner to confirm at S10)

**Decision (`MKT-R7.2`, `DEPLOY-R7.7`; conductor ruling, not an owner decision).**
- `/tales/:slug` (the landing page, not the reader) may carry the compact waitlist form in the marketing footer, through `src/lib/marketing/waitlist-send.ts`. "Never run a server function while reading a tale" is read as covering the reader (`src/stage`) and the reading route (`src/routes/tales/$slug/read`), not the landing page.
- Pin tightened, not loosened: `tests/property/ServerInputPropertyTest.ts` (DEPLOY-R7.7) now scans `src/stage` and `src/routes/tales/$slug/read`, follows relative imports, and also matches the `waitlist-send` wrapper. A second test proves the walker catches a wrapper.
- Owner to confirm at S10. If rejected: remove `send` from `src/routes/tales/$slug/index.tsx`, expect 0 forms on the tale page in `tests/e2e/marketing-waitlist.spec.ts`, and drop tale pages from `MKT-R7.2`.

## D38. Owner review of `auta-dodo` text, Gemini audio, re-rendered plates, Hausa hints, and D19 budget (24 Nov 2026)

**Decision (owner Jamal Ibrahim Umar, 24 Nov 2026).**
- **Hausa & English print text (`corpus/clean/auta-dodo.json`):** Approved as transcribed with the 9 OCR fixes; keep `maikissa` as printed (do not hyphenate to `mai-kissa`). Note: `corpus/clean/auta-dodo.json` retains `proofread.by: "agent-checked (agent-vision)"` until `scripts/tests/agent-checked.test.mjs` and the `ha` Boko human sign-off (`corpus 9.1`) are ready to transition to `reviewed` / `complete`.
- **Gemini 3.8 Flash TTS narration (`public/audio/auta-dodo/01-16.synthetic.opus`):** Ear-checked and approved as-is (retains the `synthetic` / `Gemini` label).
- **Re-rendered plates (`public/art/auta-dodo/`):** Accepted `town`, `compound`, `lair`, `dawn`, `court`, and cutouts for live reader evaluation.
- **Hausa UI hint strings (`src/stage/stage.html:106,109`):** Approved `Ja fitila` ("Drag the lamp") and `kunna fitila` ("Light the lamp") as natural Hausa.
- **Dread budget (`fright 3.5`):** Keep the `D19` starting values for now; final playtest tuning deferred to `S10` if needed.

## D39. Home JS budget exception accepted for launch (24 Nov 2026, owner ruling)

**Decision (owner, 24 Nov 2026).** The home page JS budget exception is an **owner-accepted exception**. Accepted size: **129,725 B gzipped** (13 files, measured by `tests/e2e/home-js-fetched.spec.ts` at 360x800, 390x844 and 1440x900) against the original budget of **70,000 B**.
- **Reason:** the framework entry chunk (TanStack Start and Router) is about 108.8 KB gzipped on its own and cannot be split. The hero, the trailer, the schema library and the server-function stub are already lazy (`src/lib/marketing/Deferred.tsx`), so no further lazy loading reaches 70 KB.
- **Change:** `homeJsGzipBytes` and `otherJsGzipBytes` in `config/marketing.json` are now 130000. JSON cannot carry a comment, so this entry is the note that explains them. The 130,000 figure is a ceiling just above the accepted size, so a regression above it still fails.
- **Not changed:** the 200 KB reader JS budget (`tech-and-budgets`) and every other budget.
- **Revisit:** if the framework entry is replaced or shrinks, lower both numbers to the new measurement.
- **Amendment (25 Nov 2026, conductor ruling under the owner's standing budget instruction "add a quick lazy-load/code-split if straightforward, otherwise accept rather than stall").** `homeJsGzipBytes` is now **132,000**. Reason: TanStack Start keeps every route's `head` in the framework entry chunk, and the title, description, canonical, Open Graph and Twitter tags MKT-R12.1/R12.2 require (marketing-site 7.1) add about 1,320 B gzipped there; `tests/e2e/home-js-fetched.spec.ts` measured **131,210 B** fetched on `/` with no input (360x800, 390x844, 1440x900). The tale JSON-LD was moved into the code-split landing component first, so the entry carries no scan list. `INTERIM_CEILING` in that spec moves with it. `otherJsGzipBytes` stays **130,000**: the schema library loads through a dynamic import only when the visitor acts (`src/lib/storage-lazy.ts`; the shelf's mount-time reads use `src/lib/shelf-peek.ts`, no schema library). **Correction (25 Nov 2026, review B-1):** the figures first written here (121,323 B for `/shelf`, 126,965 B for a tale page) were static-graph numbers and missed chunks that loaded on mount. Measured by bytes fetched with no input (`tests/e2e/shelf-js-fetched.spec.ts`, built site): `/shelf` **122,432 B**, `/tales/auta-dodo` **126,853 B**, after the fix; before it they were 148,928 B and 154,573 B. No other budget changed.

## D40. One user-initiated server call from the reader: the mistake report (25 Nov 2026, OWNER-CONFIRMED 25 Nov 2026)

**Owner confirmation (25 Nov 2026, relayed by the conductor, round notice).** An explicit, user-triggered mistake-report POST from the reader is allowed. Every background, automatic or waitlist server call during reading stays forbidden. DEPLOY-R7.7 and `iface:server-functions` are amended to say exactly that.

**Decision (`PACK-R5.3`, `DEPLOY-R7.7`).**
- PACK-R5.3 needs the report sheet, which lives in the reader, to send a report. The reading route `src/routes/tales/$slug/read/index.tsx` may import the `submitMistakeReport` server function, once, lazily, and call it only from the reader's own Send (and from the retry of a report the reader already kept in `tatsuniya.reports.v2`). `src/stage` stays free of any server reference; it calls an injected function.
- Pin tightened, nothing else loosened: `tests/property/ServerInputPropertyTest.ts` allows exactly that one `const { submitMistakeReport } = await import("<relative>/server/functions")` in a file named `read/index.tsx`. A second import, a second function (`submitWaitlist`), both names in one statement, the waitlist wrapper, the same import in `src/stage` or in any other file still fails. Red-first proof: with the allow check forced to true, the "second server import" and "both functions" tests failed; restored, 15 of 15 pass.
- Owner-confirmed 25 Nov 2026. If later rejected: remove the import and `reportSubmit` from the read route; reports then stay on the device (PACK-R5.3 fails as written).

**Decision (pack builder and pending plates; conductor ruling 25 Nov 2026, not an owner decision).**
- A scene with no plate file, alt "Plate not yet made." and no layers is honestly pending: `make-packs` omits its plate from the pack and prints a warning. A claimed plate (real alt or layers) with no file, a missing scan or a missing audio file still fails the build.
- Owner to confirm at S10. If rejected: restore the hard failure in `scripts/lib/make-packs.mjs`; a tale then cannot be built until every scene has a plate.

## D41. Blood & Ash Northern Folk-Horror Direction: Art, Palette, Typography, and Soundscape (25 Nov 2026)

**Decision (owner Jamal Ibrahim Umar, 25 Nov 2026, after live prototype bench).**
- **Palette (Blood & Ash):** Replace cozy honey-gold/latte UI warmth with abyssal pitch-black (`#030304`), ash surface (`#0a0909`), bone-chalk (`#e2dcd2`), muted ash (`#8a8177`), dried arterial blood (`#a61e17`), blood hairline (`rgba(166, 30, 23, 0.42)`), and dying tallow glow (`#c87d32`). Preserve all existing CSS contract token names (`--soot`, `--lamp`, `--lx`, `--ly`, `--creep`, `--dawn`) while tuning their values to this palette.
- **UI & Typography Style (A + B + C blend):**
  - **A (Arewa Mud-Wall Relief):** *Dagin Arewa* knot sigil, eroded Hausa geometric cross-hatch relief borders, rough-inked hairline frames, chipped-corner sharp CTAs (no bubbly `22px` pill chrome), and red-black peripheral dread veil.
  - **B (1914 Cursed Folio / Allo):** Rotated archival crimson folio stamps (`FOLIO 166 · STORY LXXXVI · 1914`), double-ruled manuscript frames on quotes/source callouts, and high-contrast `Cormorant Garamond` display italic paired with `Gentium Plus` body.
  - **C (Abyssal Ritual):** Near-total darkness outside the lamp (`ambient-floor ~0.03–0.05`), drifting ash/ember specks in the beam, and lingering pinpoint eyes that briefly remain staring in the pitch black (~1s) after the lamp pulls away from a revealed monster (disabled in Gentle and Reduced Motion).
- **Art Direction (`.kiro/steering/art-direction.md`):** Replace "gouache warmth" and flat grey silhouettes with Francisco Goya Black Paintings + dark scratchboard woodblock chiaroscuro — towering scale, gnarled horn/bark/sinew texture, sunken hollow shadow faces with tiny unblinking pale-ash pinpoint eyes, zero gore, zero cartoon.
- **Northern Nigerian Night Soundscape (`src/stage/audio-bed.js`):** Replace generic Western horror-movie sine heartbeat with WebAudio-synthesized Northern Nigerian night cues: Harmattan dry wind through mud eaves, bush night crickets/cicadas that **cut dead silent** on monster proximity, distant pitch-bending *kalangu/ganga* talking-drum low membrane throb, and a low minor-second *algaita* wooden-reed groan rising with dread (zero external audio files; off in Gentle and Reduced Motion).
- **Approved Hero / Stage Prototype Plates:** The approved Goya/scratchboard *zaure* and *Dodo* reference plates from the 25 Nov prototype may be used as the visual benchmark for re-rendering scary tales (`auta-dodo`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`).

- **Amendment (28 Nov 2026, owner instruction in chat: "Raise the script ceiling to 133,000").** `homeJsGzipBytes` is now **133,000** (was 132,000). Reason: the home night head (eyes, lamp row, lazy `night-watch` module) put the first load at 132,379 B gzipped, 379 B over. Pinned in `config/marketing.json`, `tests/e2e/home-js-fetched.spec.ts` (`INTERIM_CEILING`), `tests/unit/MarketingConfigSchemaTest.ts` and `scripts/tests/marketing-budget.test.mjs`. The shelf and tale pages stay at 130,000.
