#!/usr/bin/env bash
# Usage: publish.sh OWNER/REPO "commit message" [--dry-run]
# Puts the public copy of the code in main and the built log in gh-pages, both as a new commit by a neutral author.
# Stops before pushing if the privacy check, the types or the tests fail.
set -euo pipefail
repo=$1 message=$2 dry=${3:-}
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "commit your changes first" >&2; exit 1; }
[ -s .private-words ] || { echo ".private-words is missing" >&2; exit 1; }
work=$(mktemp -d)
export TZ=UTC GIT_AUTHOR_NAME=vidaIA GIT_COMMITTER_NAME=vidaIA GIT_AUTHOR_EMAIL=vidaia@example.invalid GIT_COMMITTER_EMAIL=vidaia@example.invalid

# Types and tests do not depend on each other, so they run together; either one stops the publication.
npx tsc > "$work/types.txt" & types=$!
tests=0; node --test "test/**/*.test.ts" > "$work/tests.txt" || tests=$?
wait "$types" || { cat "$work/types.txt" >&2; exit 1; }
[ "$tests" = 0 ] || { grep "✖" "$work/tests.txt" >&2; exit 1; }
SITE_CODE_URL="https://github.com/$repo" node --no-warnings site/build.ts
git ls-files | node --no-warnings site/public.ts "$work/code"
cp -r site/dist "$work/web" && touch "$work/web/.nojekyll"

for part in code:main web:gh-pages; do
  folder=$work/${part%%:*} branch=${part##*:}
  git -C "$folder" init -q -b "$branch"
  git -C "$folder" remote add origin "https://github.com/$repo.git"
  # Continue from what is published, if anything is.
  if git -C "$folder" fetch -q --depth 1 origin "$branch" 2> /dev/null; then git -C "$folder" reset -q --soft FETCH_HEAD; fi
  git -C "$folder" -c core.autocrlf=false -c core.safecrlf=false add -A
  if git -C "$folder" diff --cached --quiet 2> /dev/null; then echo "$branch: nothing new"; continue; fi
  git -C "$folder" commit -q -m "$message" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
  # The last look, at exactly what would leave this computer.
  if git -C "$folder" grep -niIF -f "$PWD/.private-words" HEAD -- > "$work/found.txt"; then head "$work/found.txt" >&2; echo "private words in $branch" >&2; exit 1; fi
  git -C "$folder" log -1 --format="$branch: %h %an <%ae> %s" --shortstat
  [ "$dry" = --dry-run ] || git -C "$folder" push -q origin "$branch"
done
echo "in $work"
