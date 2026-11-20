---
inclusion: fileMatch
fileMatchPattern: ["src/server/**", "src/server.*", "src/router.*", "src/start.*", "wrangler.*", "vite.config.*", "package.json", "migrations/**", "public/sw.js"]
---
# TanStack Start on Cloudflare

- Framework: TanStack Start with the Cloudflare Vite plugin, deployed to Workers with static assets. The framework moves fast: use the versions and wiring below, and check the current docs (Context7) before using any other API from memory.
- Prerender the shell routes (shelf, tale pages, About, Sources, judges). The reader route is client-only: no server rendering of the stage.
- Routes are file-based **directory routes**: one folder per URL segment, `index.tsx` for the page, `route.tsx` for a layout (e.g. `src/routes/tales/$slug/read/index.tsx`). Never flat dot-named route files like `tales.$slug.read.tsx`.
- Tale JSON, art, scans and audio are static assets. Move audio packs to R2 only if size demands it. D1 holds the waitlist and mistake reports and nothing else. There are no accounts.
- Server functions are for the two public writes (waitlist, mistake report) only. Reading a tale never needs the network once its pack is cached. Validate both writes with Zod and rate-limit them.
- Secrets live in wrangler secrets or env, never in the repo or logs. Commit `wrangler` config without secrets and pin the compatibility date.
- Offline: a service worker caches the app shell and per-tale packs (scenes, audio, scans) with progress and retry. Confirm the PWA plugin works with Start; if it fights prerendering, hand-write the worker.
- Store no personal data beyond an email the visitor chose to type.

## Versions (checked on npm, 2026-11-15)

Pin these exactly (no `^`/`~`). Re-check with `npm view <pkg> version` before scaffolding if more than a week has passed.

| Package | Version | Notes |
|---|---|---|
| `@tanstack/react-start` | `1.169.5` | Pulls `@tanstack/react-router` `1.170.46` itself; peer `vite >=8` |
| `@tanstack/react-router` | `1.170.46` | Match the version Start depends on |
| `@cloudflare/vite-plugin` | `1.69.1` | Peer `vite ^6‖^7‖^8`, `wrangler ^4.160.0` |
| `wrangler` | `4.162.0` | |
| `vite` | `8.3.8` | |
| `@vitejs/plugin-react` | `6.3.0` | Peer `vite ^8` |
| `react`, `react-dom` | `19.3.1` | |
| `zod` | `4.6.7` | |
| `typescript` | `7.0.2` | The native compiler. Used only for `tsc --noEmit` type checks: Vite, Vitest and Start transpile without it. Nothing in the build stack declares a TypeScript peer. Use `"moduleResolution": "bundler"` and `"module": "preserve"`; do not set `baseUrl` (removed in 7). Do **not** add `typescript-eslint`: its peer range is `<6.1.0`, so lint without type-aware rules (or with a linter that doesn't need the TS API) |

Do not add `@tanstack/router-plugin` (Start includes route generation), `nitro` or any other deploy adapter, or `@cloudflare/workers-types` (use `wrangler types` instead). Rsbuild is not supported on Cloudflare: use Vite.

## How to wire it (from the Cloudflare and TanStack docs)

`vite.config.ts`: the Cloudflare plugin comes first and targets the `ssr` environment.

```ts
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
      // $slug routes are not discovered automatically: list the tale pages (the 7 launch tales and the 3 "Coming" stretch pages, D22)
      pages: [{ path: "/tales/auta-dodo" } /* , ...the other 9 from candidates.json: launch and stretch */],
    }),
    react(),
  ],
});
```

`wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "tatsuniya",
  "compatibility_date": "2026-11-15",
  "main": "@tanstack/react-start/server-entry",
  "observability": { "enabled": true },
  "routes": [{ "pattern": "tatsuniya.<portfolio-domain>", "custom_domain": true }],
  "d1_databases": [
    { "binding": "DB", "database_name": "tatsuniya", "database_id": "<from wrangler d1 create>", "migrations_dir": "migrations" }
  ],
  "ratelimits": [
    { "name": "WRITE_LIMITER", "namespace_id": "1001", "simple": { "limit": 5, "period": 60 } }
  ]
}
```

- **Scripts:** `"dev": "vite dev"`, `"build": "vite build"`, `"preview": "vite preview"`, `"deploy": "npm run build && wrangler deploy"`, `"cf-typegen": "wrangler types"`. Run `cf-typegen` after every binding change.
- **Bindings:** read them with `import { env } from "cloudflare:workers"` inside server code only (`env.DB`, `env.WRITE_LIMITER`).
- **Client-only reader:** `createFileRoute("/tales/$slug/read/")({ ssr: false, component: Reader })`. With `ssr: false` the route's `loader` and `beforeLoad` also run only in the browser.
- **Server functions:** `createServerFn({ method: "POST" }).validator(zodSchema).handler(async ({ data }) => ...)`. The method is `.validator` in this version. Read the client IP with `getRequest().headers.get("cf-connecting-ip")` (from `@tanstack/react-start/server`) and call `env.WRITE_LIMITER.limit({ key: ip })`; refuse when `success` is false. This limit is per Cloudflare location and approximate, which is fine for spam control.
- **D1 migrations:** `wrangler d1 migrations create tatsuniya <name>`, then `wrangler d1 migrations apply tatsuniya --local` for dev and `--remote` before the deploy that needs them. Use prepared statements (`env.DB.prepare(sql).bind(...)`), never string-built SQL.
- **Custom domain:** the portfolio zone is on Cloudflare, so the `routes` entry with `custom_domain: true` creates the DNS record and certificate on `wrangler deploy`. Do not create a DNS record for the subdomain by hand: a custom domain cannot be created on a hostname that already has a CNAME.
- **Prerender data:** prerendering runs at build time with local bindings. Shell routes must not read D1.
- **Service worker:** hand-write `public/sw.js` (precache the prerendered HTML, fonts and `data/tales/index.json`; per-tale packs on demand). `vite-plugin-pwa` 2.0.0 accepts Vite 8, but it is not confirmed to work with Start's prerender output; use it only after proving that.
