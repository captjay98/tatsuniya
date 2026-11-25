# Review round 2: marketing-site 7.1, 7.2, 7.3, 7.4 (agent-checked)

Reviewer: tatsuniya-reviewer, workflow `wf_355325e1984e25a1`. Date (`date -u`): 2026-11-25T10:24:39Z. This round re-checks the round-1 findings (B-1, S-1 to S-4, N-1 to N-4, PR-9, UI-13) and reviews the new code that fixed them. This lane was the only one running build, verify and Playwright (PR-6). Another step's `playwright test tests/e2e/marketing-no-third-party.spec.ts` was still running in this repo when I started, so I waited until `pgrep` showed none before I built.

## INPUTS
- Brief: review MKT 7.1 to 7.4. SEO and JSON-LD must claim no reviews, ratings, prices or trailer. OG images carry the honest labels. 7.4: `config/marketing.json` budgets, home 130,000 B gzipped per D39. Two passes (rules, then behaviour).
- Read: `.kiro/steering/lessons-learned.md` (in context); `.kiro/specs/marketing-site/requirements.md` MKT-R12, R13, R14; `design.md` P24 to P28; `tasks.md` 7.1 to 7.5; `docs/decisions.md` D39 with its 25 Nov amendment and correction, and D40; `docs/spec-issues.md` "MKT 7.1/7.4" (lines 1071-1078); `docs/interfaces.md:706-710`; my round-1 `review-rules.md`.
- Code read: `src/lib/marketing/seo.ts`, `seo-tales.ts`; `scripts/lib/seo-files.mjs`, `scripts/make-seo.mjs`, `scripts/marketing-budget.mjs`; `src/lib/shelf-peek.ts`, `src/lib/storage-lazy.ts`; diffs of `src/routes/shelf/index.tsx`, `src/lib/ui/SettingsSheet.tsx`, `src/routes/tales/$slug/index.tsx`, `src/routes/tales/index.tsx`, `config/marketing.json`, `package.json`, `scripts/verify.mjs`; `src/lib/ui/PackControls.tsx` (imports only).
- Tests read: `tests/unit/SitemapRobotsJsonLdTest.ts`, `tests/unit/ShelfPeekTest.ts`, the `tests/unit/MarketingConfigSchemaTest.ts` diff, `tests/e2e/shelf-js-fetched.spec.ts`, the `tests/e2e/home-js-fetched.spec.ts` diff, `scripts/tests/no-schema-initial.test.mjs`, the `tests/unit/TalePreviewPageTest.ts` diff.
- Viewed: `public/og/site.jpg` (1200x630, 51,404 B). It shows "Tatsuniya" and "AI-assisted art" in a band at the bottom, and no threat figure.

## RAN
| Command | Exit | Output that matters |
|---|---|---|
| `lsof` 5231, `pgrep` playwright/vite/vitest | 0 | nothing on 5231; another step's `marketing-no-third-party` Playwright was running, and I waited until it was `CLEAR` |
| `node scripts/sources-facts.mjs --check` | 0 | `sources-facts: current` |
| in-memory `buildPreviews()` compared with `src/lib/marketing/tale-previews.json` (no write) | 0 | `tale-previews current: true auta-dodo,dodo-magic-door,gizo-greedy-birds,water-of-ladi` (TE-8; this lane compiled and rendered nothing) |
| `npx vitest run SeoHeadTest SitemapRobotsJsonLdTest ShelfPeekTest MarketingConfigSchemaTest` | 0 | `44 passed` (21 + 9 + 2 + 12) |
| `node --test make-og.test.mjs marketing-budget.test.mjs no-schema-initial.test.mjs` | 0 | `pass 16, fail 0, skipped 0` |
| `npm run build` | 0 | `make-packs` 4 tales; `stamp-sw: version 800392648c81, 41 hashed assets`; `make-seo: origin not set …; sitemap.xml not written (16 indexable routes found)`; `21 pages checked for JSON-LD` |
| `node scripts/marketing-budget.mjs` | 0 | `/` 123108 (limit 132000); `/faq` 125206; `/shelf` 122643; `/tales/*` 127067 (limit 130000); every route prints `deferred N bytes gzipped more`; `within budget (18 routes)` |
| `node scripts/bundle-budget.mjs` | 0 | `bundle-budget: within budget` |
| `npm run verify` | 1 | `verify: 19 passed, 1 failed, 0 skipped`. The only FAIL is `e2e (exit 1)`, with `Error: http://localhost:5199 is already used`, so no e2e test ran. Unit `1670 passed`; `PASS types`, `hook-tests`, `script-tests`, `make-seo`, `marketing-budget`, `bundle-budget`, `e2e-preview`, `migration-0001` |
| `lsof -iTCP:5199` straight after | 0 | empty (the holder was short-lived and I could not identify it; PR-6) |
| `npx playwright test --reporter=line` (the failed step, re-run alone, same build) | 0 | `503 passed (1.4m)`; `marketing-no-third-party` appears 41 times. Fetched with no input: `/` **131294** B (budget 132000); `/shelf` 122432 B and `/tales/auta-dodo` 126853 B (budget 130000) at 360 and 1440 |
| read-only node audit of every built `.html` (title and description length decoded, h1 count, `lang`, noindex, og:image, JSON-LD types, `checkJsonLd`, duplicate titles) | 0 | every marketing page has 1 h1, `lang="en"`, a title ≤ 60, a description ≤ 155 and 0 JSON-LD problems; `/tales` and `/judges` are noindex; types are only WebSite, Organization, FAQPage and CreativeWork. baby-witch-town title is `The Baby Who Outwitted the Witch and Built the… · Tatsuniya`. `/read` pages have no h1 or description (reader, not marketing; excluded from the sitemap) |
| `node .kiro/hooks/scripts/manifest.mjs --check` | 0 | `manifest ok: 209 protected files match` |
| `git diff --stat .kiro/hooks .kiro/agents .kiro/settings` | 0 | only the logs, `manifest.lock` and the owner's 3-line duplicate-import removal in `no-external-requests.mjs` |
| `grep "[x]"` on marketing tasks 7.1 to 7.4 | 1 | none ticked |

Not run: a full `npm run verify` that passes in one run (the e2e step failed on the port clash; I re-ran that step alone and it passed, but that is not one green verify run); Lighthouse, LCP and CLS (task 7.5); axe on marketing routes (7.6); a real phone; a live origin (`origin` is unset, so canonical, `og:url`, absolute `og:image` and `sitemap.xml` are untested on a real build); the class-packet, reader and S5-tale parts of this diff.

## RESULT

### Round-1 findings, re-checked
- **B-1 (fetched bytes): fixed.** `/shelf` and tale pages read through `shelf-peek.ts` (no zod), and `SettingsSheet` loads the stores on open. `tests/e2e/shelf-js-fetched.spec.ts` measures fetched bytes with no input and passes (122,432 and 126,853 ≤ 130,000). It also asserts no zod chunk before input and that zod arrives on the first setting change. `marketing-budget.mjs` now names the deferred chunks and points to the e2e specs as the authority. D39 and spec-issues:1078 carry corrected, fetched-byte numbers, and they match what I measured.
- **S-1: fixed.** `/tales` is `noindex` (`src/routes/tales/index.tsx:15`) and is not in the 16 indexable routes.
- **S-2 and N-2: fixed.** `clip` cuts at a word boundary (`seo.ts:31-38`), and tale titles keep the ` · Tatsuniya` suffix (`seo-tales.ts:12`).
- **S-3: fixed.** A missing `dist` now fails the test, and the test asserts set equality with `INDEXABLE_PATHS` (`SitemapRobotsJsonLdTest.ts:68-74`).
- **S-4: fixed.** The three script rows are in `docs/interfaces.md:706-710`.
- **N-1: staged, owner item.** The OG provenance line is in `docs/drafts/og-image-brief-note.md`, because the engineer may not write `art/**` (SP-4). The owner or the plate lane still has to copy it into `art/briefs/auta-dodo.md`.
- **N-4: fixed.** `make-seo.mjs:28` writes `public/robots.txt` only when it differs.
- **PR-9 count: fixed.** `no-schema-initial.test.mjs` takes the tale pages from the build.
- **UI-13 (shelf save): fixed in code, but untested.** See S-2 below.

### Pass 1: rules

**O-1 (owner item, PR-12; blocks APPROVED). The home JS budget is 132,000 B, not the owner's 130,000 B (D39), and `/` fetches 131,294 B.**
`config/marketing.json:4` says `homeJsGzipBytes: 132000`, and `tests/unit/MarketingConfigSchemaTest.ts:18` and `tests/e2e/home-js-fetched.spec.ts:24` (`INTERIM_CEILING = 132_000`) pin it. The brief fixes home at 130,000 per D39. The raise rests on a "conductor ruling under the owner's standing budget instruction" (`docs/decisions.md` D39 amendment), and `docs/spec-issues.md:1078` itself says it is "still a conductor ruling awaiting confirmation". At 130,000 the gate fails by 1,294 B. The cause is recorded and plausible: TanStack keeps route `head` in the entry chunk, about 1,320 B of MKT-R12 tags. I did not verify that no further cut exists. Fix: the owner either (a) confirms 132,000 in D39, or (b) keeps 130,000. Under (b) the engineer reverts the three numbers and finds about 1.3 KB (for example, build the shared OG and Twitter meta from one smaller object, or drop duplicated `twitter:title`/`twitter:description`, which fall back to OG). Do not spend a fix round on this until the owner answers.

**S-1 (should-fix). Only 3 of 18 marketing routes have a fetched-bytes gate (MKT-R13.2, P27, TE-6).** `marketing-budget.mjs:5` and its closing note make `home-js-fetched` and `shelf-js-fetched` the authority, but those specs measure only `/`, `/shelf` and `/tales/auta-dodo` (`shelf-js-fetched.spec.ts:51-54`). `/faq` (125,206 B static, plus deferred chunks), `/how-its-made`, `/pricing`, `/sources`, `/judges` and `/tales` have no gate that counts on-mount or idle chunks, so a mount-time `import()` there would pass verify, which is the B-1 failure all over again. Fix: build `PAGES` from the built route list (the same `routeFiles` walk, minus `/` and `/read`) and assert each one against `otherJsGzipBytes`. Watch one go red first, for example by lowering the budget in a temporary copy.

**S-2 (should-fix). The new "not saved" notice on the shelf has no test (TE-1, UI-13).** `src/routes/shelf/index.tsx:69` and `:151` add `saveFailed` and `data-save-failed`, but `grep` finds neither in `tests/`. Fix: an e2e (or a unit test with the storage loader stubbed) where `storage.update` returns `{ ok: false }`, and the same with the dynamic import rejected, then assert the notice is visible. A second point: the `role="status"` element is mounted only when the save fails, and a live region added together with its text is often not announced. Keep an empty `role="status"` container mounted and fill it instead (UI-12).

**N-1 (nit). The name of `no-schema-initial.test.mjs:18` still promises more than it checks.** It says "load no schema code before the visitor acts", but it reads the static graph. The runtime claim is now proved by `shelf-js-fetched.spec.ts`. Fix: rename it "… in their static initial graph" and point to the e2e spec.

**N-2 (nit). The tale description cuts the credit's date** (`seo-tales.ts:13`): `/tales/auta-dodo` ends `… Hausa oral tradition · A. J. N. Tremearne…`. The collector survives, but the book and year do not. Fix: put the credit before the fright sentence, or drop "A Hausa night tale," so the credit fits in 155.

**N-3 (nit, carried). With the origin unset, `og:image` is relative** (`seo.ts:45`). Social cards will not render until the owner sets `origin`. Put this on the deploy checklist.

Checked and clean (Pass 1):
- Tale text, `ha`, `sourcePage`, audio paths: 7.x touches none. The tale landing pages show the draft status (`data-draft-label`, `$slug/index.tsx:63`), and "agent-checked" still appears once on the built `/tales/auta-dodo`.
- JSON-LD: `ALLOWED_LD_TYPES` holds only WebSite, Organization, CreativeWork, FAQPage, Question and Answer. `Offer` is refused outright, along with `price`, `offers`, `review`, `aggregateRating` and `video` keys. The unit test's five bad cases each fail the check, so the check can fail. All 21 built pages give 0 problems. No VideoObject appears, and no trailer is claimed.
- OG: 1200x630, the label "AI-assisted art" is on the image, and the alt says "Painted with AI assistance". No threat face, no gore.
- Sitemap and robots: these are built after `stamp-sw`, with `Disallow: /judges` and no `Sitemap:` line while the origin is unset (no host is invented). `/judges`, `/tales`, 404, `/offline.html` and `/read` are excluded.
- No third party: `marketing-no-third-party` passed at 360 and 1440 on every built route (41 entries in the log).
- Reader budget unchanged (`bundle-budget` PASS). `homeHtmlBytes`: `/` is 21,094 B, under 40,000. No secret in the files I read. Hooks: the only change is the owner's fix, and the manifest matches. No task is ticked.
- Stage contract and fright: untouched by 7.x.

### Pass 2: behaviour
- **IndexedDB failure and quota.** `shelf-peek.ts:12-22` falls through to the next backend when a backend throws, returns `undefined` on bad JSON, and drops each invalid field or entry, never repairing it. `ShelfPeekTest` pins key parity with `storage.ts`: it writes under `STORE_KEYS.progress` and compares the result with `storage.get`. One difference: on bad JSON in the first backend, `peekJson` returns at once instead of trying the next. Whether that matches `storage.ts` is not tested (nit). A write that fails on quota surfaces only through S-2's notice, which is untested.
- **`SettingsSheet` load once** (`SettingsSheet.tsx:15-20`). `loaded.current` is set before the load resolves, so a failed first load is never retried in that page view, and the sheet then shows defaults, not the saved settings. Merging `{ ...r.value, ...cur }` keeps a choice made before the load landed, which is right. Nit: reset `loaded.current` on failure.
- **Offline and cache.** `sitemap.xml` is written after `stamp-sw`. That is harmless, because it is not in the shell list. `robots.txt` comes from `public/` and so is in the stamped set. `e2e-preview` (offline production) passed. The schema chunk now loads on the first action. On an offline first visit it must come from the shell cache, and it is one of the 41 hashed assets. I did not test this path offline.
- **Service worker scope, beat numbering, dread or silenceBefore, server writes:** 7.x does not touch them. The D40 report POST is the class-packet lane's.
- **Tests that pass without proving anything:** `no-schema-initial` (N-1) and the static figures of `marketing-budget` (S-1). The rest I checked can fail.
- **Process (PR-6).** Something bound port 5199 during my verify, which failed the e2e step. This lane was meant to be the only e2e runner. The conductor should find the other lane's dev or Playwright server.

### Outside this scope (for the conductor)
- `docs/hook-patches.md` still has no entry for the owner's 24-25 Nov duplicate-import fix in `no-external-requests.mjs` (owner message 1). It exists only in `docs/drafts/owner-patch-no-external-requests.md`.

LESSONS CHECKED: PR-1, PR-3, PR-4, PR-5, PR-6, PR-9, PR-10, PR-12, TE-1, TE-5, TE-6, TE-8, TE-9, SP-1, SP-4, UI-12, UI-13, PL-10, NA-2 (no live call made).

VERDICT: BLOCKED: home JS budget is 132,000 B by conductor ruling, while D39 (owner) says 130,000 B, and `/` fetches 131,294 B; S-1 and S-2 are should-fix for the next round. OWNER COMMAND: confirm in docs/decisions.md D39 "homeJsGzipBytes 132000 accepted (owner, <date>)", or rule "keep 130000" so the engineer reverts config/marketing.json:4, MarketingConfigSchemaTest.ts:18 and home-js-fetched.spec.ts:24 and cuts about 1.3 KB from the entry chunk.
