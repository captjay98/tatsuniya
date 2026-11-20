---
name: "tale-eval"
description: "Evaluate one compiled tale end to end (data, provenance, fright, accessibility, offline, budget) and report PASS, FAIL or UNVERIFIED per row with evidence. Use after the tale-auditor passes and before a tale is shown as complete or the submission is checked."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Tale evaluation

Run by someone other than the compiler. Every row ends `PASS`, `FAIL` or `UNVERIFIED` with the command and its output, a file path or a screenshot path. A check that cannot run because something does not exist yet is `UNVERIFIED` with the reason.

| Row | Check | How |
|---|---|---|
| Data | schema v2 valid; golden join equal; `ha` same words as print; beats numbered from 1; `dread.length` equals beats | `node scripts/verify-tales.mjs <id>` |
| Provenance | every beat has `sourcePage`; `proofread` record per beat; `haSha256` matches; no `complete` without `review.by`; no foreign audio path | verify-tales plus `tale-auditor` |
| Labels | "Modern Boko draft" while review is open; plates AI-assisted; voice labelled human or synthetic | read the tale page and `docs/ui/screens.md` |
| Fright | scare events inside the tale's dread budget (old one-shock hook rule until the owner runs `scripts/owner-apply-patches.sh --apply`); `silenceBefore` in any run above 0.7; gentle and reduced motion remove timers, creeping and flash; Seven Stones skippable; content notes shown | hooks `fright-budget`, `silence-check`, `reduced-motion-fallback` plus Playwright |
| Staging | `baby-witch-town`: no drawn violence in briefs, plates or hotspots | brief and plate review |
| Layout | 360x800 no horizontal scroll; controls at least 44 px; text at least 12 px; WCAG AA contrast | `a11y-perf-auditor` |
| Offline | after the first visit and with the network blocked: the tale reads, no console error, no request leaves the origin | Playwright |
| Budget | reader JS at most 200 KB gzipped; pack at most 5 MB; scan at most 140 KB; beat audio at most 100 KB | `node scripts/bundle-budget.mjs` |
| Contract | every id and token in `contract/stage-contract.json` present; tokens defined once | `a11y-perf-auditor` |
| Native review | a named Hausa reader signed | `review.by`, `review.date`; otherwise `UNVERIFIED` |

Report: a table, then a one-line verdict: `READY`, `NOT READY` or `NOT RUN`. Do not edit the tale; send findings to the engineer. Save screenshots under `docs/evidence/ui/`.
