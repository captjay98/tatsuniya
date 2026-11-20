# tatsuniya (Kiro power)

Version 0.1.0, Agent Plugins 1.0.0 layout (`plugin.json`, `skills/`, `mcp.json`). It carries the portable part of Tatsuniya's `.kiro/`: the rules and skills for building a faithful, honest edition of public-domain folk-tales. It does not carry the repo's hooks, agents, workflows or specs: those depend on the Tatsuniya repository and stay in `.kiro/`.

## Skills (`skills/`)

| Skill | Use it to |
|---|---|
| `tale-text-rules` | Keep tale text unabridged: print as printed, modern Boko re-spelled never re-written, source pages, review records, honest labels |
| `fright-and-safety-rules` | Keep fright, motion and sound safe: no gore, a dread budget, Gentle path, reduced motion, skippable interactives |
| `new-tale` | Take a tale from raw candidate to complete, stage by stage, with who does it and what proves it |
| `proofread-transcript` | Proofread a transcript against scan images and report corrections with evidence |
| `compile-tale` | Turn a proofread transcript into beats, scenes, notes and a fright block |
| `hausa-review` | Build a native-review pack and apply verdicts without ever marking anything reviewed |
| `synthetic-narration` | Generate synthetic narration through the SpeechAdapter (Gemini target, Spitch in the script today), name and label it, control cost and keys |
| `narration-handoff` | Take a human narrator's recording to per-beat opus files with timings |
| `plate-brief-art-direction` | Write plate briefs in the soot-and-lamp style without drawn violence or caricature |
| `tale-eval` | Evaluate a compiled tale end to end with PASS, FAIL or UNVERIFIED per row |
| `narrate-tale` | Plan or check the Spitch narration run for one tale (dry run first; no live call without the owner's key) |
| `browser-qa-matrix` | Run the viewport x fright x reduced-motion browser matrix and report PASS, FAIL or UNVERIFIED |
| `device-dogfood` | Load the reader on an Android emulator or phone with agent-device and record findings |
| `provenance-checker` | Check a tale's cited source pages and first and last sentences against the public scan OCR |
| `submission-checklist` | Check the Kiroween 2026 submission for the Costume Contest entry (category decision D13, Bonus plan) |
| `marketing-design-taste` | Design and review the public pages and the trailer: plain, honest, haunting |
| `design-quality` | Build and review inner pages and layouts to the visual review gate (mirrors the repo steering `design-quality.md`) |
| `autopilot-run` | Drive or resume the hands-off build from the run ledger: first action, pause versus BLOCKED, delegate and never tick, the end-of-run scripts |
| `orca-lanes` | Use Orca (when ready) for parallel plate terminals, per-tale lanes, embedded-browser screenshots and console/network checks; sequential fallback when Orca is not available |
| `sound-design` | Build the synthesised WebAudio sound design (heartbeat, breath, footsteps, held silence, haptics) inside the dread budget and the intensity ladder |

The skills are copies of `.kiro/skills/<name>/SKILL.md` in this repository (the repository's copies are the source; the power's front matter adds licence, compatibility and metadata). They name paths such as `corpus/clean/`, `scripts/verify-tales.mjs` and `docs/interfaces.md`, which exist only in a Tatsuniya-shaped repository. In another repository the rules still apply; the commands do not.

## MCP servers (`mcp.json`)

- `context7`: library docs, `npx -y @upstash/context7-mcp@4.7.3` (pinned). Started alone on 2026-11-17 and answered `initialize` as version 4.7.3. No key is set.
- `cloudflare-docs`: Cloudflare documentation search, `https://docs.mcp.cloudflare.com/mcp` (streamable HTTP, hosted, no version to pin, no key). It answered `tools/list` on 2026-11-17. It is a documentation server, not the Cloudflare API server.
- Not included: Playwright (needs a browser install), AWS docs and Semgrep (disabled in the repo, only useful with a chosen host or app code). The Agent Plugins schema has no `disabled` field.

## Install and remove

```
kiro-cli powers install /path/to/tatsuniya/powers/tatsuniya
kiro-cli powers uninstall tatsuniya
```

## Honesty

- The skills describe how work is done; they are not evidence that it was. Nothing in this power says a tale was reviewed, narrated or checked by a Hausa reader.
- The Spitch skill's API facts were observed in a spike and are marked "not re-verified"; check Spitch's current docs before a paid call.
- Licence: MIT for this power. The 1913-1914 source texts and scans it refers to are public domain.
