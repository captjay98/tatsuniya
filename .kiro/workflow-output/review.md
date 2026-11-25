# Merged review: MKT 7.1 to 7.4 (rules and behaviour review + task audit)

## Sources
- Review (rules and behaviour), full text in `.kiro/workflow-output/review-rules.md`.
- Task audit (7.1, 7.2, 7.3, 7.4 all reported DONE).

## Blockers

### O-1 (owner item, blocks approval): home JS budget 132,000 B vs D39's 130,000 B
- `config/marketing.json:4` sets `homeJsGzipBytes` to 132,000. `tests/unit/MarketingConfigSchemaTest.ts:18` and `tests/e2e/home-js-fetched.spec.ts:24` pin the same number.
- D39 (owner) says 130,000. `docs/spec-issues.md:1078` says the raise is a conductor ruling "awaiting confirmation".
- The review measured `/` at 131,294 B fetched with no input, which is 1,294 B over 130,000. The task audit saw 131,210 B, and attributes the raise to the SEO head tags (about 1.3 KB). The audit did not run `home-js-fetched.spec.ts`. The review ran it, and the full e2e (503 passed) was run alone.
- Both reports agree on the facts. They differ only on severity: the audit passed it as a caveat, the review blocks. Highest severity is kept, so this is a blocker.
- Fix, once the owner decides:
  - Confirm: add "homeJsGzipBytes 132000 accepted (owner, <date>)" to D39 in `docs/decisions.md`.
  - Or keep 130,000: revert the three lines above and cut about 1.3 KB from the entry chunk. One option is to drop the duplicate `twitter:title` and `twitter:description` tags, which fall back to the Open Graph ones.

## Should-fix (logged, do not block on their own)
- S-1: Only `/`, `/shelf` and `/tales/auta-dodo` have a test that counts the JS bytes a browser actually fetches. `/faq` (125,206 B), `/pricing`, `/sources`, `/how-its-made`, `/judges` and `/tales` have no such gate. A chunk loaded on mount there would pass verify, which is how B-1 happened. Fix: build the page list from the built routes and check each against `otherJsGzipBytes`, red first.
- S-2: The new shelf "Could not save this choice" notice (`shelf/index.tsx:69,151`) has no test (TE-1). Its `role="status"` element only appears on failure, so screen readers may not announce it (UI-12). Fix: add tests where `{ ok: false }` and a rejected import each show the notice, and keep an empty status region mounted that the message is written into.

## Owner and conductor items
- Set `origin` in `config/marketing.json` before deploy. Until then `sitemap.xml` is not written (`make-seo: origin not set`), `robots.txt` has no sitemap line, and `og:image`, canonical and `og:url` are relative or untested on a real build.
- N-1: Copy the OG image provenance line from `docs/drafts/og-image-brief-note.md` into `art/briefs/auta-dodo.md`. The engineer cannot write `art/**`.
- `docs/hook-patches.md` has no entry yet for the owner's duplicate-import fix in `no-external-requests.mjs`.
- Another process bound port 5199 during verify, so the e2e step failed once (PR-6). It passed when re-run alone.

## Nits
- `no-schema-initial.test.mjs:18` is named as a runtime check but reads only the static import graph.
- The tale description cuts the credit's book and year (`seo-tales.ts:13`).
- In SettingsSheet, a failed first load of the stores is never retried.

## Round 1 findings
Fixed: B-1 (bytes fetched on mount), S-1 (`/tales` is noindex), S-2 and N-2 (word-boundary clipping, the `· Tatsuniya` suffix is kept), S-3 (a missing build fails, route lists compared as sets), S-4 (script rows in `docs/interfaces.md`), N-4, and the PR-9 hard-coded count.

## Verification evidence
- Review: `npm run build` exit 0. `marketing-budget` is within budget on 18 routes (`/` is 123,108 against 132,000). `bundle-budget` is within budget. Vitest 44 passed. `node --test` 16 pass, 0 skipped. Playwright 503 passed. `manifest ok: 209 protected files match`. `sources-facts` is current. `tale-previews` is current.
- Review: the first `npm run verify` gave 19 passed and 1 failed (e2e, port 5199 clash, so no e2e test ran).
- Task audit: `npm run verify` exit 0, 20 passed, 0 failed, 0 skipped. `npx tsc --noEmit` exit 0. The two verify results conflict. The difference is the port clash in the review run, so it is an environment fault, not a code fault.
- Not run: LCP and CLS (task 7.5), axe (task 7.6), a live origin, an offline first visit of the schema chunk, and a clean one-shot `npm run verify` in the review lane.

## Task status
7.1, 7.2, 7.3 and 7.4 are DONE per the audit. None is ticked. `post-task-verify` was not run. Ticking waits on O-1.

LESSONS CHECKED: PR-1, PR-3, PR-4, PR-5, PR-6, PR-7, PR-9, PR-10, PR-12, TE-1, TE-5, TE-6, TE-7, TE-8, TE-9, SP-1, SP-4, UI-12, UI-13, PL-10, NA-2.

VERDICT: CHANGES REQUESTED
