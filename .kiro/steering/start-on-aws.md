---
inclusion: manual
---
# TanStack Start on AWS (alternative, NOT the chosen target)

Status: the owner has not chosen AWS. `start-on-cloudflare.md` is the working plan. Nothing below was built or tested; it records only what was read from sources on 2026-11-17. See `docs/decisions.md` (D12) for the host decision. Do not use this file to start a deploy until the owner picks AWS.

## Facts

- TanStack Start 1.0 is stable (`@tanstack/react-start` 1.169.5 is npm `latest` on 2026-11-17). AWS is not an official partner target; use Nitro. Server functions use `.validator()` (not `.inputValidator()`).
- Static side: prerendered shell, tale JSON, art, scans, audio and packs go to S3 behind CloudFront (origin access control, ACM certificate in us-east-1). A CloudFront Function can rewrite directory routes (`/tales/x/` to `/tales/x/index.html`). Do not use Lambda@Edge for this.
- Server side: only the two public writes (waitlist, mistake report). Run them on a Lambda Function URL behind the same CloudFront distribution (OAC is supported for Function URLs). Lambda free tier: 1 million requests and 400,000 GB-seconds per month.
- Amplify Hosting is possible through Nitro's `aws_amplify` preset (output in `.amplify-hosting`, referenced by `amplify.yml`), but it charges $0.15 per GB served beyond 15 GB; that is the wrong price for an asset-heavy offline PWA.
- App Runner is closed to new customers. Lightsail is a fixed $5+ per month. Neither is a candidate.

## Open items before any use

- D1 has no AWS twin here: pick the store (DynamoDB or other) and write the migration story.
- `WRITE_LIMITER` has no AWS twin here: pick API throttling or a WAF rate rule and check its cost.
- Confirm the owner's AWS account plan (credit-based Free Plan from 15 Jul 2025, or a legacy 12-month tier); S3's free allowance is not always-free.
- Prove the Nitro preset builds with Start 1.169.5 in a throwaway branch before writing any spec task against it.

## Rules that do not change with the host

- No third-party fonts or CDNs at runtime (font-src 'self'). Secrets in env or the host's secret store, never in the repo or logs. The reader still works offline after the pack is cached.
