# Owner patch 9: `no-secret-read` stops blocking prose

Owner-only. An agent cannot apply this: the hooks, their fixtures and the manifest are protected by `protect-kiro`.

## Why

`.kiro/hooks/logs/blocks.jsonl` has two `no-secret-read` blocks on 20 Nov 2026 for commands that only contained the words ".env files" inside a script. Nothing was read. A third command of the same kind was blocked while this patch was being built. The write-up is in `docs/hook-patches.md` (patch 9).

## What changes

One script, `no-secret-read.mjs`, and 11 fixtures.

- The quoted words of an `echo` or `printf` statement are not matched (single quotes, or double quotes with no `$` and no backtick).
- The body of a heredoc with a quoted delimiter written to a file by `cat >` or `tee` is not matched, unless a line of it starts a reader command (`cat`, `head`, `source`, `grep` and so on) and names a secret path, or dot-sources one.
- Heredocs fed to an interpreter (`python3 - <<'E'`, `node`, `sh` ...) are never skipped, and `bash -c "cat .env"`, `echo "$(cat .env)"`, `. ./.env` and every existing violating fixture are still blocked.
- Read tools (`read`, `fs_read`, ...) are unchanged, and a payload that is not JSON still fails closed.

**Honest limit.** It is still a text check. A script written with `cat > run.sh <<'E'` whose body does not name a reader and a secret path on one line, then run later, is not caught by this hook. The write guards and the manifest are the other layers.

## How it was checked before you run it

`scripts/tests/owner-patch-9.test.mjs` copies the patched script next to the live `lib.mjs` in a temp folder and runs it against every existing fixture plus the new ones. It does not touch `.kiro/hooks`.

## Apply

```
TATSU_OWNER_EDIT=1 bash docs/owner-patches/patch-9/apply.sh            # dry run: file list and diff
TATSU_OWNER_EDIT=1 bash docs/owner-patches/patch-9/apply.sh --apply    # install, rewrite the manifest, run the runner and kiro-ready
```

On any failure the script restores a backup and prints `RESULT: FAIL`. After a pass, add the output to `docs/hook-patches.md` and commit.
