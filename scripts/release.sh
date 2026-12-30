#!/usr/bin/env bash
set -euo pipefail
usage() {
  cat <<'HELP'
Usage: bash scripts/release.sh [patch|minor|major|X.Y.Z] [--dry-run] [--yes] [--push]

Runs the checks, sets the version in tools/bench-wiring/package.json and its lock
file, then creates a release commit and an annotated vX.Y.Z tag. Default: patch.

--dry-run  Show the next version and what blocks it. Changes nothing, runs no checks.
--yes      Skip the question before the commit.
--push     Push the branch and the tag together. GitHub Actions then builds and
           publishes the image as X.Y.Z and latest.
HELP
}
fail() { echo "Release aborted: $*" >&2; exit 1; }

bump='' dry=false yes=false push=false
for arg in "$@"; do
  case "$arg" in
    -h | --help) usage; exit 0 ;;
    --dry-run) dry=true ;;
    --yes) yes=true ;;
    --push) push=true ;;
    -*) fail "unknown option $arg" ;;
    *) [[ -z $bump ]] || fail 'give only one version or bump'; bump=$arg ;;
  esac
done
bump=${bump:-patch}

cd "$(dirname "${BASH_SOURCE[0]}")/.."
app=tools/bench-wiring
files=("$app/package.json" "$app/package-lock.json")
version_of() { node -p 'const v = JSON.parse(require("fs").readFileSync(process.argv[1])); v.version' "$1"; }
current=$(version_of "$app/package.json")
number='(0|[1-9][0-9]*)'
[[ $current =~ ^$number\.$number\.$number$ ]] || fail "unexpected current version $current"
IFS=. read -r major minor patch <<<"$current"
case "$bump" in
  patch) next=$major.$minor.$((patch + 1)) ;;
  minor) next=$major.$((minor + 1)).0 ;;
  major) next=$((major + 1)).0.0 ;;
  *) next=$bump ;;
esac
[[ $next =~ ^$number\.$number\.$number$ ]] || fail "$next is not X.Y.Z"
[[ $next != "$current" && $(printf '%s\n%s\n' "$current" "$next" | sort -V | tail -1) == "$next" ]] ||
  fail "$next is not newer than $current"
tag=v$next

branch=$(git symbolic-ref --quiet --short HEAD) || fail 'no branch is checked out'
[[ $branch == main ]] || fail "releases are made from main, not $branch"
dirty=$(git status --porcelain --untracked-files=all)
[[ -z $dirty ]] || { $dry && echo 'Note: uncommitted files would block the release.'; } ||
  fail $'commit or stash these files first\n'"$dirty"
[[ -z $(git tag --list "$tag") ]] || fail "tag $tag already exists"
# A release must contain what is already on GitHub and must not reuse a tag.
remote=$(git ls-remote origin refs/heads/main "refs/tags/$tag") || fail 'cannot reach origin'
! grep -q "refs/tags/$tag\$" <<<"$remote" || fail "tag $tag already exists on origin"
head=$(awk '$2 == "refs/heads/main" { print $1 }' <<<"$remote")
[[ -z $head ]] || git merge-base --is-ancestor "$head" HEAD 2>/dev/null ||
  fail 'origin/main has commits that are missing here. Pull first'

echo "Release $current -> $next from $(git rev-parse --short HEAD)"
if $dry; then echo 'Dry run. Nothing changed.'; exit 0; fi

(cd "$app" && npm test && npm run check:docs && npm run build) ||
  fail "a check failed. If a package is missing, run npm ci in $app"
[[ -z $(git status --porcelain --untracked-files=all) ]] || fail 'the checks changed files'
if ! $yes; then
  read -r -p "Create the release commit and $tag? [y/N] " answer
  [[ $answer == [yY] ]] || fail cancelled
fi

(cd "$app" && npm version "$next" --no-git-tag-version --ignore-scripts >/dev/null)
for file in "${files[@]}"; do
  [[ $(version_of "$file") == "$next" ]] || fail "$file has another version. Inspect git diff"
done
git commit --quiet -m "chore: release $tag" --only -- "${files[@]}"
git tag -a "$tag" -m "Bench Wiring $tag"
echo "Created $tag locally."
if $push; then
  git push --atomic origin HEAD:refs/heads/main "refs/tags/$tag"
  echo 'Pushed. GitHub Actions builds and publishes the image now.'
else
  echo "To publish it: git push --atomic origin HEAD:refs/heads/main refs/tags/$tag"
fi
