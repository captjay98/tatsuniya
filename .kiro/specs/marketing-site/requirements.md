# Requirements: Marketing site

Ids: `MKT-R<n>`, criteria `MKT-R<n>.<m>`. Source: `docs/decisions.md` D9 (marketing site), D13 (category and Bonus plan), D4, D5, D6, D7, D8, D10, D11, D12; owner chat of 17 Nov 2026 ("it should not be an afterthought, it should be a solid prod ready one"); `docs/ui/screens.md`; `.kiro/steering/design-quality.md`, `art-direction.md`, `fright-and-safety.md`, `honesty.md`. Reuses `JUDGE-R3` (the two forms), `JUDGE-R2` (the Sources facts) and `JUDGE-R1` (the tour). Where this file and an older document differ, this file wins for the public front door (`docs/spec-issues.md`).

## Introduction

Tatsuniya's front door: a home page whose lamp-lit hero is itself an experience, a 30 to 45 second trailer, how the product works, the seven tales (and the stretch tales as "Coming"), the tiers, a tales preview, "how the edition is made", pricing and waitlist, an FAQ, a press kit, the Sources page, the (unlinked) judges' tour, and the 404 and offline pages. It is a first-class, production-ready deliverable with the same visual language as the reader (soot and amber, Gentium Plus, the lamp). It takes no payment, sets no tracker, loads no third-party script and makes no claim that a file does not support.

## Glossary

- **Marketing route**: any of `/`, `/tales`, `/tales/:slug`, `/how-its-made`, `/pricing`, `/faq`, `/press`, `/sources`, `/judges`, the 404 route and `/offline.html`.
- **Hero**: the first screen of `/`: a dark plate lit only by a lamp the visitor moves.
- **Trailer**: the 30 to 45 second film of MKT-R3, played in the page and exported as a file.
- **Trailer config**: `config/trailer.json`, the configurable length and shot list.
- **Marketing config**: `config/marketing.json`, the owner-tunable budgets of MKT-R13.
- **Honest label**: one of the closed label strings of TATSU-R2 ("Modern Boko draft", "AI-assisted art", "synthetic voice (Spitch)", "Human narration", "Text preview").
- **Calm hero**: the static, no-motion, no-sound version of the hero used for Reduced Motion, Gentle and no-JS.

## Requirements

### MKT-R1: Brand, voice and copy rules

_User story: As a reader, a scholar or a buyer, I want the site to speak plainly and truthfully, so that I can trust what it says about the tales, the voices and the art._

1. THE SYSTEM SHALL write all public copy in plain English sentences without hype: no superlatives, no "revolutionary", "AI-powered", "immersive", "reimagined", "world-class", "cutting-edge" or "game-changing", and no exclamation marks in headings.
2. THE SYSTEM SHALL NOT claim, anywhere on a marketing route, that AI wrote, improved, expanded, modernised or "fixed" a plot, and SHALL state that the tale text is the 1913 and 1914 telling, with notes, glosses and the opening ritual labelled as ours (`honesty.md`).
3. THE SYSTEM SHALL keep all public copy in one module (`src/content/marketing/*.ts`) with a lint (`scripts/copy-lint.mjs`) that fails on a banned phrase, a number with no source, or a label outside the closed list.
4. THE SYSTEM SHALL use the product name "Tatsuniya", the tier names "Free", "Night Edition" and "Course Licence", and the fright level names of `fright-and-safety.md`, and SHALL NOT invent a quote, a testimonial, a user count, a rating, a review or a press mention.
5. THE SYSTEM SHALL show every plate with "AI-assisted art", every synthetic voice with "synthetic voice (Spitch)", and the Modern Boko respelling as "Modern Boko draft" until `review.by` and `review.date` are set, wherever the plate, voice or text appears, including cards, Open Graph images and the trailer.
6. THE SYSTEM SHALL write Hausa text in Modern Boko with `lang="ha"` and SHALL NOT publish a Hausa marketing sentence of our own that the Hausa reviewer has not signed; until signed, Hausa appears only as a quoted line from a tale or the opening ritual (`Ga ta nan`).

### MKT-R2: Home page and the lamp-lit hero

_User story: As a first-time visitor, I want the first screen to be an experience of the product, so that I feel what the reader does before I read a word._

1. WHEN `/` loads THEN THE SYSTEM SHALL show a near-black hero lit by a lamp that drifts on its own for the first beat, shows a short "drag the lamp" hint, and keeps a slow idle sweep so the plate is visible with no input (D7).
2. THE SYSTEM SHALL let the visitor move the lamp by pointer, by finger drag (with `touch-action: none` and pointer capture on the hero stage only, so the page still scrolls everywhere else) and by arrow keys, and SHALL offer a visible "Light the lamp" button that starts the same sweep for keyboard and switch users.
3. THE SYSTEM SHALL reveal, inside the lamp aperture only, a plate of `auta-dodo` and one creature frame sequence when it exists (D4b), each labelled "AI-assisted art", with the hero's first read being the product name and one plain sentence and not a block of text.
4. THE SYSTEM SHALL play no sound until the visitor presses "Sound on (best with headphones)", and SHALL then play only the synthesised sound bed (heartbeat, breath, footsteps outside the lamp) at no more than the Night level, with no peak event and no flash.
5. WHERE `prefers-reduced-motion` is set, Gentle is chosen, or JavaScript is unavailable, THE SYSTEM SHALL show the Calm hero: the lit plate as a static image with the same text and calls to action, and SHALL NOT drift, sweep, flicker or vibrate.
6. THE SYSTEM SHALL keep the hero no taller than the visible viewport (`100vh` written before `100dvh`), with the product name, the sentence and the primary action ("Read a tale free") visible at 360x640 without scrolling.
7. THE SYSTEM SHALL give the home page, in this order after the hero, the trailer (MKT-R3), how it works (MKT-R4.1), the seven tales (MKT-R4.2), the tiers (MKT-R4.3) and a closing action, each section one screen tall at most on a phone.

### MKT-R3: The trailer (30 to 45 seconds)

_User story: As a visitor, a judge or a journalist, I want a short film that shows the haunting interface at once, so that I can decide in under a minute._

1. THE SYSTEM SHALL provide a trailer whose default length is 40 seconds and whose length is configurable in `config/trailer.json` between a configured minimum and maximum (default 30 and 45), failing the build when the shot durations do not sum to the configured length within 0.5 second.
2. THE SYSTEM SHALL follow the shot list and timings of `design.md` (section "Trailer"), open on black with the haunting interface in the first seconds, and end on an end card with the name, "Seven tales, with more to come. Free to start." (D22) and the honest labels.
3. THE SYSTEM SHALL use no copyrighted music and no third-party audio or footage: the sound is synthesised in WebAudio (drone, heartbeat, breath, footsteps, one peak) and the only voice is a Spitch voice (D10), the narrator-male voice of `config/voices.json` (D17, D18 MKT-OP3: provisional `aliyu`, until the owner's ear test says otherwise), labelled "synthetic voice (Spitch)", with every voice-over line also shown as a caption.
4. THE SYSTEM SHALL show only plates, creature frames and interface captures that exist in the repository, and SHALL NOT show a feature, count or review that the built app does not have on the day the trailer is rendered; by default the picture is plates and frame sequences only, and a short WebM clip from a tale's pack MAY appear only while the trailer's clip bytes taken from that tale stay at or under `clipBudgetPerTaleBytes` in `config/trailer.json` (default 600000, decision D18, MKT-OP5).
5. THE SYSTEM SHALL not autoplay with sound; the poster is shown first and "Play trailer (sound)" and "Play without sound" are the two actions, the trailer lazy-loads on the first press, and it has captions, a transcript and a pause control.
6. THE SYSTEM SHALL keep the trailer within the safety rules: fewer than 3 flashes in any second, at most one peak sting in the whole film, a held silence of at least 1.5 seconds before the end card, and a Calm version (cross-fades only, no flicker, no peak) for Reduced Motion and Gentle.
7. THE SYSTEM SHALL export the trailer as a file for the press kit with `scripts/render-trailer.mjs` from the same timeline, record the tool, the date, the length and the file size, and SHALL mark the export "not rendered" until it exists.
8. THE SYSTEM SHALL include the Hausa voice-over line `Ga ta nan` in shot 3 of the shipped cut (decision D18, MKT-OP4): it is the traditional storytelling opener already used in the product's opening ritual, not a marketing sentence of our own (MKT-R1.6), and SHALL mark it in `config/trailer.json` as `"earCheck": "pending"` (the owner's ear check, not blocking) until the owner records `"earCheck": "done"`; the line is spoken by the narrator-male voice and shown as a caption with `lang="ha"`.

### MKT-R4: How it works, the seven tales, the tiers

_User story: As a visitor, I want to understand in one scroll what I get, which tales exist and what costs what, so that I can start reading._

1. THE SYSTEM SHALL explain in four short steps how Tatsuniya works (choose a tale and a fright level, read the Hausa line with the English line, light the lamp and hear it, open the 1913 page to check the source), each with one real screenshot or plate and an honest label.
2. THE SYSTEM SHALL show the seven launch tales as cards read from `public/data/tales/index.json` in build order (which is the native-review order, D22) followed by the three stretch tales as cards labelled "Coming" (the shelf's honest labels are "Complete" and "Coming · Text Preview"), and SHALL NOT call a stretch tale a launch tale or count it in "seven"; each card carries each with title, collector credit, fright level, content notes, provenance label and audio badge, and with a status of "Ready" or "Coming" that comes from the file, so that any prefix of finished tales is shippable (D2).
3. THE SYSTEM SHALL show the three tiers (Free, Night Edition waitlist, Course Licence inquiry) with what each includes from the same catalogue as `/pricing`, no price as a commitment, and the sentence "Nothing is charged."
4. THE SYSTEM SHALL link every card and tier to its page (`/tales/:slug`, `/pricing`) and SHALL NOT show a tale as playable that has no ready pack.

### MKT-R5: Tales preview

_User story: As a reader or a teacher, I want to see what a tale is like and how frightening it is before I open it, so that I choose well._

1. THE SYSTEM SHALL provide `/tales` (a plain list for no-JS, redirecting to the shelf when JS runs) and one prerendered page per tale at `/tales/:slug` with its title, collector credit and pages, a short plain summary taken from the tale's source `summary` field, content notes, fright level with a one-line meaning, provenance label, audio badge and the "Read" action.
2. THE SYSTEM SHALL show on a tale page one preview plate with a short lamp-reveal and the first beat's Hausa and English lines, with no spoiler of the ending, and SHALL show content notes before any dark plate.
3. THE SYSTEM SHALL show for `baby-witch-town` and the other darkest tales the honest sentence that the worst of the story is told through darkness and sound and is never drawn, and the Gentle path.
4. WHEN a tale has no ready pack THEN THE SYSTEM SHALL show it as "Coming", with a link to the waitlist, and SHALL NOT offer Read.
5. WHEN an unknown slug is requested THEN THE SYSTEM SHALL return the 404 route of MKT-R11.

### MKT-R6: How the edition is made

_User story: As a scholar, a Hausa speaker or a sceptic, I want to see exactly how each tale, voice and picture was made, so that I can judge it._

1. THE SYSTEM SHALL provide `/how-its-made` explaining in plain steps: the sources (Rattray 1913, Tremearne 1913 and 1914, with scan links), the transcript and its proofreading record, the Modern Boko respelling and its review state, the plates, the narration and the sound.
2. THE SYSTEM SHALL state that plates are AI-assisted, made with the tool and prompt recorded in `art/briefs/<tale-id>.md`, and reviewed by a named Hausa reader before they ship.
3. THE SYSTEM SHALL state that narration is synthetic (Spitch, two voices) unless a tale has a human narrator with a written agreement, and that the sound bed is synthesised in the browser, and SHALL link `/sources` for the per-tale line.
4. THE SYSTEM SHALL state that no AI writes, improves or extends a tale, that the tale text is the printed telling, and that notes and glosses are labelled as ours.
5. THE SYSTEM SHALL state that a person decides disputes and reviews the Hausa, and SHALL name the reviewer only where `review.by` names one.
6. THE SYSTEM SHALL state the licences: the repository is MIT, the 1913 and 1914 texts and scans are public domain, and plates and audio carry the terms recorded in their briefs.
7. THE SYSTEM SHALL derive every count and status on this page from the catalogue and the review fields at build time and SHALL print "not recorded" for anything with no source.

### MKT-R7: Pricing and waitlist

_User story: As an institution or a keen reader, I want to say I am interested without paying, so that the product learns demand._

1. THE SYSTEM SHALL serve `/pricing` with the free tier, the Night Edition waitlist and the Course Licence inquiry, using the forms, schema, states and server function of `JUDGE-R3` and `JUDGE-R4` without a second implementation.
2. THE SYSTEM SHALL place a compact version of the Night Edition waitlist form (email only) on the home page and in the footer of tale pages through the same component and the same server function.
3. THE SYSTEM SHALL state beside every form what it collects (the typed fields only), that nothing is charged, and that a price is not yet set.
4. THE SYSTEM SHALL work with no JavaScript for reading the page, and SHALL say plainly that sending a form needs JavaScript and a connection.

### MKT-R8: FAQ

_User story: As a visitor, I want honest short answers to the questions I would ask, so that I do not have to write to anyone._

1. THE SYSTEM SHALL serve `/faq` with at least these questions, each answered in at most 60 words from a recorded fact: Is it free? Is the Hausa correct? Who reads the tales aloud? Is the art made by AI? Does AI change the stories? How scary is it and can I turn it down? Does it work offline? What do you collect? Why the 1913 spelling and the new spelling? Can a class use it?
2. THE SYSTEM SHALL answer "Is the Hausa correct?" with the review state from the catalogue ("Modern Boko draft" until a named reviewer signs), and "Who reads the tales aloud?" with the badge text, never "natural" or "native".
3. THE SYSTEM SHALL answer "Does AI change the stories?" with "No" and the reason in one sentence, and SHALL answer "How scary is it?" with the fright levels, Gentle, Reduced Motion, the flash limit and the rule that sound never starts by itself.
4. THE SYSTEM SHALL mark each FAQ entry up as `FAQPage` structured data from the same source as the visible text.

### MKT-R9: Press kit

_User story: As a journalist or a contest reviewer, I want one page with the facts, the assets and the framing, so that I can write about the project accurately._

1. THE SYSTEM SHALL serve `/press` with a one-paragraph description, a fact sheet (what it is, licence, sources, tale count from the catalogue, stack named in `docs/framework-pins.md`, hosting), the honest labels, credits, the logo and lamp mark as SVG, three screenshots at 1440x900 and two at 390x844 from `docs/evidence/ui/`, the exported trailer and the Open Graph image, each with its size and its licence line.
2. THE SYSTEM SHALL state on `/press` and only there that Tatsuniya is entered in the Kiroween 2026 Costume Contest, whose rules ask for "a haunting user interface that's polished and unforgettable", and SHALL NOT name the contest, its prizes or a rank on any other marketing route (D13).
3. THE SYSTEM SHALL include on `/press` the Bonus-plan material as downloadable text: a blog outline built from `docs/devlog.md` and a short social post whose first words are `#KiroweenHackathon26`, each written from recorded facts, and SHALL NOT claim a prize, a placing or a number of credits.
4. THE SYSTEM SHALL list the Kiro work (specs, hooks, agents, skills, steering) only with the counts and results of `scripts/judge-facts.mjs` ("not run" where it has not run).
5. THE SYSTEM SHALL show a contact line only if the owner sets one in `config/marketing.json`, and SHALL otherwise show none.

### MKT-R10: Sources and judges pages

_User story: As a scholar and a judge, I want the Sources page and the tour to remain, so that every claim has evidence behind it._

1. THE SYSTEM SHALL keep `/sources` (JUDGE-R2) and link it from the footer, "How it's made" and the FAQ, with its facts unchanged by this spec.
2. THE SYSTEM SHALL keep `/judges` (JUDGE-R1) prerendered, `noindex`, absent from the sitemap and from every navigation, footer and sitemap link, reachable only by its URL, and SHALL leave the tour content to the JUDGE spec.
3. THE SYSTEM SHALL give `/sources` and `/judges` the same header, footer, tokens and layout shell as the other marketing routes.

### MKT-R11: 404 and offline pages

_User story: As a visitor who took a wrong turn or lost the connection, I want a page that still feels like Tatsuniya and helps me on, so that I do not hit a default error._

1. WHEN a path matches no route THEN THE SYSTEM SHALL serve a prerendered 404 page with a lamp that has gone out, one plain sentence, a link home and a link to the shelf, with the status code 404 and `noindex`.
2. THE SYSTEM SHALL serve `/offline.html` as a static page (no framework JavaScript) in the same visual language, with a plain message that the page needs a connection and a link to the shelf, cached in the shell cache.
3. THE SYSTEM SHALL give both pages the Calm treatment (no sound, no flash, one gentle ember at most, none under Reduced Motion).
4. THE SYSTEM SHALL pass the visual review gate (MKT-R15) for both pages.

### MKT-R12: SEO and Open Graph

_User story: As a person who finds a link, I want a right title, description and card, so that the link is clear and honest._

1. THE SYSTEM SHALL give each indexable marketing route a unique `<title>` (at most 60 characters), a `meta description` (at most 155), a canonical URL from the configured origin, `lang="en"` on the page, and exactly one `h1`.
2. THE SYSTEM SHALL give each indexable route Open Graph and Twitter card tags with a 1200x630 image that carries the honest label "AI-assisted art" on the image itself when it shows a plate, with a descriptive `alt`.
3. THE SYSTEM SHALL generate `sitemap.xml` and `robots.txt` at build time from the prerendered route list, excluding `/judges`, the 404 route and `/offline.html`.
4. THE SYSTEM SHALL emit JSON-LD only for facts it can support (`WebSite`, `Organization` with the owner's name from `LICENSE`, `CreativeWork` per tale with `isBasedOn` the source scan, `FAQPage`), and SHALL emit no `Review`, `AggregateRating`, `Offer` with a price, or `VideoObject` before the trailer file exists.
5. THE SYSTEM SHALL emit no tracker, analytics tag or third-party script, and SHALL NOT send any marketing-route request to another origin.

### MKT-R13: Performance and accessibility budgets

_User story: As a visitor on a cheap phone and a slow network, I want the site to load fast and work for everyone, so that the front door does not need the best device._

1. THE SYSTEM SHALL set the budgets in `config/marketing.json` as configured numbers (owner-tunable, not hard-coded), with these defaults: marketing JavaScript at most 70 KB gzipped for the home route and 25 KB for any other marketing route, hero poster plate at most 80 KB, any other marketing image at most 150 KB, the home route's HTML at most 40 KB, self-hosted woff2 only, and the trailer, creature frames and audio loaded only on a visitor's action.
2. THE SYSTEM SHALL fail the quality gate (`npm run verify`) when a built marketing route exceeds a configured budget, and SHALL keep the reader's 200 KB gzipped budget separate and unchanged.
3. THE SYSTEM SHALL meet, measured at 390x844 with mid-tier mobile throttling on the built site, Largest Contentful Paint at most 2.5 s, Cumulative Layout Shift at most 0.05 and no long task over 200 ms before first input, and SHALL record the measured numbers in `docs/evidence/ui/marketing-perf.md` or "not run".
4. THE SYSTEM SHALL meet WCAG 2.2 AA on every marketing route: contrast, focus visible, controls at least 44x44, text at least 12 px, status never by colour alone, one `h1`, landmarks, a skip link, alt text, captions and a transcript for the trailer, and an axe-core run with zero serious or critical findings at 360x800 and 1440x900.
5. THE SYSTEM SHALL honour `prefers-reduced-motion` and `prefers-reduced-data` (no hero plate sequence, no preloaded trailer) and SHALL write `100vh` before every `100dvh` (the 360x640 Android 11 finding).
6. THE SYSTEM SHALL show no horizontal scroll at 360x800 and SHALL not shift layout when fonts, plates or forms load.

### MKT-R14: Prerender and hosting

_User story: As the owner, I want the front door built to plain files and served by Cloudflare Workers static assets, so that it is fast, cheap and works with no server work._

1. THE SYSTEM SHALL prerender every marketing route (including each `/tales/:slug`, the 404 route and `/offline.html`) to static HTML at build time, with the full text, links and structured data in the HTML and no JavaScript needed to read it (DEPLOY-R5).
2. THE SYSTEM SHALL serve those files as Cloudflare Workers static assets from the committed `wrangler.jsonc` (D12) with a long immutable cache for fingerprinted assets, a short cache for HTML and the correct `404` handling and `noindex` header for the 404 and `/judges`.
3. THE SYSTEM SHALL keep the only server code on a marketing route the existing `submitWaitlist` function (DEPLOY-R7); the home, FAQ, press and how-its-made routes SHALL have none.
4. THE SYSTEM SHALL add the marketing routes to the route pin of `docs/interfaces.md` section 6 and to the offline shell cache list, and SHALL NOT deploy: the live deploy remains the owner's go-ahead (DEPLOY 5.3).

### MKT-R15: Visual language and the review gate

_User story: As the owner, I want the front door as haunting and as polished as the reader, so that the first minute earns the second._

1. THE SYSTEM SHALL build the marketing routes from the reader's tokens and components (soot and amber, Gentium Plus and Cormorant Garamond self-hosted, the lamp motif, the focus ring, the buttons), porting from `mocks/theater/` where the mock has the element and not regenerating a mock screen from the specs (`design-quality.md`).
2. THE SYSTEM SHALL give each route a considered layout at 360, 390 and 1440 px with a clear heading hierarchy, a readable measure, spacing from the tokens, one idea per screen on a phone, equal outer edges and no default-looking control.
3. THE SYSTEM SHALL let the art and the lamp lead and the text support them, with the text still complete and readable with the art or sound off (D6).
4. THE SYSTEM SHALL pass the visual review gate of `design-quality.md` for every marketing route: screenshots at 360x800, 390x844 and 1440x900 under `docs/evidence/ui/marketing/`, reviewed against `art-direction.md` by the qa agent into `docs/evidence/qa/marketing-review.md`, and signed by the owner; a route without a signature is not done.
5. THE SYSTEM SHALL fail the gate for horizontal overflow, clipped text, a control under 44x44, contrast below AA, a font or script from another origin, or a plate without its honest label.
6. THE SYSTEM SHALL run a visual-parity task that screenshots the hero, the header and the buttons against the mock at the three viewports and records each difference, accepted by the owner or fixed.

### MKT-R16: Design exploration and the adapted skill

_User story: As the owner, I want the front door explored with the design tools available before it is built, with an honest record of what was and was not used, so that the choices are evidence and the claim is true._

1. THE SYSTEM SHALL include a design-exploration step that, when the Figma or Stitch MCP is available, produces two or three exploration frames of the home hero, the tiers and the pricing page, stored under `docs/ui/marketing/exploration/`, and records the choice and the reasons in `docs/ui/marketing/direction.md`.
2. WHEN a design MCP is not available or not connected THEN THE SYSTEM SHALL record "not run" with the reason in `docs/ui/marketing/direction.md`, and SHALL proceed from the mocks without blocking; the step is optional.
3. THE SYSTEM SHALL carry the design-taste rules it uses (plain copy, one system, one section per screen, equal edges, real art not stock, one or two dealt moments, shader effects only where they serve the lamp, a checker before done) in the repository skill `.kiro/skills/marketing-design-taste/SKILL.md`, adapted to Tatsuniya and its steering.
4. THE SYSTEM SHALL state in `docs/ui/marketing/direction.md` and in the skill that the global skill `design-taste-frontend` and the design MCPs live outside the repository and are not visible to Kiro or to a judge reading the repository; only the repository skill and the recorded outputs are claimed.
5. THE SYSTEM SHALL NOT use stock photography or a third-party asset, and SHALL use only the repository's plates, creature frames, captures and the mark.

### MKT-R17: Fright and safety on the front door

_User story: As a visitor who may be sensitive to fright, I want the front door to follow the same safety rules as the reader, so that I am never surprised by sound or flashing._

1. THE SYSTEM SHALL start no sound, vibration or video with sound on any marketing route without a visitor's action.
2. THE SYSTEM SHALL keep any flicker below 3 flashes per second and SHALL provide a visible way to turn motion off (the "Calm" control) on `/` and on the trailer, which persists in local storage only.
3. THE SYSTEM SHALL show the content notes and the fright level before any dark plate or the trailer sound, and a "best with headphones" prompt before any sound starts.
4. THE SYSTEM SHALL NOT draw violence on a marketing route; the darkest tales are shown by silhouette, light and caption only.
