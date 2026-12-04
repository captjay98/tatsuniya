# Deploy log

## 4 Dec 2026, evening: gizo-greedy-birds plates

Source: agent-run, at the owner's request. `DEPLOY_URL=https://tatsuniya.jamalibrahim.dev bin/deploy --yes-owner-approved` from commit `dd2951d`.

- Its own `npm run verify`: 20 passed, 0 failed, 0 skipped. `npx wrangler deploy`: version ID `1787e802-f8fc-488f-a636-3504c48be53b`.
- What changed: `gizo-greedy-birds` `s5` and `s6` (the MAI-Image-2.7 void plate, `art/briefs/gizo-greedy-birds.md`) and `packs.json` sizes.
- Checked by the agent: `/art/gizo-greedy-birds/s5.webp` returns 200 with sha256 `85b2ae22...20f8d8af`, the committed file.
- `smoke-url.mjs`: 6 checks, 6 failed, every one the Cloudflare Web Analytics beacon (`static.cloudflareinsights.com/beacon.min.js`) blocked by our CSP at 360x800 and 1440x900 on `/` and `/tales/auta-dodo/read`. This is the same flag as the first deploy below, not a regression, so there was no rollback. Turning off Web Analytics for the zone in the Cloudflare dashboard clears it.

## 4 Dec 2026: live at https://tatsuniya.jamalibrahim.dev

Source: owner-run deploy, reported by the owner. An agent did not run the deploy.

- URL: https://tatsuniya.jamalibrahim.dev on Cloudflare Workers + D1.
- Version ID: `3bd2b5ac-5448-4f9f-aca5-8d419dcde3a5`.
- 545 static assets. D1 binding `DB`. `WRITE_LIMITER` 5 requests per 60 seconds.
- Deploy config commit before this deploy: `8a543ef` (D1 binding `DB` on database `tatsuniya`, custom domain, marketing origin; its own run: `npm run build && npm run verify`, 20 passed 0 failed 0 skipped).
- Live `smoke-url.mjs` (owner-reported): all app routes and assets passed. It flagged one thing: Cloudflare's zone-level Web Analytics beacon (`static.cloudflareinsights.com/beacon.min.js`) is blocked by our zero-third-party CSP, so the beacon does not load. The product makes no third-party request. To silence the flag, the owner can turn off Web Analytics for the zone in the Cloudflare dashboard. The CSP was not changed.

### Not verified by an agent
- The `deploy-and-verify` recipe was not run.
- The live site was not checked by an agent. The one `curl -sI` check of the live URL was refused by the agent's permission rules (curl is denied), so no status line was obtained.
- The version ID, asset count, bindings and smoke result above are the owner's report, not agent output.
- Test counts in the docs come from the 3 Dec verify log (`/tmp/verify.log`), not from the deployed site.

### Still true on the live site
- No human narration; the audio is synthetic voice, labelled so.
- Tales are Modern Boko drafts. Owner-ruled spelling edits from Jamal Ibrahim Umar were applied on 3 Dec 2026. They still need native review and are not called reviewed or complete.
- Plates are AI-assisted; commercial-use terms are not confirmed.
- No accounts, no live checkout (a waitlist and a pricing page), no runtime AI.
