---
name: deploy
description: Deploy Tatsuniya to the owner's chosen host and verify the live URL (headers, offline, smoke, budget). Use only after the owner has picked the host and said to deploy; never to start a deploy on your own.
---
# Deploy and verify

The host is an open owner decision (`docs/decisions.md`). Cloudflare Workers with static assets is the working plan (`start-on-cloudflare`); AWS (S3 + CloudFront + Lambda) is an unbuilt alternative (`start-on-aws`). The deploy spec (`.kiro/specs/deploy/`) is target-agnostic; the `DeployTarget` shape is in `docs/interfaces.md` section 13.

Before anything
1. The owner has said which host and said "deploy". Without that, stop. Production changes and secrets are theirs.
2. The gate is green: `npm run verify` (once it exists), `node .kiro/hooks/tests/run.mjs`, `node scripts/bundle-budget.mjs`, `node scripts/kiro-ready.mjs`. Paste the output.
3. Pins: `node scripts/check-pins.mjs` (planned, DEPLOY 1.1); versions exact, no `^` or `~`.
4. Secrets only in the host's secret store or the deploy shell (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `SPITCH_API_KEY` is not a deploy variable). Never in the repo, the config or the log. Do not read `.env`.

Deploy
5. Preview or dry run first when the host offers it. Build with the exact commands of the spec.
6. Release only with `bin/deploy --yes-owner-approved` (planned, DEPLOY 5.2), after the owner's go-ahead. Do not run `wrangler deploy` or an AWS deploy by hand to get past a missing script.
7. Cloudflare custom domain: the `routes` entry with `custom_domain: true` creates the record; do not create a CNAME by hand.

Verify the live URL
8. `node scripts/check-headers.mjs <url>`: hashed assets immutable; `index.json`, `sw.js`, manifest and HTML revalidated.
9. `node scripts/smoke-url.mjs <url>` (needs Playwright): loads, installs, works offline after the first visit, no request leaves the origin, `/judges` opens without sign-in.
10. Append the result to `docs/deploy-log.md` with the date from `date` and the output as printed. Judges need the URL working until at least 29 Jan 2027: write down who watches it.

Report plainly what was not verified (for example a host free-tier limit that was read from a secondary source). Never say "deployed" without the URL and the smoke output.
