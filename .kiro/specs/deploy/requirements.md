# Requirements: Deploy (target-agnostic)

Ids: `DEPLOY-R<n>`, criteria `DEPLOY-R<n>.<m>`. Source: `docs/build-plan.md` R10, R6.3 and R9.3 (server functions), design §1, §5.1, Groups 2B and 9; `.kiro/steering/start-on-cloudflare.md`; `docs/framework-pins.md`, `docs/hosting-options.md`, `docs/decisions.md` D3, D12, D14. Where the build plan and this file differ, this file wins (`docs/spec-issues.md`).

## Introduction

This spec scaffolds the TanStack Start app and ships it to a public HTTPS URL for judges, at near-zero cost, until at least 29 Jan 2027. **The host is decided** (owner decision D12, 17 Nov 2026, `docs/hosting-options.md`): Cloudflare Workers with static assets and D1. The hosting open point is closed. The requirements stay written against the small deploy-target interface (`docs/interfaces.md` section 13) with Cloudflare as its one implementation and the fake target for tests; the AWS option stays a recorded comparison, not a plan, and there is no DEPLOY-R4A. The work is local first (D14): there is no remote repository yet, the scaffold is built on the owner's machine and nothing is published until the owner says so (DEPLOY-R9).

## Glossary

- **Target**: a host implementation of the deploy-target interface.
- **Shell routes**: the prerendered pages. **Reader route**: client-only.
- **Server function**: `submitWaitlist` or `submitMistakeReport`.
- **Pin**: an exact version with the date it was checked.

## Requirements

### DEPLOY-R1: Offline zero-error guarantee

_User story: As a judge opening the mock from disk or the app over HTTPS, I want no broken module, no external request, no console error, so that nothing looks unfinished._

1. WHEN `mocks/theater/index.html` is opened over `file://`, or the built app is served by `vite preview` at `http://127.0.0.1`, at 360x800, 390x844 and 1440x900 THEN THE SYSTEM SHALL produce zero console errors, zero failed requests and zero external requests.
2. THE SYSTEM SHALL have no request to `fonts.googleapis.com` or `fonts.gstatic.com`.
3. THE SYSTEM SHALL repeat the same check against the deployed URL after each deploy.

### DEPLOY-R2: Reproducible build and verification

_User story: As a maintainer, I want one build recipe that anyone can run, so that a deploy is never a mystery._

1. WHEN `npm run verify` is run THEN THE SYSTEM SHALL run the gate of TATSU-R5.1, the type check, the unit tests and the e2e tests, and exit non-zero if any fails.
2. THE SYSTEM SHALL pin the Node version and every dependency exactly (no `^` or `~`) and keep a lock file.
3. THE SYSTEM SHALL build with one command and produce a static output directory and a server bundle.
4. THE SYSTEM SHALL NOT include a secret in the repository, the build output or a log line.

### DEPLOY-R3: Target-agnostic deploy contract

_User story: As the owner, I want to switch host without rewriting the app, so that cost and credits can decide._

1. THE SYSTEM SHALL confine host-specific code to one `src/server/target/<name>.ts` module and one config file, behind the interface of `docs/interfaces.md` section 13 (static assets, `store.insert`, `limiter.check`, `env`).
2. THE SYSTEM SHALL provide a fake target for tests.
3. THE SYSTEM SHALL document for Cloudflare, and for each option compared, the free-tier limits that matter (requests, bandwidth, storage), with the check date and a source link, in `docs/hosting-options.md`.
4. THE SYSTEM SHALL serve static assets with long-lived immutable caching for hashed files and revalidation for `index.json`, `sw.js`, the manifest and the HTML.
5. THE SYSTEM SHALL serve `sw.js` from the site root with `Service-Worker-Allowed: /` and `Cache-Control: no-cache`.
6. THE SYSTEM SHALL serve every response over HTTPS with HSTS and a content security policy of `default-src 'self'` plus the narrow additions the app proves it needs.

### DEPLOY-R4: Cloudflare Workers target (chosen)

_User story: As the owner, having chosen Cloudflare Workers with static assets and D1 (D12), I want a committed config and a single deploy command, so that the deploy is repeatable._

1. THE SYSTEM SHALL deploy with `wrangler deploy` to Cloudflare Workers with static assets and a D1 binding from a committed `wrangler.jsonc` with a pinned `compatibility_date` and no secrets.
2. THE SYSTEM SHALL serve the app on a subdomain of the owner's portfolio domain through a Workers custom domain (`routes: [{ pattern, custom_domain: true }]`).
3. THE SYSTEM SHALL apply D1 migrations with `wrangler d1 migrations apply` before the deploy that needs them.
4. THE SYSTEM SHALL implement `limiter.check` with the `WRITE_LIMITER` rate-limit binding keyed on `cf-connecting-ip`.
5. THE SYSTEM SHALL run `wrangler types` and commit the generated types.

### DEPLOY-R5: Directory routes

_User story: As a maintainer, I want one folder per URL segment, so that routes are easy to find._

1. THE SYSTEM SHALL use TanStack Router file-based directory routes (one folder per URL segment, `index.tsx` for the page, `route.tsx` for a layout).
2. THE SYSTEM SHALL contain no flat dot-named route file such as `tales.$slug.read.tsx`.
3. THE SYSTEM SHALL provide exactly the routes of `docs/interfaces.md` section 6, with the rendering mode of each (prerendered or client-only).
4. THE SYSTEM SHALL prerender the shell routes and every tale landing page, and mark the reader route client-only.

### DEPLOY-R6: Scaffold and pins

_User story: As a maintainer, I want the scaffold built from verified current versions, so that the build does not break on a stale API._

1. THE SYSTEM SHALL re-check every version in `docs/framework-pins.md` against the npm registry on the day of scaffolding and SHALL scaffold `package.json` with those exact versions, recording the check date.
2. THE SYSTEM SHALL use a stable release of TanStack Start (`@tanstack/react-start`), not a pre-release tag, unless the owner decides otherwise and records why.
3. THE SYSTEM SHALL serve a blank root route in `vite dev` with zero console errors before any feature is added.
4. THE SYSTEM SHALL fail the build if a dependency uses a range, and SHALL fail the check if a pin is older than 30 days without a recorded re-check.

### DEPLOY-R7: The two server functions

_User story: As a visitor, I want my waitlist or mistake report stored safely and nothing else collected, so that I can trust the forms._

1. THE SYSTEM SHALL provide exactly two server functions, `submitWaitlist` and `submitMistakeReport`, and no other network write.
2. THE SYSTEM SHALL validate every input with Zod (`.validator(schema)`), reject unknown keys and over-length fields, and answer 400 with a body of `{ error: "invalid", fields }`.
3. THE SYSTEM SHALL rate-limit each function per client address and answer 429 with `{ error: "rate_limited" }` and a `Retry-After` header.
4. THE SYSTEM SHALL insert one row per accepted request with a prepared statement and answer 200 with `{ ok: true }`.
5. THE SYSTEM SHALL create the tables `waitlist` and `mistake_reports` by the migration `migrations/0001_waitlist_reports.sql` and use no other table.
6. THE SYSTEM SHALL store no client address, cookie or user agent, and SHALL log no request body.
7. THE SYSTEM SHALL never run a server function while reading a tale, except `submitMistakeReport`, and only when the reader taps Send on the report sheet (or retries a report already kept on the device after that tap) (D40, owner-confirmed 25 Nov 2026). No background, automatic or waitlist server call runs while reading.

### DEPLOY-R8: Release and verification

_User story: As the owner, I want a live deploy only when I say so and a record that it works, so that nothing surprising goes public._

1. THE SYSTEM SHALL deploy to a live environment only after the owner's explicit go-ahead in the current session.
2. WHEN a deploy finishes THEN THE SYSTEM SHALL run the DEPLOY-R1 checks against the deployed URL and record the result with the date in `docs/deploy-log.md`.
3. THE SYSTEM SHALL record the public URL, the target, the free-tier limits and the cost expected until 29 Jan 2027.
4. THE SYSTEM SHALL provide a documented rollback to the previous deployment.
5. THE SYSTEM SHALL keep the URL working until at least 29 Jan 2027 and record a dated check at least weekly until then.

### DEPLOY-R9: Order of work, local first

_User story: As the owner, I want the hook patch applied first, then a local scaffold, then everything else, so that the hooks guard real code and nothing is published early (decisions D5, D14)._

1. THE SYSTEM SHALL start the build with two gates in this order: the owner applies `docs/hook-patches.md` (task FRIGHT 0.1, or records that it is deferred), then the local scaffold of this spec (tasks 1.1 to 1.3: `package.json`, `vite.config.ts` and the blank root route with the stable `@tanstack/react-start` per `docs/framework-pins.md`), and SHALL start no other spec's build task before the scaffold task 1.2 is ticked.
2. THE SYSTEM SHALL create no remote repository, push nothing and make no deploy before the owner's go-ahead (DEPLOY-R8.1); the scaffold, the gate and all tests run locally.
3. THE SYSTEM SHALL record the order in `docs/build-plan.md` ("Task order") and at the top of each spec's `tasks.md`, so that no agent starts on a later task by reading one spec alone.
4. THE SYSTEM SHALL record, on the scaffold day, the registry check of every pin (DEPLOY-R6.1) and the choice between the steering's consistent Cloudflare pair and the newer one in `docs/framework-pins.md`.

### DEPLOY-R10: Pack assets are served correctly

_User story: As a reader opening a heavy tale, I want plates, clips, atlases and audio to arrive fast, cached and in the right type, so that the animation allowance of decision D4 costs nothing extra._

1. THE SYSTEM SHALL serve `.webm`, `.avif`, `.webp`, `.opus` and `.wasm`-free shader modules with the correct `Content-Type`, with `Accept-Ranges: bytes` for video and audio so that a clip can start before it is fully fetched.
2. THE SYSTEM SHALL serve hashed pack files with long-lived immutable caching and `packs.json` and the tale JSON with revalidation, so that a changed plate or clip is fetched once.
3. THE SYSTEM SHALL keep every static file at or under the host's per-file limit (25 MiB per file on Cloudflare, with the source and date in `docs/hosting-options.md`) and SHALL fail the build if a pack file or the file count exceeds the host's recorded limit, in addition to the configured pack budget of CORP-R9.
4. THE SYSTEM SHALL extend the content security policy only by what the app proves it needs (`media-src 'self'`, `img-src 'self' data: blob:`, `worker-src 'self'`) and SHALL allow no `unsafe-eval`, so that shader code ships as a module and not as evaluated text.
5. THE SYSTEM SHALL repeat the DEPLOY-R1 zero-error and no-external-request checks with a tale pack downloaded and a clip played, against the deployed URL.
