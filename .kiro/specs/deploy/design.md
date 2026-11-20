# Design: Deploy (target-agnostic)

Implements `requirements.md` (DEPLOY-R1 to DEPLOY-R8). Cites TATSU-R1, TATSU-R5, LIB-R5, JUDGE-R3, PACK-R5, `docs/spec-issues.md` TATSU-SI-12, SI-13, SI-20, `docs/hosting-options.md`, `docs/framework-pins.md`, `docs/decisions.md` D3, D5, D12, D14, CORP-R9, CORP-R10, LIB-R8.

## Overview

The deployable is two things: a static directory (shell HTML, hashed assets, tale data, art, audio, scans, `sw.js`, manifest) and a tiny server handler for two POST routes. Only the second needs a runtime. The host is decided (D12: Cloudflare Workers with static assets and D1); the interface below is kept so the fake target works in tests and so a change of host would still touch one file. Static assets cost no Worker request, so the larger packs of decision D3 and the clips of decision D4 cost bandwidth the host does not bill. Everything else is identical, so the app talks to the host through one interface and the host choice is a config choice.

## Architecture

```mermaid
flowchart TD
  BUILD[npm run build] --> STATIC[dist/client: static assets]
  BUILD --> SERVER[dist/server: handlers]
  SERVER --> IFACE{DeployTarget interface}
  IFACE --> CF[target/cloudflare.ts: D1 + WRITE_LIMITER]
  IFACE -. comparison only, not planned .-> AWS[target/aws.ts: not built]
  IFACE --> FAKE[target/fake.ts: tests]
  STATIC --> HOST[(host: static + CDN)]
```

## Components

- **`src/server/waitlist.ts`, `mistake-report.ts`**: parse with the shared Zod schema, call `limiter.check(key)` then `store.insert(table, row)`.
- **`src/server/target/*.ts`**: `store`, `limiter`, `env`; the only place a host API is named.
- **`scripts/check-pins.mjs`**: fails on a range or a stale pin record.
- **`scripts/check-headers.mjs`**: fetches a URL and checks cache, HSTS and CSP headers; used locally and against the deployed URL.
- **`scripts/smoke-url.mjs`**: Playwright run of the DEPLOY-R1 checks against any base URL.
- **`bin/deploy`**: refuses to run without `--yes-owner-approved` and prints the target, the URL and the migration list first.

## Data models

D1 or equivalent tables: `waitlist(email, tier, institution, created_at)`, `mistake_reports(tale, beat, source_page, type, note, created_at)`. Request and response bodies: `docs/interfaces.md` section 6. Target interface: section 13.

## Correctness properties

- **P1: No external request in any build.** For the built static output and for `vite preview` at the three viewports, the set of requested origins is exactly the page origin, there are zero failed requests and zero console errors; the guard also covers `file://` for the mock. Validates: DEPLOY-R1.1, DEPLOY-R1.2, DEPLOY-R1.3.
- **P2: Verify is the gate.** `npm run verify` runs every command of TATSU-R5.1 plus the type check and tests, and its exit code is non-zero if any stubbed command fails. Validates: DEPLOY-R2.1.
- **P3: Pins are exact and fresh.** For any `package.json`, every version string matches `^\d+\.\d+\.\d+(-[\w.]+)?$`, the engines Node is exact, a lock file exists, and a pin record older than 30 days fails. Validates: DEPLOY-R2.2, DEPLOY-R6.1, DEPLOY-R6.4.
- **P4: Build is one command; no secret leaks.** The build produces both outputs, and a scan of the repository, the outputs and the build log finds no string matching the secret patterns (keys, tokens, `.env` contents). Validates: DEPLOY-R2.3, DEPLOY-R2.4.
- **P5: Host code is confined.** No file outside `src/server/target/` and the one config file names a host API (`env.DB`, `wrangler`, `aws-sdk`), and the same handler tests pass against the fake and the real target's local emulation. Validates: DEPLOY-R3.1, DEPLOY-R3.2.
- **P6: Caching and security headers.** For each class of URL (hashed asset, `index.json`, `sw.js`, manifest, HTML), `check-headers` finds the required `Cache-Control`; `sw.js` has `Service-Worker-Allowed: /`; HSTS and the CSP are present. Validates: DEPLOY-R3.4, DEPLOY-R3.5, DEPLOY-R3.6.
- **P7: Hosting facts are dated.** `docs/hosting-options.md` has, for every listed target, a check date and a source link next to each limit. Validates: DEPLOY-R3.3.
- **P8: Cloudflare config is complete.** `wrangler.jsonc` has a pinned `compatibility_date`, the D1 and limiter bindings, the custom-domain route, no secret, and the migrations apply to an empty local D1 without error. Validates: DEPLOY-R4.1, DEPLOY-R4.2, DEPLOY-R4.3, DEPLOY-R4.4, DEPLOY-R4.5.
- **P9: Routes are directory routes.** No file under `src/routes/` has a dot in its basename other than its extension and `__root`, and the generated route tree equals the table in `docs/interfaces.md` section 6 with the right render mode. Validates: DEPLOY-R5.1, DEPLOY-R5.2, DEPLOY-R5.3, DEPLOY-R5.4.
- **P10: Scaffold is stable and empty-safe.** The scaffold serves a blank root route with zero console errors and uses a non-pre-release `@tanstack/react-start`. Validates: DEPLOY-R6.2, DEPLOY-R6.3.
- **P11: Inputs are validated exactly.** For any generated body, a valid body returns 200 and inserts one row; any body with an unknown key, a missing key, a wrong type or an over-length field returns 400 and inserts nothing. Validates: DEPLOY-R7.2, DEPLOY-R7.4.
- **P12: Rate limiting is per key.** For any request sequence from two keys, the limit applies independently per key, the over-limit response is 429 with `Retry-After` and inserts nothing. Validates: DEPLOY-R7.3.
- **P13: Only two writes; nothing personal.** The server exposes exactly two POST handlers, the rows contain no address, cookie or user agent, no log line contains a request body, and reading a tale triggers no server call. Validates: DEPLOY-R7.1, DEPLOY-R7.5, DEPLOY-R7.6, DEPLOY-R7.7.
- **P14: No live deploy without approval.** `bin/deploy` without the approval flag exits 2 and changes nothing; with it, it prints the plan first. Validates: DEPLOY-R8.1.
- **P15: Post-deploy proof is recorded.** After a deploy the smoke check runs against the URL and `docs/deploy-log.md` gains a dated entry containing the result, the URL, the target and the limits; a rollback procedure exists. Validates: DEPLOY-R8.2, DEPLOY-R8.3, DEPLOY-R8.4, DEPLOY-R8.5.
- **P16: The order is gated.** With `FRIGHT 0.1` unrecorded or `DEPLOY 1.2` unticked, a task of any other spec is refused by the task-order check; the scaffold needs no remote and the gate makes no network write. Validates: DEPLOY-R9.1, DEPLOY-R9.2, DEPLOY-R9.3.
- **P17: Pins are recorded on the scaffold day.** `docs/framework-pins.md` carries a check date equal to or after the scaffold date and the pair choice. Validates: DEPLOY-R9.4.
- **P18: Pack assets are served with the right headers.** For a clip, an atlas, a plate and an audio file, `check-headers` finds the correct type, `Accept-Ranges` for video and audio, immutable caching for hashed files and revalidation for `packs.json`; the CSP contains the three narrow additions and no `unsafe-eval`. Validates: DEPLOY-R10.1, DEPLOY-R10.2, DEPLOY-R10.4.
- **P19: Host limits are checked.** For a pack file over the recorded per-file limit or a file count over the recorded cap, the build fails naming the file and the limit; a file within it passes. Validates: DEPLOY-R10.3.
- **P20: A heavy tale stays clean.** With a tale pack downloaded and a clip played, the page has zero console errors, zero failed requests and no external origin. Validates: DEPLOY-R10.5.

## Error handling

- Handlers never return a stack trace; an unexpected error is 500 with `{ error: "server" }` and a log line with no body.
- A migration failure stops the deploy before the bundle is published.
- If the limiter is unavailable the handler fails closed with 429, not open.

## Testing strategy

Handlers are property-tested against the fake target. The real target is tested in its local emulator (Miniflare with local D1 for Cloudflare). `scripts/check-headers.mjs` and `scripts/smoke-url.mjs` are tested against a local server. The live checks are recorded result files, never claimed as passing before they run.
