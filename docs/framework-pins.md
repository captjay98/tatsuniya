# Framework pins and sources

Checked 2026-11-17 with `npm view` (registry output pasted below), the TanStack docs, a web search and Context7. No package was installed; `src/` does not exist yet.

## TanStack Start: name, status, RC vs stable

- Name: TanStack Start; React package `@tanstack/react-start`. A Solid package `@tanstack/solid-start` also exists. Tatsuniya uses React.
- **Stable, not RC.** TanStack declared Start 1.0 stable on 13 Oct 2026; `@tanstack/react-start` 1.169 is the first stable release. Sources: [TanStack blog, "TanStack Start 1.0 is Stable"](https://tanstack.com/blog/tanstack-start-1-0), [Migrate from the Release Candidate](https://tanstack.com/start/latest/docs/framework/react/migrate-from-release-candidate) (fetched 2026-11-17), [Appwrite post giving the 13 Oct 2026 date](https://appwrite.io/blog/post/tanstack-start-stable-appwrite-sites).
- npm dist-tags for `@tanstack/react-start`: `latest` 1.169.5 (published 2026-11-08), `pre` 1.168.33-pre.0, `alpha` 1.132.0-alpha.25, `beta` 0.0.1-beta.204. **Pin the `latest` line, never a tag.**
- Stable-line facts that matter to our code (from the RC migration page): Start needs Vite 8 when built with Vite; `@tanstack/nitro-v2-vite-plugin` was replaced by `nitro()` from `nitro/vite`; `useSession` was removed; **`.inputValidator()` was removed in favour of `.validator()`** (which agrees with `start-on-cloudflare.md`); uncaught server errors now produce a generic JSON body with a 400 to 599 status. Rsbuild is a supported builder for Start in general, but `start-on-cloudflare.md` says use Vite on Cloudflare; the Cloudflare plugin is Vite-based.
- Prerender options confirmed via Context7 (`/websites/tanstack_start_framework_react`, page "static-prerendering"): `prerender.enabled` (default false), `crawlLinks` (default true), `autoStaticPathsDiscovery`, `autoSubfolderIndex` (default true: `/page/index.html`), `failOnError`, and a `pages` array of `{ path, prerender }` that merges with discovered routes. The `start-on-cloudflare.md` sample matches these option names.

## Pins

Registry output, 2026-11-17:

```
@tanstack/react-start      1.169.5   (peer vite >=8, react >=18; depends on @tanstack/react-router 1.170.46)
@tanstack/react-router     1.170.46
@cloudflare/vite-plugin    1.70.0    (peer vite ^6.1||^7||^8, wrangler ^4.163.0)
wrangler                   4.164.0
vite                       8.3.8
@vitejs/plugin-react       6.3.0
react / react-dom          19.3.1
zod                        4.6.7
typescript                 7.0.2
```

Difference from `.kiro/steering/start-on-cloudflare.md` (checked 2026-11-15): only two lines moved.

| Package | steering says | registry on 2026-11-17 | Note |
|---|---|---|---|
| `@cloudflare/vite-plugin` | 1.69.1 | 1.70.0 | 1.70.0 needs `wrangler ^4.163.0`, so bump both together or neither |
| `wrangler` | 4.162.0 | 4.164.0 | same |
| everything else | same | same | |

Recommendation (owner to confirm): keep the steering's consistent pair (1.69.1 + 4.162.0) until scaffolding; re-run `npm view` the day the scaffold task starts and pin that pair in `package.json` without `^` or `~`. I did not edit the steering file.

Not verified: that all listed versions build together (never installed here); the `typescript` 7.0.2 notes in the steering (no `baseUrl`, no `typescript-eslint`) were not re-tested.

## Tool pins (MCP, from the same registry check)

| Package | `.kiro/settings/mcp.json` today | registry 2026-11-17 |
|---|---|---|
| `@playwright/mcp` | 0.0.85 | 0.0.85 (`latest`; `next` is 0.0.79-alpha) |
| `@upstash/context7-mcp` | 4.7.0 | 4.7.3 |

Details are in `.kiro/steering/mcp-and-tools.md`.
