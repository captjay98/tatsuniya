# Owner patch (proposed, not applied): share the outbound-request scanner with the hook

Task: tatsuniya 1.5 (TATSU-R1.4, TATSU-R6.6, TATSU-P4). Status: PARTIAL. Scanner and test done; hook rule BLOCKED on the owner.
Written 24 Nov 2026 by the engineer lane (agent-checked, not reviewed). The hook is owner-only, so nothing under `.kiro/hooks/` was edited.

## Why
`scripts/lib/external-requests.mjs` (`findExternalRequests(text, { target })`, `scanTree(root, dirs)`) now holds the "no request leaves the origin" rules, for `verify-tales`, the e2e check and the hook. The hook `.kiro/hooks/scripts/no-external-requests.mjs` still has its own copy in `violations()`. Two copies can drift. A test only ties their third-party host lists, not the regexes.

## Change (hook file, owner applies)
Replace the body of `violations(text, target)` so it delegates:

```js
import { findExternalRequests } from "../../../scripts/lib/external-requests.mjs";

function violations(text, target) {
  return findExternalRequests(text, { target }).map((v) => ({ id: `${v.kind}:${v.url}`, msg: v.message }));
}
```

Remove the now-unused `REMOTE`, `SERVER_OK` constants and the old body. Keep `HOOK`, `guardText(HOOK, SCOPES[HOOK], violations)` and the header comment. The scanner keeps the same ids (`kind:url`), the same messages, the same `src/server/` exemption for `generativelanguage.googleapis.com` and `api.spitch.app`.

## Then
1. `node .kiro/hooks/tests/run.mjs` (the existing violating and compliant fixtures for this rule must stay green; do not edit them).
2. Refresh `.kiro/hooks/manifest.lock` the owner's way (`scripts/checkpoint.sh`).
3. Note in `docs/hook-patches.md`.

## Evidence that proves it
- `node --test scripts/tests/no-external-requests.test.mjs`: 13/13 pass (24 Nov 2026), including the clean scan of this repo's `src/` and `public/`.
- After the patch, the host-list parity test (last test in that file) will fail because the hook no longer contains the host strings. Replace it with: assert the hook source contains `external-requests.mjs`. That test file is not owner-only, so the engineer can make that change once the hook is patched.
- Proof the hook fires in Kiro is a line in `.kiro/hooks/logs/blocks.jsonl`, not the runner.

## Not done
Calling `scanTree` from `scripts/verify.mjs` and from the e2e check.
