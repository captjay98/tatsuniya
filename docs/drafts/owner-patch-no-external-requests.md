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

## Applied by the owner (staged here for `docs/hook-patches.md`, which is owner-only for the engineer lane)
Proposed entry, for the owner to paste into `docs/hook-patches.md`:

> **24 Nov 2026, `no-external-requests` delegates to the shared scanner (owner).** `.kiro/hooks/scripts/no-external-requests.mjs` now imports `findExternalRequests` from `scripts/lib/external-requests.mjs` and keeps only `HOOK` and `guardText(HOOK, SCOPES[HOOK], violations)`. A first edit at about 20:29 UTC left the imports duplicated (lines 1-2 and 10-11: `SyntaxError: Identifier 'guardText' has already been declared`), so every PreToolUse write check crashed and the engineer's `fs_write` and `str_replace` calls were refused until the owner removed the duplicates. Manifest refreshed with the owner flag. Evidence: `node .kiro/hooks/tests/run.mjs` 1450/1450 and `node .kiro/hooks/scripts/manifest.mjs --check` "manifest ok: 209 protected files match" (seen by the engineer at 20:4x UTC, 24 Nov 2026; the conductor reported the same).

Still red after the patch, in `npm run verify` at 20:52 UTC (not the engineer's marketing work; files changed by another lane or the owner, left untouched):
- `script-tests`: `the hook rule and this scanner name the same third-party hosts` (the parity test this draft says to replace), and `the repository's own src and public carry no outbound request`, which now flags the two archive.org citation URLs in `src/lib/sources/tale-sources.json` (the scanner now reads `.json`).
- `types`: `tests/e2e/no-external-requests.spec.ts(4,1): error TS2578: Unused '@ts-expect-error' directive` (an untracked new spec).
