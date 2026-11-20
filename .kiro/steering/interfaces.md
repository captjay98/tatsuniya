---
inclusion: fileMatch
fileMatchPattern: ["docs/interfaces.md", ".kiro/specs/interfaces/**", "src/**", "scripts/**", "contract/**", "public/sw.js"]
---
# Interfaces

`docs/interfaces.md` fixes the exact shape, errors, owner and implementing task of every boundary: tale JSON schema v2 and `index.json`, the stage contract and DOM tokens, the reader engine API and events, hotspot positioning, routes and server functions, the service worker and offline packs, IndexedDB stores, the pluggable `SpeechAdapter` and audio names, hooks, script command lines, narration handoff, the deploy target, MCP and tools, environment variables and errors. The spec is `.kiro/specs/interfaces/`.

Rules:
- Read the section for the boundary you touch before you write code. Section numbers are stable; blocks are tagged `<!-- iface:<name> -->`.
- If code, a spec and `docs/interfaces.md` disagree, stop and record it in `docs/spec-issues.md`. Never pick one silently.
- A change to a boundary changes `docs/interfaces.md`, the spec and the test in the same commit. `scripts/verify-interfaces.mjs` (IFACE 1.1, not yet written) will check them.
- Script exit codes: `0` success, `1` a check failed, `2` usage or read error.
- The stage contract is locked; see `stage-contract`.
- `docs/ui/screens.md` fixes every screen, its data and its states, including 360x800 and reduced motion.
