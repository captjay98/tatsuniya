---
name: "submission-checklist"
description: "Check the Kiroween 2026 submission requirements for Tatsuniya (Costume Contest) and report what is missing. Use in the last two weeks before the deadline, and again the day before 4 Dec 2026."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Submission checklist (deadline Fri 4 Dec 2026, 2:00 pm PT; Kiro credits request by 1 Dec, 12:00 pm PT)

Check every item from the repo and the live site, never from memory. Report PASS, FAIL or UNVERIFIED with evidence, then re-read the live Devpost rules page (https://kiroween.devpost.com/rules) and report any requirement missing from this list.

## Eligibility
- [ ] All work is from the Submission Period (30 Oct to 4 Dec 2026): first commit date from `git log --reverse`. Pre-existing work is disclosed in the README (frameworks and libraries are fine). The 1913-1914 source texts and scans are public domain; say so.
- [ ] Category: Costume Contest. Re-read that category's judging text; show the haunting interface early in the video.
- [ ] Category decision (owner, D13, 17 Nov 2026, `docs/decisions.md`): Tatsuniya enters the Costume Contest ("a haunting user interface that's polished and unforgettable"). A project may win ONE Overall or ONE Category prize plus any number of Bonus prizes; one person may submit multiple distinct projects (Official Rules, "Multiple Submissions"). Re-read both rules on the live page and report any difference.

## Repository
- [ ] Public GitHub repository with the MIT `LICENSE` at the root that the platform detects.
- [ ] `.kiro/` is committed and not ignored: `git check-ignore -v .kiro/steering/product-and-scope.md` prints nothing. Hook logs `blocks.jsonl` and `sessions.jsonl` are kept as evidence.
- [ ] No secrets in the tree or history (`git log -p` search for keys); no `.env` committed; MCP config holds only `${ENV}` references.
- [ ] `node .kiro/hooks/tests/run.mjs`, `node scripts/kiro-ready.mjs` and `node scripts/traceability.mjs --check` all pass, output pasted.
- [ ] Sources, licences and labels: source credit lines on screen, "Modern Boko draft" where review is open, voice labelled human or synthetic, plates labelled AI-assisted.

## Working project (judges may only read the text and watch the video; show these there too)
- [ ] A public URL that loads over HTTPS, installs as a PWA and works offline after the first visit, up until at least 29 Jan 2027 (run `a11y-perf-auditor` and the `deploy` skill's smoke check). The host is an open owner decision.
- [ ] `/judges` opens without sign-in and leads through the 90-second path; all seven launch tales playable (stretch tales shown as "Coming", never counted; the copy says "seven tales, with more to come"); Seven Stones works and is skippable; Gentle and Reduced Motion work.
- [ ] Each shipped tale: `tale-eval` rows PASS or named UNVERIFIED; a named Hausa reviewer recorded, or the tale says "Modern Boko draft".
- [ ] Reader JS at most 200 KB gzipped; no request leaves the origin.

## Video and write-up
- [ ] Demo video under 3 minutes, public on YouTube or Vimeo, showing the product working.
- [ ] Kiro write-up from evidence (`kiro-writeup` skill, `docs/kiro-writeup.md`); every sentence has evidence in the repo. Hooks, workflows and powers are described as run only where a log or output shows it.
- [ ] Testing instructions for the private Devpost field written (URL, what to open, how to reach `/judges`).
- [ ] Kiro credits requested before 1 Dec, 12:00 pm PT (the owner does this).

## Optional bonus prizes: the Bonus plan (D13; check the current wording and numbers on the rules page first)
- [ ] Blog (2,000 credits, 100 winners): post on a third-party platform, written during the Submission Period, built from `docs/devlog.md`.
- [ ] Social Blitz: public post whose first words are `#KiroweenHackathon26`.
- [ ] Best Demo: the demo video under 3 minutes, haunting interface in the first seconds, no copyrighted music.
- [ ] Do not enter Tatsuniya for Best Startup.
(The credit figures are the owner's statement; verify them on the rules page.)
