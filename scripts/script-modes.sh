#!/usr/bin/env bash
set -euo pipefail

# Run at the repository root. CI only checks, the pre-commit hook repairs.
git ls-files --stage -z -- '*.sh' '*.py' '*.ps1' '.githooks/*' | (
  status=0
  while IFS= read -r -d '' entry; do
    path=${entry#*$'\t'}
    read -r mode blob stage <<< "${entry%%$'\t'*}"
    [[ $stage == 0 && $mode == 100644 ]] || continue
    if [[ ${1:-} == --fix ]]; then
      # Reuse the staged blob so partially staged edits stay out of the commit.
      git update-index --cacheinfo 100755 "$blob" "$path"
      printf 'pre-commit: set 100755 on %s\n' "$path"
    else
      printf 'Expected Git mode 100755 for %s. Run bash scripts/script-modes.sh --fix\n' "$path" >&2
      status=1
    fi
  done
  exit "$status"
)
