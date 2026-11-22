# Hosting options and free-tier limits

Decision D12 (17 Nov 2026, `docs/decisions.md`): Cloudflare Workers with static assets and D1. Other options are a recorded comparison only. Every limit row carries the date it was checked and a source link. A row I could not check says `unverified` in both cells, and no figure in it is to be relied on (honesty rule: no invented limits). Checked by the engineer on 2026-11-22 against the Cloudflare documentation search; limits change, so re-check before a deploy (`DEPLOY 5.3`).

`scripts/lib/host-limits.mjs` holds the per-file and file-count figures that `DEPLOY-R10.3` checks at build time. `scripts/tests/hosting-facts.test.mjs` fails if they stop matching the rows below.

## Cloudflare Workers

| Limit | Value | Checked | Source |
| --- | --- | --- | --- |
| Worker requests (Workers Free) | 100,000 per day, resets 00:00 UTC; over it returns Error 1027 | 2026-11-22 | https://developers.cloudflare.com/workers/platform/limits/ |
| Static asset bandwidth | unverified (no figure found in the pages read; treat as not capped only after the owner checks) | unverified | unverified |
| D1 storage (Workers Free) | 5 GB total, 10 databases | 2026-11-22 | https://developers.cloudflare.com/d1/platform/pricing/ |
| D1 rows read (Workers Free) | 5 million per day | 2026-11-22 | https://developers.cloudflare.com/d1/platform/pricing/ |
| D1 rows written (Workers Free) | 100,000 per day | 2026-11-22 | https://developers.cloudflare.com/d1/platform/pricing/ |
| Static asset per-file size | 25 MiB (Free and Paid) | 2026-11-22 | https://developers.cloudflare.com/workers/platform/limits/ |
| Static asset file count per Worker version | 20,000 on Workers Free (100,000 on Paid, Wrangler 4.34.0 or higher) | 2026-11-22 | https://developers.cloudflare.com/changelog/post/2025-09-02-increased-static-asset-limits/ |
| Worker size (uncompressed) | 64 MiB | 2026-11-22 | https://developers.cloudflare.com/workers/platform/limits/ |
| `_headers` rules | 100 rules, 2,000 characters per line | 2026-11-22 | https://developers.cloudflare.com/workers/platform/limits/ |
| Incoming request body (Free zone) | 100 MB, which is why the app caps server-function bodies itself (`src/server/bodyLimit.ts`) | 2026-11-22 | https://developers.cloudflare.com/workers/platform/limits/ |

## AWS (S3, CloudFront, Lambda, DynamoDB)

Comparison only, not built and not planned. No figure below was checked.

| Limit | Value | Checked | Source |
| --- | --- | --- | --- |
| Static hosting requests | unverified | unverified | unverified |
| Bandwidth out | unverified | unverified | unverified |
| Storage | unverified | unverified | unverified |
