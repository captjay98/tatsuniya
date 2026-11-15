---
name: kiro-writeup
description: Write the "how we used Kiro" section of the submission from the repo's own evidence. Use when preparing the Devpost write-up or the README Kiro section.
---
# Kiro write-up

Facts only. Every sentence points at a file, a log line or a commit. If there is no evidence, the sentence is not written.

Sources, in this order:
1. `docs/kiro-usage-log.md` (what ran, and what was done outside Kiro).
2. `.kiro/hooks/logs/blocks.jsonl` (real blocks: hook, rule, file, message, time).
3. `git log` (which commits came from which agent or workflow step).
4. `.kiro/` itself: steering files and their inclusion modes, hooks and their fixtures, agents and their tool lists, skills, MCP config.
5. Test output: `node .kiro/hooks/tests/run.mjs` and `scripts/kiro-hook-smoke.sh`.

Structure:
- **Steering:** which files, which inclusion mode (always, fileMatch, auto, manual), and one concrete moment a rule changed the agent's output, with the evidence.
- **Hooks:** each hook, the rule it enforces, and a real block quoted from `blocks.jsonl`.
- **Agents and workflows:** each agent, its tool limits, and the artifact it produced (a commit, a brief, a report).
- **MCP:** what it was used for.
- **Specs:** only what exists. If the prototype came before the spec, say so.
- **What was not done in Kiro:** name it plainly.

Never invent a block, a count or a quote. Do not claim a hook "caught" something unless it is in `blocks.jsonl`.
