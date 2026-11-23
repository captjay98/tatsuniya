# Deploy runbook (DEPLOY-R8)

Status: written, never run. No deploy has happened; the owner decides when.

## Release (owner only, after the go-ahead in the current session)
1. In your own shell, with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set (names only; values never go in the repo or a log).
2. `bin/deploy --yes-owner-approved --dry-run` prints the plan and runs nothing. Read it.
3. `bin/deploy --yes-owner-approved` runs `npm run verify`, `npm run build`, `npx wrangler deploy`, then the smoke check if `DEPLOY_URL` is set.
4. Without the flag, `bin/deploy` exits 2 and changes nothing. The script never runs `wrangler login`.
5. Run `node scripts/smoke-url.mjs <url>` (three viewports: no off-origin request, no failed request, no console error). Run `node scripts/check-headers.mjs <url>` too.
6. Add a dated entry to `docs/deploy-log.md`: URL, target, free-tier limits (from `docs/hosting-options.md`), smoke output. Take the date from `date`.

## Rollback (DEPLOY-R8.4)
1. `npx wrangler rollback` returns the Worker and its static assets to the previous version. Name a version id to pick one: `npx wrangler rollback <version-id>`.
2. Re-run `node scripts/smoke-url.mjs <url>` against the public URL.
3. Write the rollback, its reason and the smoke result in `docs/deploy-log.md`.
4. D1 data is not rolled back by this. A schema change needs its own reversing migration in `migrations/`, applied by the owner.

## Weekly check until 29 Jan 2027 (DEPLOY-R8.5)
Run the smoke check against the public URL and add a dated line to `docs/deploy-log.md`.
