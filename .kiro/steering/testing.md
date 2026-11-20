---
inclusion: auto
name: testing
description: Use when writing or running tests, property tests, fixtures, the verify gate, Vitest or Playwright checks, or when a task asks how it is proved.
---
# Testing

- Red first: write the failing test, watch it fail, then implement. Paste the failure and the pass in your report. Never loosen a test to go green and never skip or delete one.
- Every task in `.kiro/specs/*/tasks.md` names its test and the requirement ids it satisfies. A task is ticked only after that test is green and the gate passes (the `tick-gate` hook enforces the tick).
- Properties in each spec's `design.md` (ids like `CORP-P6`) become property tests. Use a seeded generator that prints its seed on failure; pin a library only if it supports the pinned Node version.
- Corpus tests use the real golden transcripts: the join rule (beats joined equals the golden text), the `haSha256` rule (SHA-256 of `beats.map(b => b.ha.trim()).join("\n")`) and "no audio path of another tale".
- Browser checks (Playwright at 360x800 and 1440x900): no console errors, no request that leaves the origin, no horizontal scroll, every control at least 44x44, text at least 12 px, reduced motion by media query and by the in-app switch, offline after the first visit. Hook fixtures cover the static versions of these rules.
- Hook rules have one runner: `node .kiro/hooks/tests/run.mjs`. Each rule has a violating and a compliant fixture, run for every write tool name. A hook test passing is not proof that the hook fires inside Kiro (see `honesty`).
- Static readiness: `node scripts/kiro-ready.mjs` (add `--live` only when asked: it spends credits).
- Traceability: `node scripts/traceability.mjs --check` exits 0 only when `docs/traceability.md` matches the specs.
- The full gate (`npm run verify`, planned in `TATSU 2.1`) will chain verify-tales, hook tests, types, tests and the bundle budget. Until it exists, say which of those you ran.
- Fixtures contain fake secrets and violating text on purpose; they are owner-only (`protect-kiro`).
