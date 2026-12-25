#!/bin/sh
# Prepares a clone for committing safely: installs the pre-commit hook and sets
# GitHub's noreply address as the commit email of this repository only.
set -eu

root=$(git rev-parse --show-toplevel)
hooks=$(git rev-parse --git-common-dir)/hooks

mkdir -p "$hooks"
if [ -e "$hooks/pre-commit" ] && ! cmp -s "$root/scripts/git-hooks/pre-commit" "$hooks/pre-commit"; then
  echo "A different pre-commit hook already exists: $hooks/pre-commit. Not replaced." >&2
  exit 1
fi
install -m 755 "$root/scripts/git-hooks/pre-commit" "$hooks/pre-commit"
echo "pre-commit hook installed"

case "$(git config user.email || true)" in
*@users.noreply.github.com) ;;
*)
  identity=$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')
  git config --local user.email "$identity"
  ;;
esac
echo "commit email: $(git config user.email)"
