#!/usr/bin/env bash
# Owner-only: apply hook patch 9 (no-secret-read stops matching prose). See README.md in this folder and docs/hook-patches.md.
#
#   TATSU_OWNER_EDIT=1 bash docs/owner-patches/patch-9/apply.sh            dry run (default): the file list and a diff of the script
#   TATSU_OWNER_EDIT=1 bash docs/owner-patches/patch-9/apply.sh --apply    copy into place, rewrite the manifest, run the hook runner
#                                                                           and kiro-ready; on any failure restore the backup
#
# TATSU_OWNER_EDIT=1 must be set by you, in your own shell. An agent never sets it for you.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
SRC="$HERE/files/hooks"
DST="$ROOT/.kiro/hooks"
APPLY=0

if [ "${TATSU_OWNER_EDIT:-}" != "1" ]; then
  echo "REFUSED: set TATSU_OWNER_EDIT=1 yourself, in your own shell, to run this (owner-only; it rewrites hook files)." >&2
  exit 3
fi
case "${1:-}" in
  --apply) APPLY=1 ;;
  "") ;;
  -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
  *) echo "unknown argument: $1 (use --apply)" >&2; exit 64 ;;
esac

[ -d "$SRC" ] || { echo "bundle missing: $SRC" >&2; exit 66; }
FILES=()
while IFS= read -r f; do FILES+=("${f#"$SRC"/}"); done < <(find "$SRC" -type f | sort)

echo "Repository : $ROOT"
echo "Mode       : $([ $APPLY -eq 1 ] && echo APPLY || echo 'DRY RUN (nothing is written)')"
echo "Files      : ${#FILES[@]} (+ manifest.lock rewritten by manifest.mjs --write)"
for rel in "${FILES[@]}"; do
  if [ -f "$DST/$rel" ]; then
    if cmp -s "$SRC/$rel" "$DST/$rel"; then echo "  same     $rel"; else echo "  changed  $rel"; fi
  else
    echo "  new      $rel"
  fi
done
echo
echo "--- diff of scripts/no-secret-read.mjs (installed -> patched) ---"
diff -u "$DST/scripts/no-secret-read.mjs" "$SRC/scripts/no-secret-read.mjs" || true

if [ $APPLY -eq 0 ]; then
  echo
  echo "Dry run only. Re-run with --apply to install."
  exit 0
fi

BACKUP="$(mktemp -d "${TMPDIR:-/tmp}/tatsu-patch9-backup.XXXXXX")"
echo
echo "Backup     : $BACKUP"
mkdir -p "$BACKUP/files"
for rel in "${FILES[@]}"; do
  if [ -f "$DST/$rel" ]; then mkdir -p "$BACKUP/files/$(dirname "$rel")"; cp -p "$DST/$rel" "$BACKUP/files/$rel"; else echo "$rel" >> "$BACKUP/new-files.txt"; fi
done
cp -p "$DST/manifest.lock" "$BACKUP/manifest.lock"

restore() {
  echo "RESTORING the backup." >&2
  for rel in "${FILES[@]}"; do
    if [ -f "$BACKUP/files/$rel" ]; then cp -p "$BACKUP/files/$rel" "$DST/$rel"; else rm -f "$DST/$rel"; fi
  done
  cp -p "$BACKUP/manifest.lock" "$DST/manifest.lock"
  echo "Restored. Nothing of patch 9 remains installed." >&2
}

for rel in "${FILES[@]}"; do
  mkdir -p "$DST/$(dirname "$rel")"
  cp "$SRC/$rel" "$DST/$rel"
done

cd "$ROOT"
# The owner switch is needed only to rewrite the manifest. The hook runner and kiro-ready must see it UNSET: with it set,
# protect-kiro lets every protected write through, so its "must block" fixtures fail (that was the first failed apply: 1315/1450).
if ! node .kiro/hooks/scripts/manifest.mjs --write; then restore; echo "RESULT: FAIL (manifest)"; exit 1; fi
echo "Running the hook runner (about 75 seconds) ..."
if ! env -u TATSU_OWNER_EDIT node .kiro/hooks/tests/run.mjs; then restore; echo "RESULT: FAIL (hook runner)"; exit 1; fi
echo "Running kiro-ready, static (about 100 seconds) ..."
if ! env -u TATSU_OWNER_EDIT node scripts/kiro-ready.mjs; then restore; echo "RESULT: FAIL (kiro-ready)"; exit 1; fi
echo
echo "RESULT: PASS (patch 9 applied). Now add the result to docs/hook-patches.md (patch 9 row and the run output) and commit."
