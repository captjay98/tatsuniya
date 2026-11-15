---
inclusion: fileMatch
fileMatchPattern: ["src/**", "wrangler.*", "vite.config.*", "app.config.*"]
---
# TanStack Start on Cloudflare

- Framework: TanStack Start with the Cloudflare Vite plugin, deployed to Workers with static assets. The framework moves fast: check the current docs (Context7) before using an API from memory. Pin exact versions of Start, the plugin and wrangler.
- Prerender the shell routes (shelf, tale pages, About, Sources, judges). The reader route is client-only: no server rendering of the stage.
- Tale JSON, art, scans and audio are static assets. Move audio packs to R2 only if size demands it. D1 holds the waitlist and mistake reports and nothing else. There are no accounts.
- Server functions are for the two public writes (waitlist, mistake report) only. Reading a tale never needs the network once its pack is cached. Validate both writes with Zod and rate-limit them.
- Secrets live in wrangler secrets or env, never in the repo or logs. Commit `wrangler` config without secrets and pin the compatibility date.
- Offline: a service worker caches the app shell and per-tale packs (scenes, audio, scans) with progress and retry. Confirm the PWA plugin works with Start; if it fights prerendering, hand-write the worker.
- Store no personal data beyond an email the visitor chose to type.
