---
inclusion: fileMatch
fileMatchPattern: ["package.json", "vite.config.*", "wrangler.*", "tsconfig*.json", "docs/framework-pins.md"]
---
# Framework pins

- The framework is TanStack Start (React package `@tanstack/react-start`). It is **stable, not a release candidate**: 1.0 was declared on 13 Oct 2026 and `1.169.x` is the first stable line (`docs/framework-pins.md`, checked 2026-11-17 with `npm view`). Pin the exact `latest` line, never a dist-tag (`pre`, `alpha`, `beta`).
- The version table is in `start-on-cloudflare` (one place). On 2026-11-17 the registry had `@cloudflare/vite-plugin` 1.70.0 and `wrangler` 4.164.0 against the table's 1.69.1 and 4.162.0. They move together: bump both or neither, and only on the day scaffolding starts after `npm view`.
- Stable-line API facts: server functions use `.validator()` (not `.inputValidator()`); Start needs Vite 8; Nitro comes from `nitro/vite`; `useSession` is removed. Check Context7 (`/websites/tanstack_start_framework_react`) before using any other API from memory.
- Nothing has been installed: `src/` and `package.json` do not exist. Whether the pinned set builds together is unverified.
- Exact versions only (no `^`, no `~`); pin the Node version. The host decision (D12, `docs/decisions.md`) is Cloudflare (`start-on-cloudflare`). The AWS alternative was dropped on 20 Nov 2026.
