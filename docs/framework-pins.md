# Framework pins and sources

Checked 2026-11-17 with `npm view` (registry output pasted below), the TanStack docs, a web search and Context7. Superseded on 2026-11-22: the scaffold now exists (`package.json`, `src/`, installed packages); the 2026-11-17 sections below are the pre-scaffold record and the "Scaffold-day record" section is current.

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

Not verified on 2026-11-17 (superseded: on 2026-11-22 the set was installed and `vite build` and `tsc --noEmit` passed, see the Scaffold-day record): that all listed versions build together; the `typescript` 7.0.2 notes in the steering (no `baseUrl`, no `typescript-eslint`) were not re-tested.

## Scaffold-day record (DEPLOY 1.1, 1.5)

Scaffold pin record: 2026-11-22
Cloudflare pair chosen: newer (@cloudflare/vite-plugin 1.70.1 + wrangler 4.166.0)

Registry output of `npm view <pkg> version`, 2026-11-22 (Node v26.3.0 locally; `engines.node` pinned to 26.3.0):

```
@tanstack/react-start      1.169.7   (steering table said 1.169.5; peer vite >=8; depends on @tanstack/react-router 1.170.46)
@tanstack/react-router     1.170.46
@cloudflare/vite-plugin    1.70.1    (peer vite ^6.1||^7||^8, wrangler ^4.164.0)
wrangler                   4.166.0
vite                       8.3.8
@vitejs/plugin-react       6.3.0
react / react-dom          19.3.1
zod                        4.6.7
typescript                 7.0.2
vitest                     5.1.1     (engines node ^22.12||^24||>=26; peer vite ^6.4||^7||^8)
@types/react, @types/react-dom  19.3.0
@types/node                26.6.6
@playwright/test           1.65.1
```

Choice: the newer Cloudflare pair, not the steering's 1.69.1 + 4.162.0. The two move together and the plugin 1.70.1 peer needs `wrangler ^4.164.0`, which 4.166.0 meets. The steering table (`start-on-cloudflare.md`, owner-maintained) still lists the older numbers; it is not edited here. Not exercised: the Cloudflare plugin is installed and pinned but `vite.config.ts` does not load it yet (it needs `wrangler.jsonc`, DEPLOY 4.3).

What was run on the scaffold day: `npm install --save-exact` (214 packages, 0 vulnerabilities reported), `npx vite build` (client and ssr environments built), `npx tsc --noEmit` (no output), and a `vite dev` fetch of `/` (200, an empty `<main>`). The browser console check ran later the same day with Playwright (see the next paragraph), and is now a step of `npm run verify`. `npm approve-scripts` was not run: npm warned that the install scripts of `esbuild` and `workerd` are not covered by `allowScripts`.

Dev-dependency added 2026-11-22 for the zero-console-errors check (DEPLOY 1.2): `@playwright/test` 1.65.1 (`npm view @playwright/test version` on 2026-11-22), pinned exactly in `devDependencies`. It brings the optional `fsevents` (install script, not approved). `tests/e2e/scaffold-blank.spec.ts` ran green against `vite dev` at 360x800 and 1440x900 with the locally cached Chromium (`npx playwright test`: 2 passed): no console error or warning, no page error, no off-origin request, no horizontal scroll. It is a step (`e2e`) of `npm run verify` since 22 Nov 2026. `vitest.config.ts` keeps Vitest away from `tests/e2e`.

Dev-dependency added 2026-11-22 for the reader-engine property tests (READ 1.1 to 1.4): fast-check 4.11.0 (`npm view fast-check version` on 2026-11-22), pinned exactly in `devDependencies`. Used by `tests/property/*`; seeded runs print the seed on failure.

Dev-dependency added 2026-11-22 for the reader-engine DOM tests (READ 3.1 to 4.1): jsdom 31.0.1 (`npm view jsdom version` on 2026-11-22; engines `^22.22.2 || ^24.15.0 || >=26.0.0`, so Node 26.3.0 is supported), pinned exactly in `devDependencies`. Used through `// @vitest-environment jsdom` in `tests/unit/*Test.ts` and `tests/property/*Test.ts`; never shipped to the browser.

Dev-dependency added 2026-11-22 for the reader-engine accessibility checks (READ 4.3, 5.3, 7.3: "with axe"): @axe-core/playwright 4.14.0 (`npm view @axe-core/playwright version` on 2026-11-22), pinned exactly in `devDependencies`. Used only by `tests/e2e/*.spec.ts`; never shipped to the browser.

Dev-dependency added 2026-11-23 for the library storage tests (LIB 1.1 follow-up S-A): fake-indexeddb 6.2.8 (`npm view fake-indexeddb version` on 2026-11-23), pinned exactly in `devDependencies`, installed with `--ignore-scripts`. Used only by `tests/unit/IdbStorageTest.ts` to run `idbKV` in Node; never shipped to the browser.

## Tool pins (MCP, from the same registry check)

| Package | `.kiro/settings/mcp.json` today | registry 2026-11-17 |
|---|---|---|
| `@playwright/mcp` | 0.0.85 | 0.0.85 (`latest`; `next` is 0.0.79-alpha) |
| `@upstash/context7-mcp` | 4.7.0 | 4.7.3 |

Details are in `.kiro/steering/mcp-and-tools.md`.
