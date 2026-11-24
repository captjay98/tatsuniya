# Review: marketing-site 1.1, 1.2, 1.3 (rules, then behaviour)

Workflow `wf_1e74c1737b47f707`, reviewer step. Date from `date -u`: Mon Nov 23 17:17:02 UTC 2026. Branch `autopilot/run-1`. Agent-checked, not a human review.

File name: the step asked for `.kiro/workflow-output/review-rules.md`, but that file now holds the corpus-and-tale-pipeline lane's review (`wf_05871e6a20e450dc`, ends CHANGES REQUESTED), written during this run. Overwriting it would destroy another lane's output, so this review is in `review-rules-marketing.md`. The text below is also returned as the step output.

## INPUTS

- Task text: `.kiro/specs/marketing-site/tasks.md` 1.1 to 1.3; `requirements.md` MKT-R1.1 to R1.6, MKT-R14.4; `design.md` routes table, data models, trailer, P1, P2, P3, P32.
- Changed files of this lane: `config/marketing.json`, `config/trailer.json`, `src/content/marketing/labels.ts`, `src/content/marketing/lib/schema.ts`, `src/content/marketing/lib/label-guard.ts`, `scripts/copy-lint.mjs`, `scripts/tests/copy-lint.test.mjs`, `tests/unit/MarketingConfigSchemaTest.ts`, `tests/unit/MarketingLabelsTest.ts`, `tests/unit/MarketingRoutesPinTest.ts`, `tests/e2e/marketing-labels.spec.ts`, `docs/interfaces.md` (6.1 marketing block, 7.1 shell list), `docs/spec-issues.md` (3 marketing entries), `docs/devlog.md` (lines 287, 288, 292, 293).
- Context read: `src/routes/tales/index.tsx`, `git diff` of `.kiro/agents/tatsuniya-reviewer.json`, `.kiro/hooks/scripts/bundle-budget.mjs`, `.kiro/workflows/deliver-spec-tasks.workflow.json`; `docs/hook-patches.md` patch 10; `docs/ui/screens.md` line 53.

## RAN

| Command | Exit | Line that matters |
|---|---|---|
| `git status --short`, `git branch --show-current`, `date -u` | 0 | branch `autopilot/run-1`; marketing files untracked |
| `node scripts/copy-lint.mjs` | 0 | `copy-lint: clean` |
| `node --test scripts/tests/copy-lint.test.mjs` | 0 | `tests 18 pass 18 fail 0` |
| `npx vitest run tests/unit/MarketingConfigSchemaTest.ts tests/unit/MarketingLabelsTest.ts tests/unit/MarketingRoutesPinTest.ts` | 0 | `Test Files 3 passed (3)`, `Tests 50 passed (50)` |
| `npx playwright test tests/e2e/marketing-labels.spec.ts` | 0 | `10 passed (2.6s)` |
| `node .kiro/hooks/tests/run.mjs` | 0 | `1450/1450 checks passed.` (proves the scripts, not that Kiro fired a hook) |
| `npx tsc --noEmit` | 0 | no output |
| `npm run verify` | 0 | `verify: 14 passed, 0 failed, 1 skipped` (skipped: `verify-interfaces`, not built); e2e `153 passed`; `reader JS 171178 bytes gzipped (limit 204800)` |
| `grep -c copy-lint scripts/verify.mjs` | 1 | `0` (the lint is not a verify step) |
| `node scripts/copy-lint.mjs /private/tmp/mkt-probe` (12 probe strings, probe file deleted after) | 1 | flagged only `"best"` (line 1), `"10"`, `"000"`, `"4.9"`; the other 8 probes passed (below) |
| `node -e ...` probe | not run | denied by the agent-profile rule `node -e*`; replaced by the CLI probe above |
| label-guard probes outside the test suite | not run | `label-guard.ts` imports `../labels` without an extension, so plain Node cannot load it; findings on it are from reading the code |
| mutation runs, screen reader, device | not run | outside this step |

## RESULT

### Pass 1: rules

- Tale text: no tale JSON, transcript, `ha` or audio path is touched by this lane. PASS by `git status` (no `public/data/tales` change from this lane).
- Stage contract: `contract/stage-contract.json` and `src/stage` are unchanged (`git diff --stat -- contract` empty). PASS.
- Fright and safety: `heroMaxLevel` is `z.enum(["gentle","night"])` (`schema.ts:26`), tested in `MarketingConfigSchemaTest.ts` ("refuses a hero level above Night"). The trailer has one `peak-sting` (s7) and a 2.0 s silence (s8); the schema does not enforce either (left to task 5.1, recorded as N-2 in `docs/spec-issues.md`). No sound, motion or flash code in this lane.
- Accessibility and budget: no UI in this lane. `npm run verify` bundle-budget 171178 bytes gzipped, under 204800. No request leaves the origin (no URL in the lane's files except test placeholders on `.example`).
- Secrets: grep for key, token and URL patterns over the lane's files found only `https://tatsuniya.example` and `http://x.example` in `MarketingConfigSchemaTest.ts:25,44`. PASS.
- Acceptance criteria with an executed test:
  - MKT-R1.1 (hype, "!", superlatives): `copy-lint.test.mjs` "banned hype phrases", "an exclamation mark", "superlatives". PASS, but see SF-1.
  - MKT-R1.2 (no AI-plot claim): "a claim that AI wrote or improved a plot is refused", "a negation elsewhere ... does not excuse". Partly: see SF-2.
  - MKT-R1.3 (one module, lint fails on banned phrase, unsourced number, label outside list): the lint tests pass; the lint is not run by the gate (SF-4) and interpolations escape it (SF-3).
  - MKT-R1.4 (names, no invented quote or count): labels test "holds the honest labels the specs name". Partly: see SF-5.
  - MKT-R1.5 (labels shown): `MarketingLabelsTest.ts` "media labels (MKT-P2)" and e2e. PASS for the covered tags; see SF-6, SF-7.
  - MKT-R1.6 (Hausa quoted or signed): `MarketingLabelsTest.ts` "Hausa on the site (MKT-P3)". PASS.
  - MKT-R14.4 (routes in 6.1 and the shell list): `MarketingRoutesPinTest.ts` 13 tests. PASS; see SF-8.
- Honesty: devlog lines 287 to 293 give counts that match what I ran (copy-lint 18, vitest 50, e2e 10) and say "not run" for the tick and the task-auditor. No hook is claimed to have fired. PASS.
- Hooks, agents, MCP (tree-wide, not this lane): `.kiro/hooks/scripts/bundle-budget.mjs` tightens the check and is recorded as owner patch 10 (`docs/hook-patches.md:309`). `.kiro/agents/tatsuniya-reviewer.json` drops the `file://docs/interfaces.md` resource and `.kiro/workflows/deliver-spec-tasks.workflow.json` lowers `effortLevel` to `medium`; I found no record of either in `docs/`. See N-6.

### Pass 2: behaviour

Not applicable to this lane, said plainly: beat numbering (no beat data), IndexedDB and quota paths (no storage code), server writes and rate limits (no server code; the waitlist stays with JUDGE), service worker code (no `public/sw.js` exists). The service worker scope and cache list are only doc text here; SF-8 is about that text.

### Findings

**SF-1 (should-fix) `scripts/copy-lint.mjs:32`.** `SUPERLATIVE` matches `best`, so the lint refuses the button text that MKT-R2.4 requires verbatim, "Sound on (best with headphones)" (probe line 1: `banned-phrase "best"`). Task 4.4 will then have to reword a spec string or loosen the lint. Rule: MKT-R2.4 vs MKT-R1.1. Fix: an exact allow-list of spec-mandated strings (start with `"Sound on (best with headphones)"`) checked before `SUPERLATIVE`, plus a test that the string passes and "The best reader." still fails.

**SF-2 (should-fix) `scripts/copy-lint.mjs:25` and `:40`.** AI-plot claims that pass the lint (probe, all returned no finding): "Plots generated by AI." (`generat\w*` is not in `VERBS`); "The tale was filled in by AI." (`honesty.md` names "fills in"); "Nothing was lost when AI improved each plot." (`negated` treats "Nothing" in the same clause as governing the claim). Rule: MKT-R1.2, `honesty.md` ("never writes, improves or fills in"). Fix: add `generat\w*|creat\w*|fill\w*\s+in|complet\w*|retold|adapt\w*` to `VERBS`; in `negated`, count a negation only when it comes after the last subordinator (`when|while|after|as`) in the clause, or simply when it is within a few words before the verb. Red first with these three strings.

**SF-3 (should-fix) `scripts/copy-lint.mjs:35` and `:108`.** Any `${...}` becomes `{expr}`, and `expr` is in `SOURCE_KEYS`, so its contents are never linted. Probe: `` `Read by ${10000} people` `` and `` `${"AI-improved"} plots` `` both passed. A literal number or a banned phrase moved into an interpolation escapes MKT-R1.3 and R1.1. Fix: lint the string and number literals inside the interpolation as well (recurse `stringsOf` on the expression text and refuse a bare numeric literal inside `${}`), with both probes as red tests.

**SF-4 (should-fix) `scripts/verify.mjs` (no `copy-lint` step; `grep -c` printed `0`).** MKT-R1.3 asks for a lint that fails; today only its unit test runs in `npm run verify`, so a banned phrase added to `src/content/marketing/*.ts` or `config/trailer.json` fails nothing unless someone runs the script. The gap is recorded in `docs/spec-issues.md` but not closed. Fix: add a `copy-lint` step (`node scripts/copy-lint.mjs`) to `scripts/verify.mjs` with a verify test that a seeded bad string fails the gate. If `scripts/verify.mjs` is owner-only, record the request in `docs/hook-patches.md` instead.

**SF-5 (should-fix) `scripts/copy-lint.mjs:75`.** A sentence with any negation or conditional word anywhere skips the reviewed/proofread check. Probe: "Native-reviewed text, no ads." and "Every tale is reviewed when you open it." both passed. These are false review claims, the claim the honesty rules care most about. Rule: MKT-R1.4, `honesty.md` ("never reviewed" without a record). Fix: apply the same clause-scoped `negated` used for AI-plot claims (split on `, ; :` and `and|but`) and drop `when|yet|once` from `CONDITIONAL`, or check that the condition word precedes the match in the same clause. Red first with both strings.

**SF-6 (should-fix) `src/content/marketing/lib/label-guard.ts:24`.** `requiredLabel` drops "Modern Boko draft" when `review.by` and `review.date` are set, even if `review.haSha256` no longer matches the text. MKT-R1.5 says by and date; `honesty.md` and AGENTS.md say a tale is not signed off until `haSha256` matches, and until then the reader says "Modern Boko draft". A tale edited after sign-off would lose its draft label on the marketing site while the reader still shows it. Fix: take `review.haSha256` and the current hash (or a precomputed `hashMatches: boolean`) in the `modern-boko` spec and return `null` only when all three hold; add the stale-hash case to `MarketingLabelsTest.ts`; record the R1.5 vs `honesty.md` wording in `docs/spec-issues.md`.

**SF-7 (should-fix) `src/content/marketing/lib/label-guard.ts:51`.** `BARE` is `img, picture, audio, video`. The hero's creature frame sequence (MKT-R2.3) and the trailer picture are likely drawn on `<canvas>`, and plates can arrive as SVG `<image>` or CSS `background-image`; none of these is checked, so an unlabelled plate on a canvas passes the guard. Fix: add `canvas` and `svg` to `BARE` (needing a plate wrapper unless `data-mkt-decorative`), with red tests; say in the file header that CSS backgrounds are not seen.

**SF-8 (should-fix) `docs/interfaces.md:478`.** The shell list now says the service worker precaches "the 404 page". If that is fetched as an unknown path it returns status 404, and `cache.addAll` rejects any non-2xx response, so the whole install fails and no shell is cached. The entry also names no URL, unlike every other item. Rule: MKT-R14.4 (offline shell), LIB offline. Fix: name the prerendered file that is served with 200 (for example `/404.html`, whatever the build emits) in the list, and say it is served for unknown navigations with status 404 by the worker; extend `MarketingRoutesPinTest.ts` to require a URL for the 404 item. The pages pinned as `task 6.4/6.6/6.7/6.9` must not be added to the real precache list before they exist, for the same reason; say so in 7.1.

**N-1 (nit) `tests/e2e/marketing-labels.spec.ts:41`.** "the routes not built yet are named, not silently passed" asserts `pending + built === rows.length`, which holds for any table. It cannot fail. Fix: assert the pending list equals the `task N.M` rows of `MarketingRoutesPinTest`'s table (today `/how-its-made`, `/faq`, `/press`, `404`), or delete it and keep the annotation.

**N-2 (nit) `tests/e2e/marketing-labels.spec.ts:26`.** The eight route tests pass with no media and no Hausa on any built page, so they prove only status 200; the file header says so. They also call `checkHtml(html)` with no `catalogueHausa`, so they will fail the day a page quotes a tale line. Fix when pages render media: pass the catalogue lines from `public/data/tales/index.json`.

**N-3 (nit) `tests/unit/MarketingRoutesPinTest.ts:128`.** The `start_url` check reads only `public/manifest.webmanifest` and `public/manifest.json`. A manifest generated at build time (a Vite plugin, `dist/`) would not be checked. Fix when LIB adds the manifest: read the built manifest too.

**N-4 (nit) `scripts/copy-lint.mjs:35`.** `SOURCE_KEYS` are names only; nothing resolves `count.launchTales` to `scripts/lib/catalogue.mjs`, so a key is "sourced" by being listed. Fix later: export the counts from the catalogue module and have the lint check each key exists there. Also "ChatGPT wrote the ending." passes (only `AI` and `artificial` are subjects); add `LLM|ChatGPT|Gemini|model` as subjects.

**N-5 (nit) `config/trailer.json` s1.** `sound` is `["room-tone","heartbeat"]`; `design.md` data model example says `["drone","heartbeat"]` and the shot table says "Room tone". Harmless, but the two design texts disagree; one line in `docs/spec-issues.md` would close it.

**N-6 (nit, out of this lane) `.kiro/agents/tatsuniya-reviewer.json:20`, `.kiro/workflows/deliver-spec-tasks.workflow.json:8`.** The reviewer agent no longer loads `docs/interfaces.md` as a resource, and the workflow `effortLevel` drops from `high` to `medium`. Neither loosens a hook, but I found no record in `docs/decisions.md` or `docs/hook-patches.md`. Fix: keep both out of the marketing commit and have the owner record them.

### Round count

`docs/spec-issues.md` and `docs/devlog.md:292` record review round 1 and its fixes. The corpus lane's file header says a marketing round-2 review was written at 18:10 local and merged into `review.md`; that text is no longer on disk and no round-2 fix entry exists, so I cannot tell whether this is round 2 or round 3. If the conductor counts this as round 3, the open findings above become the BLOCKED list.

VERDICT: CHANGES REQUESTED
