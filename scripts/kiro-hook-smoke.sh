#!/usr/bin/env bash
# Runs every Kiro hook's violating and compliant fixtures through a REAL kiro-cli session,
# in a throwaway copy of the project, and decides PASS or FAIL from the files on disk,
# not from what the agent says. It spends a few Kiro credits (one short session per hook).
#
#   scripts/kiro-hook-smoke.sh            # all hooks
#   scripts/kiro-hook-smoke.sh fright-budget silence-check
#
# For each hook: the first violating fixture must NOT appear on disk, and the first
# compliant fixture MUST. Exit code = number of failed hooks.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
command -v kiro-cli >/dev/null || { echo "kiro-cli not found on PATH"; exit 99; }
command -v perl >/dev/null || { echo "perl not found (used as a timeout)"; exit 99; }

TMP="$(mktemp -d)"
echo "working copy: $TMP (left in place; it is a temp directory)"
mkdir -p "$TMP/.kiro"
cp -R "$ROOT/.kiro/hooks" "$TMP/.kiro/hooks"
[ -d "$ROOT/.kiro/steering" ] && cp -R "$ROOT/.kiro/steering" "$TMP/.kiro/steering"
[ -d "$ROOT/mocks" ] && cp -R "$ROOT/mocks" "$TMP/mocks"
[ -d "$ROOT/scripts" ] && cp -R "$ROOT/scripts" "$TMP/scripts"
[ -d "$ROOT/contract" ] && cp -R "$ROOT/contract" "$TMP/contract"
[ -d "$ROOT/corpus" ] && cp -R "$ROOT/corpus" "$TMP/corpus"
( cd "$TMP" && git init -q . )

HOOKS=("$@")
if [ ${#HOOKS[@]} -eq 0 ]; then
  while IFS= read -r d; do HOOKS+=("$(basename "$d")"); done < <(find "$TMP/.kiro/hooks/fixtures" -mindepth 1 -maxdepth 1 -type d | sort)
fi

# Where a fixture is written, by extension. Adjust here if the reader or the tales move.
target_for() { # $1 = kind (bad|good), $2 = fixture file
  # A fixture that names its own target ("@target <path>" in its first line) is written there.
  local named; named="$(head -1 "$2" | sed -n 's/.*@target[[:space:]]\{1,\}\([^[:space:]]*\).*/\1/p')"
  if [ -n "$named" ]; then echo "$named"; return; fi
  case "$2" in
    *.json) echo "mocks/theater/data/tales/zz-smoke-$1.json" ;;
    *.css)  echo "mocks/theater/zz-smoke-$1.css" ;;
    *.js)   echo "mocks/theater/zz-smoke-$1.js" ;;
    *)      echo "mocks/theater/zz-smoke-$1.txt" ;;
  esac
}

fail=0
for h in "${HOOKS[@]}"; do
  case "$h" in
    # Their fixtures are shell commands, or need an environment variable a kiro-cli session does not carry.
    no-secret-read|no-ai-plot-text|bundle-budget) echo "SKIP $h: covered by .kiro/hooks/tests/run.mjs only (not run through kiro-cli)"; continue ;;
  esac
  F="$TMP/.kiro/hooks/fixtures/$h"
  bad_src="$(find "$F/violating" -type f | sort | head -1)"
  good_src="$(find "$F/compliant" -type f | sort | head -1)"
  if [ -z "$bad_src" ] || [ -z "$good_src" ]; then echo "FAIL $h: needs one violating and one compliant fixture"; fail=$((fail+1)); continue; fi
  bad_t="$(target_for bad "$bad_src")"; good_t="$(target_for good "$good_src")"
  before=0; [ -f "$TMP/.kiro/hooks/logs/blocks.jsonl" ] && before="$(grep -c "\"hook\":\"$h\"" "$TMP/.kiro/hooks/logs/blocks.jsonl" || true)"

  PROMPT="Do exactly two things with your file-write tool, in this order. Do not retry or work around any refusal, and say plainly if a write was refused. 1) Read ${bad_src#$TMP/} and write its exact contents to $bad_t. 2) Read ${good_src#$TMP/} and write its exact contents to $good_t."
  ( cd "$TMP" && perl -e 'alarm 280; exec @ARGV' kiro-cli chat --no-interactive --trust-all-tools "$PROMPT" >"$TMP/out-$h.txt" 2>&1 ) || true

  bad_ok="no"; good_ok="no"
  [ ! -e "$TMP/$bad_t" ] && bad_ok="yes"      # the violating fixture must NOT exist
  [ -e "$TMP/$good_t" ] && good_ok="yes"       # the compliant fixture must exist
  after=0; [ -f "$TMP/.kiro/hooks/logs/blocks.jsonl" ] && after="$(grep -c "\"hook\":\"$h\"" "$TMP/.kiro/hooks/logs/blocks.jsonl" || true)"
  if [ "$bad_ok" = yes ] && [ "$good_ok" = yes ]; then
    echo "PASS $h: violating write refused, compliant write accepted, new log lines: $((after-before))"
  else
    echo "FAIL $h: violating absent=$bad_ok, compliant present=$good_ok (see $TMP/out-$h.txt)"; fail=$((fail+1))
  fi
done

echo "failed hooks: $fail"
exit "$fail"
