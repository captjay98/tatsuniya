#!/usr/bin/env bash
# Owner-only: apply the hook patches 5, 6 and 7 from docs/owner-patches/ in one safe step.
#
#   TATSU_OWNER_EDIT=1 scripts/owner-apply-patches.sh                 dry run (default): file list + diff of each target
#   TATSU_OWNER_EDIT=1 scripts/owner-apply-patches.sh --apply         copy into place, rewrite the manifest, run the hook
#                                                                     runner and kiro-ready; on any failure restore the backup
#   ... --only 5|6|7                                                  limit to one patch (repeatable: --only 5 --only 7)
#
# TATSU_OWNER_EDIT=1 must be set by you, in your own shell. An agent never sets it for you.
# What each patch is: docs/hook-patches.md. What is in the bundle: docs/owner-patches/README.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BUNDLE="$ROOT/docs/owner-patches"
APPLY=0
ONLY=()

if [ "${TATSU_OWNER_EDIT:-}" != "1" ]; then
  echo "REFUSED: set TATSU_OWNER_EDIT=1 yourself, in your own shell, to run this (owner-only; it rewrites .kiro/hooks)." >&2
  exit 3
fi

while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1 ;;
    --only)
      shift
      case "${1:-}" in 5|6|7) ONLY+=("$1") ;; *) echo "usage: --only 5|6|7" >&2; exit 64 ;; esac ;;
    -h|--help) sed -n '2,11p' "$0"; exit 0 ;;
    *) echo "unknown argument: $1 (use --apply, --only 5|6|7)" >&2; exit 64 ;;
  esac
  shift
done
[ ${#ONLY[@]} -eq 0 ] && ONLY=(5 6 7)

[ -d "$BUNDLE/files" ] || { echo "bundle missing: $BUNDLE/files" >&2; exit 66; }

# Collect the file list (repo-relative), de-duplicated, in patch order.
FILES=()
for n in "${ONLY[@]}"; do
  [ -f "$BUNDLE/patch-$n.list" ] || { echo "missing $BUNDLE/patch-$n.list" >&2; exit 66; }
  while IFS= read -r rel; do
    [ -n "$rel" ] || continue
    [ -f "$BUNDLE/files/$rel" ] || { echo "bundle file missing: $rel" >&2; exit 66; }
    FILES+=("$rel")
  done < "$BUNDLE/patch-$n.list"
done
FILES=()
while IFS= read -r rel; do FILES+=("$rel"); done < <(
  for n in "${ONLY[@]}"; do cat "$BUNDLE/patch-$n.list"; done | awk 'NF && !seen[$0]++'
)

echo "Repository : $ROOT"
echo "Patches    : ${ONLY[*]}"
echo "Mode       : $([ $APPLY -eq 1 ] && echo APPLY || echo 'DRY RUN (nothing is written)')"
echo "Files      : ${#FILES[@]} (+ .kiro/hooks/manifest.lock rewritten by manifest.mjs --write)"
echo

sha() { if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | cut -d' ' -f1; else sha256sum "$1" | cut -d' ' -f1; fi; }
base_of() { [ -f "$BUNDLE/bases.tsv" ] && awk -F'\t' -v f="$1" '$1 == f { print $2 }' "$BUNDLE/bases.tsv" || true; }

new=0; changed=0; same=0; stale=0
for rel in "${FILES[@]}"; do
  src="$BUNDLE/files/$rel"; dst="$ROOT/$rel"
  if [ ! -e "$dst" ]; then
    echo "  NEW      $rel"; new=$((new + 1))
  elif cmp -s "$src" "$dst"; then
    echo "  SAME     $rel"; same=$((same + 1))
  else
    b="$(base_of "$rel")"
    if [ -n "$b" ] && [ "$(sha "$dst")" != "$b" ]; then
      echo "  STALE    $rel   (changed since the bundle was built; applying would undo that change)"; stale=$((stale + 1))
    else
      echo "  CHANGED  $rel"; changed=$((changed + 1))
    fi
  fi
done
echo
echo "summary: $new new, $changed changed, $same unchanged, $stale stale"
if [ $stale -gt 0 ]; then
  echo "STALE files: rebuild the bundle first (node scripts/build-owner-patches.mjs), review the diff, then retry." >&2
  [ $APPLY -eq 1 ] && exit 65
fi

if [ $APPLY -eq 0 ]; then
  echo
  echo "=== diff of each target against the bundle (- repo now, + after apply) ==="
  for rel in "${FILES[@]}"; do
    src="$BUNDLE/files/$rel"; dst="$ROOT/$rel"
    if [ ! -e "$dst" ]; then
      echo "--- $rel: NEW FILE ($(wc -l < "$src" | tr -d ' ') lines)"
    elif ! cmp -s "$src" "$dst"; then
      echo "--- $rel"
      diff -u --label "repo/$rel" --label "bundle/$rel" "$dst" "$src" || true
    fi
  done
  echo
  echo "DRY RUN: nothing was changed. Re-run with --apply to apply."
  exit 0
fi

# ---------------------------------------------------------------- apply
BACKUP="$(mktemp -d "${TMPDIR:-/tmp}/tatsu-owner-backup-$(date +%Y%m%d-%H%M%S)-XXXXXX")"
case "$BACKUP" in "$ROOT"/*) echo "backup folder must be outside the repo" >&2; exit 70 ;; esac
: > "$BACKUP/new-files.list"
: > "$BACKUP/new-dirs.list"
echo "Backup     : $BACKUP"

backup_one() { # repo-relative path
  local rel="$1"
  if [ -e "$ROOT/$rel" ]; then
    mkdir -p "$BACKUP/old/$(dirname "$rel")"
    cp -p "$ROOT/$rel" "$BACKUP/old/$rel"
  else
    echo "$rel" >> "$BACKUP/new-files.list"
    local d; d="$(dirname "$rel")"
    while [ "$d" != "." ] && [ ! -d "$ROOT/$d" ]; do
      echo "$d" >> "$BACKUP/new-dirs.list"; d="$(dirname "$d")"
    done
  fi
}

restore() {
  echo
  echo "RESTORING from $BACKUP ..." >&2
  if [ -d "$BACKUP/old" ]; then
    (cd "$BACKUP/old" && find . -type f | sed 's|^\./||') | while IFS= read -r rel; do
      cp -p "$BACKUP/old/$rel" "$ROOT/$rel"
    done
  fi
  while IFS= read -r rel; do [ -n "$rel" ] && rm -f "$ROOT/$rel"; done < "$BACKUP/new-files.list"
  # newest (deepest) directories first; rmdir only removes empty directories
  awk '!seen[$0]++' "$BACKUP/new-dirs.list" | awk '{ print length($0) "\t" $0 }' | sort -rn | cut -f2- \
    | while IFS= read -r d; do rmdir "$ROOT/$d" 2>/dev/null || true; done
  echo "Previous files restored." >&2
}

fail() {
  echo
  echo "FAIL: $1"
  restore
  echo "RESULT: FAIL (backup kept at $BACKUP)"
  exit 1
}

for rel in "${FILES[@]}"; do backup_one "$rel"; done
backup_one ".kiro/hooks/manifest.lock"

for rel in "${FILES[@]}"; do
  mkdir -p "$ROOT/$(dirname "$rel")"
  cp "$BUNDLE/files/$rel" "$ROOT/$rel"
done
echo "Copied ${#FILES[@]} files."

cd "$ROOT"
echo; echo "== node .kiro/hooks/scripts/manifest.mjs --write"
node .kiro/hooks/scripts/manifest.mjs --write || fail "manifest.mjs --write"

echo; echo "== node .kiro/hooks/tests/run.mjs"
RUNNER_OUT="$(mktemp "${TMPDIR:-/tmp}/tatsu-runner-XXXXXX")"
# The owner switch is OFF for the checks: with it set, protect-kiro allows everything and its own tests would fail.
if env -u TATSU_OWNER_EDIT node .kiro/hooks/tests/run.mjs > "$RUNNER_OUT" 2>&1; then
  tail -n 5 "$RUNNER_OUT"; rm -f "$RUNNER_OUT"
else
  grep -E "^FAIL" "$RUNNER_OUT" | cut -c1-220 | head -40 || true; tail -n 3 "$RUNNER_OUT"; rm -f "$RUNNER_OUT"; fail "hook runner (.kiro/hooks/tests/run.mjs)"
fi

echo; echo "== node scripts/kiro-ready.mjs"
READY_OUT="$(mktemp "${TMPDIR:-/tmp}/tatsu-ready-XXXXXX")"
if env -u TATSU_OWNER_EDIT node scripts/kiro-ready.mjs > "$READY_OUT" 2>&1; then
  tail -n 12 "$READY_OUT"; rm -f "$READY_OUT"
else
  grep -E "FAIL|NOT READY" "$READY_OUT" | head -30 || true; tail -n 6 "$READY_OUT"; rm -f "$READY_OUT"
  fail "scripts/kiro-ready.mjs"
fi

echo
echo "RESULT: PASS (patches ${ONLY[*]} applied; backup of the previous files kept at $BACKUP)"
echo "Next: tick FRIGHT task 0.1 only with the runner output recorded in docs/hook-patches.md; update the hook counts in .kiro/README.md; commit."
