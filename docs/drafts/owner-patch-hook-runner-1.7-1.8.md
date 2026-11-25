# Owner patch draft: hook runner additions for TATSU 1.7 (B-1) and 1.8 (B-2)

Staged by the engineer (agent-checked, NOT applied, NOT run). `.kiro/hooks/tests/run.mjs` and `manifest.lock` are owner-only. After applying, run `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`, then `node .kiro/hooks/tests/run.mjs`, and record the patch in `docs/hook-patches.md`.

## B-1: fixtures for every write tool name (`run.mjs`, `payloadShapes`, about line 67)

Add three shapes next to `strReplace` / `fsAppend`, so every violating and compliant fixture is also sent as the names the matcher lists:

```js
    str_replace: { tool_name: "str_replace", tool_input: { path: target, oldStr: "", newStr: content, replace_all: false } },
    fs_append: { tool_name: "fs_append", tool_input: { path: target, text: content } },
    edit_file: { tool_name: "edit_file", tool_input: { path: target, oldStr: "", newStr: content } },
```

Caveat to check when applying: for edit and append shapes the hook sees only the fragment (environment fact), so a fixture whose rule needs the whole file may legitimately differ between shapes. If a fixture then fails only under `str_replace`/`fs_append`/`edit_file`, that is a real finding to record, not a reason to drop the shape.

## B-2: stop-gate detects a changed protected file end to end (`run.mjs`, section 7, after the manifest block)

`stop-gate.mjs` roots itself at `git rev-parse --show-toplevel`, so the case runs the gate library on a temp tree rather than forcing a verdict:

```js
{
  const gateLib = await import(path.join(root, ".kiro/hooks/scripts/gate-lib.mjs"));
  const m = await import(path.join(root, ".kiro/hooks/scripts/manifest.mjs"));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-stopgate-"));
  const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
  put(".kiro/hooks/scripts/a.mjs", "export {};");
  put(".kiroignore", ".env\n");
  m.writeManifest(tmp);
  put(".kiro/hooks/scripts/a.mjs", "export const bypass = 1;");
  const r = gateLib.runGate(tmp, {});
  check("stop-gate: a changed protected file fails the gate and the failure names the file", r.failed.length > 0 && r.lines.join("\n").includes("a.mjs"), r.lines.join(" | ").slice(0, 200));
  fs.rmSync(tmp, { recursive: true, force: true });
}
```

Unverified: the exact `runGate` return fields (`failed`, `lines`) are taken from `stop-gate.mjs` usage; the temp tree may also need `package.json` or a git repo for the other gate steps. Adjust when applying and keep the assertion that the named file appears in the failure.

## Not engineer work

- S-3: `no-external-requests.mjs` (duplicate-import SyntaxError fix) and `manifest.lock` changed with no `docs/hook-patches.md` entry. Owner records it.
- S-4: TATSU 1.2 went `[x]` to `[ ]`; the owner or task-auditor says why. The engineer did not touch tasks.md.
