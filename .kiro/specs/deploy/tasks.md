# Implementation Plan: Deploy (target-agnostic)

Implements `requirements.md` (DEPLOY-R1 to DEPLOY-R8) per `design.md` (properties DEPLOY-P1 to DEPLOY-P20). Conventions: red first; a task is ticked only after its test is green and the gate passes. Maps `docs/build-plan.md` Groups 2B and 9. **Host decided** (D12, 17 Nov 2026): Cloudflare Workers with static assets and D1; the open point is closed. **Order (D5, D14):** the owner applies `docs/hook-patches.md` first (FRIGHT 0.1), then section 1 of this file is the local scaffold and runs before any task of any other spec; no remote repository exists yet and task 5.3 needs the owner's go-ahead.

## 1. Scaffold and pins

- [x] 1.1 Re-check the versions of `docs/framework-pins.md` against the registry and record the date; then test and implement `scripts/check-pins.mjs`.
  - _Requirements: DEPLOY-R6.1, DEPLOY-R6.4, DEPLOY-R2.2_
  - _Properties: DEPLOY-P3_
  - _Test: `scripts/tests/check-pins.test.mjs`_
- [x] 1.2 Scaffold `package.json`, `vite.config.ts` and the blank root route with the stable `@tanstack/react-start`; `vite dev` serves with zero console errors. (The owner's approval to create `package.json` is recorded first; the work is local, with no remote repository, DEPLOY-R9.)
  - _Requirements: DEPLOY-R6.2, DEPLOY-R6.3, DEPLOY-R2.3, DEPLOY-R2.4_
  - _Properties: DEPLOY-P10, DEPLOY-P4_
  - _Test: `tests/e2e/scaffold-blank.spec.ts`, `scripts/tests/no-secrets.test.mjs`_
- [x] 1.3 Define `npm run verify` as the gate plus type check and tests.
  - _Requirements: DEPLOY-R2.1_
  - _Properties: DEPLOY-P2_
  - _Test: `scripts/tests/verify-script.test.mjs`_
- [x] 1.4 Test then implement the task-order check: a task of another spec is refused while FRIGHT 0.1 is unrecorded or DEPLOY 1.2 is unticked, and the scaffold makes no network write or remote.
  - _Requirements: DEPLOY-R9.1, DEPLOY-R9.2, DEPLOY-R9.3_
  - _Properties: DEPLOY-P16_
  - _Test: `scripts/tests/task-order.test.mjs`_
- [x] 1.5 On the scaffold day record the registry check of every pin and the Cloudflare pair chosen in `docs/framework-pins.md`.
  - _Requirements: DEPLOY-R9.4_
  - _Properties: DEPLOY-P17_
  - _Test: `scripts/tests/check-pins.test.mjs`_

## 2. Routes

- [x] 2.1 Create the directory route tree of `docs/interfaces.md` section 6 with the render modes, and test the tree and the no-dot rule.
  - _Requirements: DEPLOY-R5.1, DEPLOY-R5.2, DEPLOY-R5.3, DEPLOY-R5.4_
  - _Properties: DEPLOY-P9_
  - _Test: `scripts/tests/routes.test.mjs`_

## 3. Server functions and target interface

- [x] 3.1 Test then implement the `DeployTarget` interface, the fake target and the host-code confinement check.
  - _Requirements: DEPLOY-R3.1, DEPLOY-R3.2_
  - _Properties: DEPLOY-P5_
  - _Test: `tests/unit/TargetConfinementTest.ts`_
- [x] 3.2 Test then implement `submitWaitlist` and `submitMistakeReport` (Zod, 400, 200, one row).
  - _Requirements: DEPLOY-R7.1, DEPLOY-R7.2, DEPLOY-R7.4, DEPLOY-R7.7_
  - _Properties: DEPLOY-P11, DEPLOY-P13_
  - _Test: `tests/property/ServerInputPropertyTest.ts`_
- [x] 3.3 Test then implement the rate limit per key with 429, `Retry-After`, fail-closed.
  - _Requirements: DEPLOY-R7.3_
  - _Properties: DEPLOY-P12_
  - _Test: `tests/property/RateLimitPropertyTest.ts`_
- [x] 3.4 Add `migrations/0001_waitlist_reports.sql` and the check that no address, cookie, user agent or request body is stored or logged.
  - _Requirements: DEPLOY-R7.5, DEPLOY-R7.6_
  - _Properties: DEPLOY-P13_
  - _Test: `tests/unit/NoPersonalDataTest.ts`_

## 4. Hosting

- [x] 4.1 Record the dated free-tier limits for each option in `docs/hosting-options.md` (the host decision, Cloudflare, is already recorded as D12) and the per-file and file-count limits that DEPLOY-R10.3 checks.
  - _Requirements: DEPLOY-R3.3_
  - _Properties: DEPLOY-P7_
  - _Test: `scripts/tests/hosting-facts.test.mjs`_
- [x] 4.2 Test then implement `scripts/check-headers.mjs` and the cache, service-worker and security headers for the chosen target.
  - _Requirements: DEPLOY-R3.4, DEPLOY-R3.5, DEPLOY-R3.6_
  - _Properties: DEPLOY-P6_
  - _Test: `scripts/tests/check-headers.test.mjs`_
- [x] 4.3 Add `wrangler.jsonc`, the D1 and limiter bindings, the custom domain and `wrangler types`, and test that the migration applies locally.
  - _Requirements: DEPLOY-R4.1, DEPLOY-R4.2, DEPLOY-R4.3, DEPLOY-R4.4, DEPLOY-R4.5_
  - _Properties: DEPLOY-P8_
  - _Test: `scripts/tests/wrangler-config.test.mjs`_

- [x] 4.4 Test then implement the pack-asset headers and limits: type, `Accept-Ranges`, immutable caching, the narrow CSP additions with no `unsafe-eval`, and the per-file and file-count limit check.
  - _Requirements: DEPLOY-R10.1, DEPLOY-R10.2, DEPLOY-R10.3, DEPLOY-R10.4_
  - _Properties: DEPLOY-P18, DEPLOY-P19_
  - _Test: `scripts/tests/check-headers.test.mjs`, `scripts/tests/host-limits.test.mjs`_

## 5. Verification and release

- [x] 5.1 Add the offline zero-error and no-external-request e2e at the three viewports, for the mock over `file://` and for `vite preview`.
  - _Requirements: DEPLOY-R1.1, DEPLOY-R1.2_
  - _Properties: DEPLOY-P1_
  - _Test: `tests/e2e/zero-errors.spec.ts`_
- [x] 5.2 Add `scripts/smoke-url.mjs` and `bin/deploy` with the approval flag, the printed plan and the rollback note.
  - _Requirements: DEPLOY-R1.3, DEPLOY-R8.1, DEPLOY-R8.4_
  - _Properties: DEPLOY-P14_
  - _Test: `scripts/tests/deploy-guard.test.mjs`_
- [ ] 5.3 Deploy after the owner's go-ahead, run the smoke check against the URL and record it.
  - _Requirements: DEPLOY-R8.1, DEPLOY-R8.2, DEPLOY-R8.3, DEPLOY-R1.3_
  - _Properties: DEPLOY-P15_
  - _Test: result file `docs/deploy-log.md` (dated entry with URL, target, limits and smoke output)_
- [ ] 5.4 Check the public URL weekly until 29 Jan 2027.
  - _Requirements: DEPLOY-R8.5_
  - _Test: result file `docs/deploy-log.md` (dated weekly checks)_
- [ ] 5.5 Add the heavy-tale zero-error check: pack downloaded, clip played, no console error, no failed or external request, locally and then against the deployed URL.
  - _Requirements: DEPLOY-R10.5_
  - _Properties: DEPLOY-P20_
  - _Test: `tests/e2e/heavy-tale-zero-errors.spec.ts`_
