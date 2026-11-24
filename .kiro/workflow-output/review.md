# Merged review: marketing-site tasks 3.3 and 6.1 to 6.6 (round 2)

Sources: rules and behaviour review, task audit. Duplicates merged; the highest severity is kept.

## Task audit result
Tasks 3.3 and 6.1 to 6.6 are done against their own requirements. All seven were already ticked, and nothing was changed. The audit says they may stay ticked. The review says the ticks should be held until verify is green and the owner rules on the budget. The stricter view is kept.

- Tests the audit ran: 64 unit tests and 38 e2e tests passed.
- `post-task-verify` is green. `traceability --check` is current. Reader JS is 181,339 bytes against the 204,800 limit.
- 3.3: six e2e tests pass. `/sources` is linked from `/how-its-made` and `/faq`. `/judges` stays `noindex` and unlinked from the checked pages.

## Commands run
| Command | Result |
|---|---|
| `npm run build` | exit 0. `stamp-sw: version 1fef2c8065d6, 40 hashed assets` |
| `npm run verify` | 17 passed, 1 failed, 0 skipped. Failure: `trailer-player.spec.ts:195`, `TypeError … reading 'height'`. Hooks 1450/1450, vitest 1462/1462, e2e 418 passed, home JS fetched 129,475 bytes, over budget by 59,475 |
| Failing test alone, 5 runs | 5 passed, so it is a race |
| gzip of JS per built route | home 121,289 (framework entry 108,863); `/faq` 148,101; `/how-its-made` 145,806; `/sources` 143,493; `/tales/auta-dodo` 152,149 |
| `node scripts/copy-lint.mjs` | clean |
| grep "ten tales", "natural voice" | no matches |
| `git diff --stat` of `.kiro/hooks`, `.kiro/settings`, `.kiro/agents` | only the two hook logs changed |

**Not run:** visual check at 360, 390 and 1440; a real phone; axe; LCP and CLS; a no-JS run of `/`; a browser test of a failed island chunk; the 404 route (6.9); `marketing-budget.mjs` (7.4); tasks 5.3 and 5.5; a full `npm run verify` in the task audit.

## Round-1 findings
- Fixed: S-2 to S-10, N-1 to N-3.
- Partly fixed: S-1. The new e2e fails only above a 130,000-byte ceiling, not the 70 KB budget.
- Still open: B-1 (home JS budget, same as F-2) and N-4.

## Blockers
- **F-1. Verify is red (PR-3).** `src/lib/marketing/Deferred.tsx:55-58`. When the hero or trailer is about to load, the wrapper switches from a fragment to a `Suspense`. React unmounts and remounts the static hero and trailer. The test at `trailer-player.spec.ts:195` holds detached buttons, so `boundingBox()` is null.
  - Fix: always render `<Suspense fallback={fallback}>{armed ? children : fallback}</Suspense>`. In the test, wait for the trailer to be ready before reading the buttons.
- **F-2. Home JS budget not met (MKT-R13.1, round-1 B-1).** The home page fetches 129,475 bytes gzipped across 13 files against 70,000. The framework entry (`index-Gm2BG2BF.js`) is about 108,845 bytes alone. The hero and trailer add about 6.6 KB. No code fix inside these tasks can reach the budget. This is the open owner blocker `marketing-home-js-budget`.

## Should-fix
- **F-3.** A failed hero or trailer chunk breaks the whole home page. `Deferred.tsx:8` promises the static version stays, but there is no error boundary. This can happen after a deploy, when the service worker deletes the old cache. Fix: an error boundary in `Deferred`, plus an e2e that blocks the chunk, written test first.
- **F-4.** The same remount loses focus and the open trailer transcript (UI-12). Fix: the F-1 change, plus a focus e2e.
- **F-5.** Other pages carry about six times their 25,000-byte JS budget. `/faq` and `/how-its-made` pull in zod through the `PRIVACY` lists in `sources-data.ts:87-90`. Fix: export the field lists as plain constants and pin them to the schema with a unit test.
- **F-6.** The home Free tier card (`tiers.ts:20`) says "These tales are free to read" with no list, and two of the three free tales are Coming. Fix: name the readable free tales, as the FAQ does, and add a test.
- **F-7.** `ServerInputPropertyTest.ts:127-159` no longer scans the tale landing page (D37). D37 is a conductor ruling, not an owner one. The owner confirms or reverts it.
- **F-8.** The tale page prints its source pages twice (`tales/$slug/index.tsx:57`, `tale-sources.js:42`, `TalePreview.tsx:30`), with "(agent-checked)" repeated. Keep one line and one label.
- **F-9.** `tale-sources.js:15` always says "Synthetic voice (Spitch)", but D26 made Gemini the default and `auta-dodo` opus files exist. Honest today because every beat has `audio: null`. Take the provider from config before any audio is wired.
- **Ticks.** Hold the ticks on 3.3 and 6.1 to 6.6 until verify is green and the owner rules on the budget (review view; the audit would keep them).
- **Red first (TE-1).** It could not be confirmed that `home-js-fetched` and `tale-preview-reveal` were seen failing first.

## Nits
- **N-a.** A comment in `Deferred.tsx` says the trailer loads within 300 px of the viewport, but the code uses `0px`.
- **N-b.** The form's single `catch` labels every error "offline". It should catch only the chunk load.
- **N-c.** The compact form says "We keep your email and nothing else", but the server also stores the tier and the date.
- **N-d.** `tale-previews.mjs:19` takes the first beat in the array without checking that it is beat 1.
- **N-e.** `FIRST_PAGE = 408` is still hard-coded in `home.ts`.
- **N-f.** The preview reveal has no Gentle override.
- **N-4.** Carried over from round 1; still open.

## Checked and holding
- The beat-1 preview matches `auta-dodo.json` and is labelled "Modern Boko draft". No reviewer is recorded and no tale is marked complete.
- Ten cards in build order: seven launch, three stretch. One is Ready; stretch cards say Coming. "Ten tales" appears nowhere.
- Content notes come before the plate. No audio plays on load. The reveal is off under Reduced Motion.
- Both forms still use Zod validation and the rate limit. No secrets in the repo. No hook or agent file changed.
- Offline: the service worker skips a 404 on install, the cache name follows the content hash, and the lazy form and zod chunks are precached. IndexedDB failures fail closed.
- `/shelf` still links `/judges`; logged for the owner.

## Owner command
Set the home and per-route JS budgets in `config/marketing.json` (raise `homeJsGzipBytes` to about 130000 and `otherJsGzipBytes` to a measured value) or replace the framework entry. Confirm or revert D37.

LESSONS CHECKED: UI-1, UI-2, UI-3, UI-5, UI-9, UI-10, UI-11, UI-12, TE-1, TE-2, TE-3, TE-4, TE-5, TE-6, TE-7, SP-1, SP-2, SP-3, SP-5, SP-6, PL-6, PL-9, NA-2, PR-1, PR-3

VERDICT: CHANGES REQUESTED
