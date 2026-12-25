#!/bin/sh
# Checks the pre-commit hook inside a throwaway clone, with fake data only.
# Usage: scripts/git-hooks/pre-commit.test.sh
set -eu

root=$(git rev-parse --show-toplevel)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

git init -q "$work"
cp "$root/.gitleaks.toml" "$work/"
cd "$work"
install -m 755 "$root/scripts/git-hooks/pre-commit" .git/hooks/pre-commit
git config core.hooksPath .git/hooks
git config user.name "Hook test"

safe_email="1+test@users.noreply.github.com"
failures=0

# check <blocked|allowed> <description> <email> <path> <content>
check() {
  git config user.email "$3"
  mkdir -p "$(dirname "$4")"
  printf '%s\n' "$5" >"$4"
  git add -f "$4"
  if git commit -qm "test: $2" >/dev/null 2>&1; then result=allowed; else result=blocked; fi
  if [ "$result" = "$1" ]; then
    echo "ok   $2: $result"
  else
    echo "FAIL $2: expected $1, got $result"
    failures=$((failures + 1))
  fi
  git rm -rqf --cached "$4" 2>/dev/null || true
  rm -f "$4"
}

# Built at run time so that this file does not contain anything key-shaped.
fake_key="sb_secret_$(printf '%s' 'Zx81kQm20Pv' 'T7bLw93RnYc')"

check allowed "ordinary file" "$safe_email" notes.txt "hello"
check allowed "environment example" "$safe_email" app/.env.example "PORT=3000"
check allowed "public roadmap" "$safe_email" docs/ROADMAP.md "# Roadmap"
check blocked "environment file" "$safe_email" app/.env "PORT=3000"
check blocked "local environment file" "$safe_email" app/.env.local "PORT=3000"
check blocked "signing key" "$safe_email" keys/upload.jks "binary"
check blocked "MCP configuration" "$safe_email" app/.mcp.json "{}"
check blocked "personal document" "$safe_email" docs/vacante.md "text"
check blocked "Supabase secret key" "$safe_email" key.ts "export const key = '$fake_key';"
check blocked "personal email" "someone@example.com" other.txt "hello"

[ "$failures" -eq 0 ] || exit 1
