# Review round 2: D41 UI and sound pass, marketing-site 6.7, 6.8, 6.9, 7.6 (tatsuniya-reviewer, agent-checked)

Date: Wed Nov 25 22:01:37 UTC 2026 (`date -u`). Workflow `wf_0d00d700fc052a46`. HEAD `77c4bb5`; uncommitted tree.
This round re-checks the round 1 findings (B-1, B-2, S-1 to S-9, N-1 to N-7) against the engineer's fix entry in `docs/devlog.md` ("D41 review round 1 fixes"). As the brief asked, I ran no suite and no build. All checks here are agent-checked, not a human review.

## Inputs read
- `git status --short`, `git diff --stat` (61 files, 1503+/457-). I read the diffs of `.kiro/hooks/scripts/no-external-requests.mjs`, `.kiro/hooks/manifest.lock`, the four `tasks.md` files, `config/reader.json`, `package.json`, `public/{manifest.webmanifest,sw.js}`, `vite.config.ts`, `docs/{devlog,spec-issues,interfaces}.md` and `scripts/tests/cli-block-pin.test.mjs`.
- I read these files whole or in the relevant part: `src/stage/linger-eyes.js`, `src/lib/marketing/PressPage.tsx` (lines 70-100), `scripts/tests/cli-block-pin.test.mjs` (lines 20-100), and the round 1 `.kiro/workflow-output/review.md`.
- I grepped: `src/styles/marketing.css` (and its HEAD version), `src/styles/public-pages.css`, `src/lib/marketing/{HowItsMadePage,NotFoundPage}.tsx`, `src/routes/$.tsx`, `src/content/marketing/press.ts`, `tests/unit/AbyssalRitualTest.ts`, `src/stage/audio-bed.js`, `scripts/tests/check-tale-done.test.mjs`, `dist/client/404.html`, and `.kiro/specs/marketing-site/tasks.md`.

## Commands run
| Command | Exit | Output that matters |
|---|---|---|
| `git status --short; git diff --stat; date -u` | 0 | 61 files modified plus untracked new files. `docs/hook-patches.md` is unchanged |
| `git diff` on hooks, manifest, tasks.md and config; `git log -3` | 0 | The hook diff only removes the duplicated import pair. HEAD still has that pair twice, which is a SyntaxError. The manifest hash for the hook changed |
| `git show HEAD:...no-external-requests.mjs \| head -12` | 0 | Confirms that HEAD has the imports twice |
| `git diff` on cli-block-pin, devlog, spec-issues and interfaces | 0 | The IFACE 8.2 drift pin is flipped to "closed". The D41 follow-ups are logged in `spec-issues` |
| `grep` checks: `.mkt-list a`, `LINGER_MS`/`lastShown`, `aria-invalid`, `/how-its-made` sound copy, `noindex`, `PRESS_HOSTING` | 0 | Results are listed under the findings below |
| `ls -lT` dist, test-results and src; `cat test-results/.last-run.json`; `grep` robots in `dist/client/404.html` | 0 | See the freshness note below |
| `git show HEAD:src/styles/marketing.css \| grep "mkt-list a"` | 0 | `238:.mkt-list a { min-height: var(--mkt-target); display: inline-flex; align-items: center; }` |
| `grep` for `.skip(`, `.only(` and `.fixme(` in tests and script tests | 0 | Only environment-guarded skips: no chromium, a non-chromium browser, and no compiled auta-dodo. None of them is new in this tree |

Freshness (PR-5), from `ls -lT`:
- All of `dist/client/{index,404,press/index}.html` were built at 22:57:57 local. The newest src or press input is `press-assets.json` at 22:52:40. The build is newer than its inputs.
- `test-results/.last-run.json` is from 22:59:13 and reads `{"status": "passed", "failedTests": []}`.
- `docs/gate-last-run.json` does not exist.

Not run (the brief asked for no suites and no build): `npm run build`, `npm run verify`, vitest, node script tests, Playwright, axe, `bundle-budget`, `marketing-budget`, the hook runner and `manifest.mjs --check`. None of them counts as a pass here.

## Round 1 findings re-checked
| Id | State | Evidence |
|---|---|---|
| B-1 verify red | **Resolved by recorded output** (not re-run by me) | **Cause:** the IFACE 8.2 drift pin was out of date. **Fix:** `cli-block-pin.test.mjs:81-90` now expects no missing script and asserts that `check-tale-done.mjs` exists. This follows the drift closing (CORP 9.0 wrote the file); it does not loosen the test. **Usage:** the script's exit 2 on bad arguments is pinned in `scripts/tests/check-tale-done.test.mjs:33-38`. **Recorded run:** the devlog fix entry records tsc exit 0, build exit 0, verify 20 passed / 0 failed / 0 skipped, vitest 1787, Playwright 683 + 3, home JS 124,066 B gz of 132,000 and other routes at most 129,317 of 130,000. The fresh `dist` and the passing `.last-run.json` are consistent with that |
| B-2 press links under 44 px | **Not a defect** (my round 1 error) | `.mkt-list a { min-height: var(--mkt-target); display: inline-flex }` was already in HEAD (`marketing.css:238`) and is at `:242` now. The press lists that hold links use `mkt-list` (`PressPage.tsx:96,105,111,132`). The `mkt-plain` lists (`:77,87`) hold no links |
| S-1 calm paths proved by CSS regex | **Open** | No browser computed-style test was added. The engineer says so in the devlog |
| S-2 linger rate cap | **Fixed** | `linger-eyes.js:41`: `if (now - lastShown < LINGER_MS) return`. The test is `AbyssalRitualTest.ts:99` (fake timers, sweeping back and forth). The engineer records it as red first. I did not see the red run |
| S-3 invalid border contrast | **Fixed** | `public-pages.css:52` uses `var(--blood-text)` (#e0584c, about 5.6:1 on #030304, hand-computed) |
| S-4 Harmattan hush when calm | **Logged as an owner item** | `audio-bed.js:73` still has `wind: 0.3`. `docs/spec-issues.md` "D41 review follow-ups" asks the owner to choose |
| S-5 `/how-its-made` heartbeat copy | **Fixed** | `HowItsMadePage.tsx:91` now names the Harmattan wind, the crickets that go quiet as the lamp nears, the drum throb and the reed groan |
| S-6 static-host 404 status | **Open, sequencing** | `wrangler.jsonc` is unchanged. 6.9 is still `[ ]` (`tasks.md:126`) |
| S-7 press screenshots and trailer | **Open, sequencing** | Waits for the D41 visual gate. 6.7 is still `[ ]` (`tasks.md:118`) |
| S-8 owner hook edit unrecorded | **Open, owner item** | The tree still differs from HEAD for `no-external-requests.mjs` and `manifest.lock`. `docs/hook-patches.md` has no entry for it. Nothing shows the engineer touched these files |
| S-9 other lanes' `tasks.md` ticks | **Open, information** | The ticks in marketing 7.1-7.5, 7.7 and 7.8, interfaces 5.2-11.1, class-packet 4.3, 5.1 and 5.2, and tatsuniya 1.6, 2.1 and 2.3, and the untick of tatsuniya 1.2, are not this lane's work. The task-auditor's records must back them before the commit. 6.7, 6.8, 6.9 and 7.6 are correctly `[ ]` |
| N-1 duplicate noindex | **Fixed** | `dist/client/404.html` has one `name="robots" content="noindex"`. The route head supplies it (`$.tsx:18`) |
| N-3, N-4, N-5 | **Logged** | `docs/spec-issues.md` "D41 review follow-ups" |
| N-7 hosting tense | **Fixed** | `press.ts:12`: "designed to be kept in a Cloudflare database" |
| N-2, N-6 | **Open nits** | Warm pre-D41 rgba colours are left in `reader.css`. `docs/drafts/_tmproot/` is still untracked |

## Findings this round

### Blockers
None.

### Should-fix
- **S-1 (carried, TE-6).** Gentle and Reduced Motion for `.linger-eyes` and the ash specks are proved only by matching regexes on CSS text (`tests/unit/AbyssalRitualTest.ts`). Fix: add a Playwright case on the reader that checks the computed `display` and `opacity` of `.linger-eyes` after a lamp pass, under `emulateMedia({ reducedMotion: "reduce" })`, `data-reduced-motion="true"` and Gentle, and that counts no ash draw. Do this before the D41 reader visual gate.
- **S-6, S-7 (carried).** Keep 6.7 and 6.9 unticked until the visual gate captures the screenshots and MKT 7.9 or DEPLOY 4.3 sets `not_found_handling`.

### Owner items (PR-12, no fix round)
- **S-4:** keep the calm Harmattan hush, or set it to 0.
- **S-8:** record the `no-external-requests.mjs` duplicate-import fix in `docs/hook-patches.md` and commit it. HEAD's version of the hook does not parse.
- **READ-R16.1 against D41:** the ambient floor is 0.05 at Night and darker, and 0.18 in Gentle (logged in `spec-issues`).

### Nits
- **N-2:** map the leftover warm rgba surfaces in `reader.css` to tokens.
- **N-6:** remove `docs/drafts/_tmproot/` before the commit.
- **N-8 (new):** the test title at `cli-block-pin.test.mjs:81` still says "except the one named in the DRIFT test", but the assertion is now `[]`. Reword the title.

## Still passing from round 1 (agent-checked by reading code; not re-run)
- **Palette and contract tokens:** the Blood & Ash values are in `tokens.css`, and each of the six contract tokens is declared once in `:root`. `contract/` is untouched.
- **Contrast:** every text colour I checked meets AA. `#a61e17` is not used for text.
- **Edges and targets:** edges are 2 px.
- **Ash specks and lingering eyes:** both are off in Gentle and under Reduced Motion, and there is no flash above 3 per second (now capped as well).
- **Soundscape:** it is pure WebAudio, with no audio file and nothing before the first tap.
- **Cue sheets:** cheated-death has peaks at 22, 40 and 48, with beat 48 `kind: lamp`. baby-witch-town has peaks at 20 and 35, with non-literal sound only.
- **Press and 404:** contest framing appears on `/press` only. The 404 page is noindex, Calm, and the SW shell caches it.
- **Copy:** no hype and no "exotic", "primitive" or "ancient African". Malam Shaihu is credited, and the copy says "seven tales, with more to come".
- **Third parties and tests:** there is no third-party request, and no test was loosened, skipped or deleted.

VERDICT: APPROVED
