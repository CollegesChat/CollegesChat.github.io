#!/usr/bin/env bash
# https://github.com/alex-shpak/hugo-book/issues/844
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
theme_dir="${repo_root}/themes/hugo-book"
patch="${repo_root}/patches/hugo-book-details-summary.patch"

if git -C "${theme_dir}" apply --reverse --check "${patch}" 2>/dev/null; then
  echo "hugo-book summary patch: already applied, skipping"
  exit 0
fi

git -C "${theme_dir}" apply "${patch}"
echo "hugo-book summary patch: applied"
