#!/usr/bin/env bash
# scripts/owner-unblock.sh: clears what an agent cannot clear itself, and says plainly what only you can decide.
# Owner-run. Check mode is read-only. Nothing here pushes, stages everything, or reads a secrets file.
#
#   bash scripts/owner-unblock.sh                              check mode (default): what blocks the build, and the exact next commands
#   TATSU_OWNER_EDIT=1 bash scripts/owner-unblock.sh --apply   install hook patch 9 (backup, manifest, hook runner, kiro-ready; restores on failure),
#                                                              then verify the whole tree (hook runner, manifest, script tests, traceability, kiro-ready)
#   bash scripts/owner-unblock.sh --commit                     show what scripts/checkpoint.sh would commit on autopilot/run-1 and ask before doing it
#   --apply and --commit can be given together (apply first).
#
# TATSU_OWNER_EDIT=1 must be set by you, in your own shell; an agent never sets it for you, and this script unsets it after the patch step.
# Keys are only tested for presence by name (set or not set); no value is ever printed or read from a file.
# Exit codes: 0 nothing blocks, 1 an owner action remains, 2 usage, 3 refused (TATSU_OWNER_EDIT=1 missing for --apply), 4 a step failed.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

APPLY=0
COMMIT=0
for arg in "$@"; do
  case "$arg" in
    --apply) APPLY=1 ;;
    --commit) COMMIT=1 ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "unknown argument: $arg (use --apply, --commit or no argument)" >&2; exit 2 ;;
  esac
done

P9="docs/owner-patches/patch-9"
P9_SCRIPT="$P9/files/hooks/scripts/no-secret-read.mjs"
LIVE_SCRIPT=".kiro/hooks/scripts/no-secret-read.mjs"

patch9_applied() { [ -f "$P9_SCRIPT" ] && [ -f "$LIVE_SCRIPT" ] && cmp -s "$P9_SCRIPT" "$LIVE_SCRIPT"; }

# ---------------------------------------------------------------- apply and commit modes
if [ $APPLY -eq 1 ] || [ $COMMIT -eq 1 ]; then
  if [ $APPLY -eq 1 ]; then
    if [ "${TATSU_OWNER_EDIT:-}" != "1" ]; then
      echo "REFUSED: set TATSU_OWNER_EDIT=1 yourself, in your own shell, to run --apply (owner-only; it rewrites hook files)." >&2
      exit 3
    fi
    echo "== Step 1: hook patch 9 (no-secret-read stops blocking prose)"
    JUST_APPLIED=0
    if patch9_applied; then
      echo "   already applied (the installed script equals the bundle); nothing to do"
    else
      [ -f "$P9/apply.sh" ] || { echo "   bundle missing: $P9/apply.sh" >&2; exit 4; }
      if ! bash "$P9/apply.sh" --apply; then echo "STEP FAILED: patch 9 (the apply script restored its backup)" >&2; exit 4; fi
      JUST_APPLIED=1
    fi
    unset TATSU_OWNER_EDIT
    echo
    echo "== Step 2: verify the whole tree"
    fail=0
    run_step() { # label, lines of output to show, grep filter or "-", command...
      local label="$1" lines="$2" filter="$3"; shift 3
      local out; out="$(mktemp)"
      "$@" >"$out" 2>&1; local rc=$?
      echo "-- $label (exit $rc)"
      if [ "$filter" = "-" ]; then tail -n "$lines" "$out"; else grep -E "$filter" "$out" | head -n "$lines"; fi
      rm -f "$out"
      [ $rc -eq 0 ] || fail=1
    }
    if [ $JUST_APPLIED -eq 1 ]; then
      echo "-- hook runner and kiro-ready: already run and passed by the patch step just above (about 3 minutes each time), not repeated"
    else
      run_step "hook runner" 2 - node .kiro/hooks/tests/run.mjs
      run_step "kiro-ready (static)" 3 "FAIL |PASS [0-9]|READY" node scripts/kiro-ready.mjs
    fi
    run_step "manifest" 1 - node .kiro/hooks/scripts/manifest.mjs --check
    run_step "script tests" 4 "^ℹ (tests|pass|fail)" node --test ./scripts/tests/*.test.mjs
    run_step "traceability" 1 - node scripts/traceability.mjs --check
    if [ $fail -ne 0 ]; then echo "RESULT: FAIL (see above; nothing was committed)" >&2; exit 4; fi
    echo "RESULT: PASS. Now paste the patch 9 result into docs/hook-patches.md (see docs/owner-patches/patch-9/README.md)."
  fi
  if [ $COMMIT -eq 1 ]; then
    echo
    echo "== Commit: what scripts/checkpoint.sh would do (local commit on autopilot/run-1, never a push)"
    bash scripts/checkpoint.sh --dry-run || { echo "STEP FAILED: checkpoint dry run" >&2; exit 4; }
    if [ -t 0 ]; then
      printf "Commit all of the above on autopilot/run-1? [y/N] "
      read -r answer
      case "$answer" in
        y|Y|yes|YES) bash scripts/checkpoint.sh || { echo "STEP FAILED: checkpoint" >&2; exit 4; } ;;
        *) echo "Not committed." ;;
      esac
    else
      echo "No terminal on stdin, so not committing. Run: bash scripts/checkpoint.sh"
    fi
  fi
  exit 0
fi

# ---------------------------------------------------------------- check mode (read-only)
TODO=()
add_todo() { TODO[${#TODO[@]}]="$1"; }
ver() { "$@" 2>&1 | head -n 1; }

echo "== Patch 9 (hook no-secret-read)"
if [ ! -f "$P9_SCRIPT" ]; then
  echo "   patch 9: bundle missing ($P9)"
  add_todo "patch9-bundle|The patch 9 bundle is missing from $P9; restore it from git."
elif patch9_applied; then
  echo "   patch 9: APPLIED (the installed hook equals the bundle)"
else
  echo "   patch 9: NOT APPLIED (the hook still blocks commands that only mention a secrets file in prose)"
  add_todo "patch9|TATSU_OWNER_EDIT=1 bash scripts/owner-unblock.sh --apply   (installs patch 9, then verifies everything)"
fi
if node .kiro/hooks/scripts/manifest.mjs --check >/tmp/owner-unblock-manifest.$$ 2>&1; then
  echo "   manifest: $(tail -n 1 /tmp/owner-unblock-manifest.$$)"
else
  echo "   manifest: MISMATCH ($(tail -n 1 /tmp/owner-unblock-manifest.$$))"
  add_todo "manifest|A protected file changed without a manifest refresh. Review the change, then: TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write"
fi
rm -f /tmp/owner-unblock-manifest.$$

echo
echo "== Git"
branch="$(git branch --show-current 2>/dev/null || echo '?')"
dirty="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
echo "   branch: $branch   commits: $(git rev-list --count HEAD 2>/dev/null || echo '?')   uncommitted paths: $dirty"
echo "   hook files tracked in git: $(git ls-files .kiro/hooks 2>/dev/null | wc -l | tr -d ' ')"
if [ "$dirty" != "0" ]; then
  add_todo "commit|$dirty paths are uncommitted: bash scripts/owner-unblock.sh --commit   (shows the list, asks, commits on autopilot/run-1, never pushes)"
fi

echo
echo "== Tools"
for t in node npm git python3 kiro-cli; do
  if command -v "$t" >/dev/null 2>&1; then echo "   $t: $(ver "$t" --version)"; else echo "   $t: MISSING (required)"; add_todo "tool-$t|Install $t (required for the build)."; fi
done
for pair in "ffmpeg:narration encoding" "agy:plate rendering" "wrangler:deploy"; do
  t="${pair%%:*}"; why="${pair#*:}"
  if command -v "$t" >/dev/null 2>&1; then echo "   $t: $(ver "$t" --version) (needed later for $why)"; else echo "   $t: not installed (needed later for $why)"; fi
done
free_gb="$(df -k . | awk 'NR==2 {print int($4/1048576)}')"
echo "   disk free here: ${free_gb} GB"
if [ "${free_gb:-0}" -lt 2 ]; then add_todo "disk|Less than 2 GB free; the install and the builds need room."; fi
if [ "${OWNER_UNBLOCK_OFFLINE:-}" = "1" ]; then
  echo "   npm registry: skipped (OWNER_UNBLOCK_OFFLINE=1)"
elif command -v curl >/dev/null 2>&1 && curl -sI --max-time 5 https://registry.npmjs.org >/dev/null 2>&1; then
  echo "   npm registry: reachable"
else
  echo "   npm registry: NOT reachable"
  add_todo "network|The npm registry is not reachable; stage S1 installs TanStack Start and needs it."
fi

echo
echo "== Keys (presence by name only; no value is read from a file or printed)"
for k in GEMINI_API_KEY SPITCH_API_KEY; do
  if [ -n "${!k:-}" ]; then echo "   $k: set"; else echo "   $k: not set"; fi
done
if [ -z "${GEMINI_API_KEY:-}" ]; then
  add_todo "gemini-key|GEMINI_API_KEY is not set in this shell (D26 default narrator). Load it in your own shell before a live narration run; never paste it into a chat or a file in the repo."
fi

echo
echo "== Owner decisions (cannot be scripted)"
cat <<'EOF'
   1. The two Gemini voices for narration (D26, TATSU-SI-61): D17 aliyu and amina were Spitch voices; tell the assistant the two Gemini voice ids you chose after listening.
   2. The commercial-use terms of the agy plate renderer (plates are labelled AI-assisted; the terms are unconfirmed).
   3. Hausa review: only you sign (CORP 9.x), at the end, with REVIEW_AS_OWNER=1 node scripts/apply-review.mjs in your own shell.
   4. Deploy: wrangler login and the real deploy (stage S8) are yours.
   5. A human narrator for auta-dodo by 25 Nov, or text only (docs/decisions.md).
EOF

echo
if [ ${#TODO[@]} -eq 0 ]; then
  echo "RESULT: nothing blocks the build from this machine's side."
  exit 0
fi
echo "RESULT: ${#TODO[@]} item(s) block or will block the build."
echo
echo "NEXT STEPS"
n=1
for item in "${TODO[@]}"; do
  echo "  $n. ${item#*|}"
  n=$((n + 1))
done
echo
echo "  Then run this check again: bash scripts/owner-unblock.sh"
exit 1
