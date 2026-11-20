#!/usr/bin/env bash
# scripts/checkpoint.sh: a LOCAL checkpoint commit for the autopilot run. The owner runs it.
#
#   bash scripts/checkpoint.sh --dry-run     show the branch and the files, change nothing
#   bash scripts/checkpoint.sh               commit everything not ignored on autopilot/run-1
#
# Rules:
#   - the commit goes on the branch autopilot/run-1 (override with CHECKPOINT_BRANCH), never main or master;
#   - the script never pushes and refuses a --push flag; it contains no push command;
#   - .env files, keys, certificates and the .autopilot-stop file are never staged;
#   - agents never commit: only the owner runs this script, and only when he chooses to.
# Uncommitted work travels with you onto the branch, so main stays where it was.
set -euo pipefail

BRANCH="${CHECKPOINT_BRANCH:-autopilot/run-1}"
DRY=0

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY=1 ;;
    --push | --force | -f)
      echo "checkpoint: this script never pushes and never forces; push by hand if you ever want to." >&2
      exit 2
      ;;
    -h | --help)
      sed -n '2,13p' "$0"
      exit 0
      ;;
    *)
      echo "checkpoint: unknown argument: $arg (use --dry-run)" >&2
      exit 2
      ;;
  esac
done

case "$BRANCH" in
  main | master | HEAD | "" | */main | */master)
    echo "checkpoint: refusing to commit on branch '$BRANCH'. Use a branch such as autopilot/run-1." >&2
    exit 2
    ;;
esac

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "checkpoint: not a git repository (run it from the tatsuniya directory)." >&2
  exit 2
fi
cd "$(git rev-parse --show-toplevel)"

CURRENT="$(git branch --show-current)"

# Never staged, whatever .gitignore says.
EXCLUDES=(
  ':(exclude,glob)**/.env'
  ':(exclude,glob)**/.env.*'
  ':(exclude,glob)**/*.pem'
  ':(exclude,glob)**/*.key'
  ':(exclude,glob)**/.dev.vars'
  ':(exclude,glob)**/secrets.json'
  ':(exclude).autopilot-stop'
)
# .env.example is excluded too (the .env.* pattern): safer than guessing, the owner commits it himself.

STATUS="$(git status --porcelain --untracked-files=all -- . "${EXCLUDES[@]}" 2>/dev/null || true)"
if [ -z "$STATUS" ]; then
  echo "checkpoint: nothing to commit (branch $CURRENT)."
  exit 0
fi

COUNT="$(printf '%s\n' "$STATUS" | wc -l | tr -d ' ')"
echo "checkpoint: current branch : ${CURRENT:-detached}"
echo "checkpoint: target branch  : $BRANCH (local only, never pushed)"
echo "checkpoint: files to commit: $COUNT"
printf '%s\n' "$STATUS" | sed 's/^/  /'

if [ "$DRY" = 1 ]; then
  echo "checkpoint: dry run, nothing changed."
  exit 0
fi

if [ "$CURRENT" != "$BRANCH" ]; then
  if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
    git switch -q "$BRANCH"
  else
    git switch -q -c "$BRANCH"
  fi
fi

if [ "$(git branch --show-current)" != "$BRANCH" ]; then
  echo "checkpoint: could not switch to $BRANCH; nothing committed." >&2
  exit 1
fi

git add -A -- . "${EXCLUDES[@]}"
STAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
git commit -q -m "chore(autopilot): checkpoint $STAMP" -m "Local checkpoint of the autopilot run: $COUNT file(s). Made by scripts/checkpoint.sh; not pushed."
echo "checkpoint: committed $(git rev-parse --short HEAD) on $BRANCH. Not pushed."
