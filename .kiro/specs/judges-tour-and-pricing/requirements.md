# Requirements: Judges' tour, sources and pricing

Ids: `JUDGE-R<n>`, criteria `JUDGE-R<n>.<m>`. Source: `docs/build-plan.md` R9, design §5.1, Group 7; `docs/decisions.md` D8, D9; `mocks/theater/index.html` (`#judge-drawer`); `docs/product-and-architecture-plan.md` §4. Where the build plan and this file differ, this file wins (`docs/spec-issues.md`).

## Introduction

Three small public pages (their landing, brand and trailer belong to the `marketing-site` spec, MKT-R*; this spec owns the tour, the Sources facts and the two forms, and the polish and visual review of these three pages): a 90-second guided tour for Kiroween judges and institutional buyers, an honest Sources and Provenance page, and a pricing and waitlist sheet. None of them takes payment or an account.

## Glossary

- **Tour**: the four-step walkthrough in `/judges` and `#judge-drawer`.
- **Waitlist**: the `submitWaitlist` server function (DEPLOY-R7) and its two tiers, `night-edition` and `course-licence`.
- **Option B**: Ajami appears only as archival proof of origin.

## Requirements

### JUDGE-R1: The 90-second tour

_User story: As a judge with a minute and a half, I want to be walked to the four things that matter, so that I see the product at its best._

1. WHEN `/judges` is opened, or `#btn-judge-tour` is pressed THEN THE SYSTEM SHALL start a four-step walkthrough that jumps to: (1) Beat 1 of `auta-dodo` with the gate and clamped hotspots, (2) Beat 2 with the word-token gloss and the `1913 -> Modern Boko` diff, (3) Beat 2's two-up archival source sheet, (4) Beat 4 in Full Dark with the creeping Dodo and the playable Seven Stones.
2. THE SYSTEM SHALL let each step be skipped, repeated or left at any time, with Escape closing the tour, and SHALL NOT block the reader.
3. THE SYSTEM SHALL end the tour with a read-only summary of the quality gate (the commands of TATSU-R5.1 and their last recorded result) and of the `.kiro/` artifacts (counts of specs, hooks, agents, skills, steering files and workflows read from the repository at build time).
4. THE SYSTEM SHALL show only counts and results that a file or a recorded command output supports and SHALL show "not run" for anything that has not run.
5. THE SYSTEM SHALL mark `#judge-drawer` with `aria-expanded` on its button and keep every step button at least 44x44 px at 360x800.
6. THE SYSTEM SHALL work with no account and set a judge-tour flag only in local storage.
7. THE SYSTEM SHALL end the tour with a link to the shelf and the sentence "Seven tales, with more to come", so that the last thing a judge reads is the honest count: seven launch tales, the three free ones named, and the stretch tales shown as "Coming" (D22).

### JUDGE-R2: About and Sources

_User story: As a scholar or a Hausa speaker, I want to see exactly where each text comes from and under what licence, so that I can trust and cite it._

1. THE SYSTEM SHALL credit Malam Shaihu, R. S. Rattray (1913) and A. J. N. Tremearne (1913 and 1914) by name on `/sources`.
2. THE SYSTEM SHALL state that the repository is MIT licensed (`LICENSE`), that the 1913 and 1914 source texts and scans are public domain, and that the modern Boko respelling is a draft until a named native reviewer signs it.
3. THE SYSTEM SHALL list each tale with its collection, story number, pages and a link to its Internet Archive scan, including the Ajami and Romanised leaves for the four Rattray tales (`lion-leopard`, `water-of-ladi`, `baby-witch-town` and the stretch `gizo-lion`; Option B), with the stretch tales labelled "Coming" (D22).
4. THE SYSTEM SHALL state honestly which narration is human, which is synthetic (Spitch) and which tale has none, from `audioBadge`.
5. THE SYSTEM SHALL state the app's privacy facts: no account, no payment, no analytics, and what the two forms collect.
6. THE SYSTEM SHALL be prerendered and readable offline.

### JUDGE-R3: Pricing and waitlist

_User story: As an institution or a keen reader, I want to say I am interested without paying yet, so that the product can learn demand._

1. THE SYSTEM SHALL present the free tier (the tales flagged `free`), the Night Edition (the full seven-tale offline bundle; stretch tales arrive as updates if built, D22) as a waitlist, and the Course Licence for a university or department as an inquiry form (TATSU-SI-6).
2. THE SYSTEM SHALL submit both forms through `submitWaitlist` with `{ email, tier, institution? }`, show success and failure states, and keep what the visitor typed on failure.
3. THE SYSTEM SHALL validate the email on the client and on the server, require `institution` for `course-licence`, and cap each field's length.
4. THE SYSTEM SHALL collect nothing beyond what the visitor types, and SHALL load no payment SDK, tracker or third-party script.
5. THE SYSTEM SHALL show no price as a commitment and SHALL say that nothing is charged.
6. WHEN the server answers 429 THEN THE SYSTEM SHALL show "Try again later", and WHEN the visitor is offline THEN THE SYSTEM SHALL say the form needs a connection and keep the typed values.

### JUDGE-R4: Inner pages are designed pages (visual review gate)

_User story: As a judge, a scholar and a buyer, I want `/judges`, `/sources` and `/pricing` to look as made as the reader, so that nothing behind the front door feels unfinished (decision D8)._

1. THE SYSTEM SHALL treat `/judges` and `#judge-drawer`, `/sources` and `/pricing` with its two forms as first-class design work, built by porting the mock code where the mock has the screen (`#judge-drawer`) and by applying the same visual language (soot and amber, Gentium Plus, the lamp motif, the art-direction steering) to the rest, and SHALL NOT regenerate a mock screen from the specs.
2. THE SYSTEM SHALL give each of these pages a considered layout at 360, 390 and 1440 px: a clear heading hierarchy, readable measure, spacing from the design tokens, the real states of each form (empty, typing, error, sending, success, offline, rate-limited) and no default-looking controls.
3. THE SYSTEM SHALL pass the visual review gate of `.kiro/steering/design-quality.md` for each of these pages: a screenshot at 360x800, 390x844 and 1440x900 saved under `docs/evidence/ui/judges/` (D18), reviewed against the art-direction steering by the qa agent, with the review recorded and signed by the owner.
4. THE SYSTEM SHALL fail the gate for a page whose screenshot shows horizontal overflow, clipped text, a control below 44x44 px, a text contrast below WCAG AA or a third-party font or script.
5. THE SYSTEM SHALL provide a visual-parity task that screenshots `#judge-drawer` and the tour steps in the app and in the mock at the three viewports and records every difference, accepted by the owner or fixed.
6. THE SYSTEM SHALL keep the tour, `/sources` and `/pricing` free of any claim the files do not support (JUDGE-R1.4) while polished, and SHALL use the honest labels of TATSU-R2 for narration and art.
