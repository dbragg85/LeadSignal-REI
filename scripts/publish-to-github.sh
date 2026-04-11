#!/usr/bin/env bash
# Create github.com/dbragg85/LeadSignal-REI (if missing) and push main.
# Requires a token for the dbragg85 account (or a user who can create under that account).
#
# Usage:
#   export GITHUB_TOKEN=ghp_xxxxxxxx   # classic PAT with "repo" scope, or fine-grained with Contents + Administration
#   ./scripts/publish-to-github.sh
#
set -euo pipefail

OWNER="${GITHUB_OWNER:-dbragg85}"
REPO="${GITHUB_REPO:-LeadSignal-REI}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if [[ -z "${GITHUB_TOKEN:-}" ]]; then
  echo "error: set GITHUB_TOKEN (see script header)." >&2
  exit 1
fi

cd "$ROOT"

api() {
  curl -sS -H "Authorization: Bearer ${GITHUB_TOKEN}" \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    "$@"
}

login="$(api "https://api.github.com/user" | python3 -c 'import sys,json; print(json.load(sys.stdin).get("login") or "")' 2>/dev/null || true)"
if [[ -z "$login" ]]; then
  echo "error: GITHUB_TOKEN rejected or GitHub API unreachable." >&2
  exit 1
fi
echo "Authenticated as GitHub user: $login"
if [[ "$login" != "$OWNER" ]]; then
  echo "error: token is for '$login' but OWNER is '$OWNER'. Use a token for ${OWNER}, or set GITHUB_OWNER=$login." >&2
  exit 1
fi

code="$(api -o /dev/null -w "%{http_code}" "https://api.github.com/repos/${OWNER}/${REPO}")"
if [[ "$code" == "200" ]]; then
  echo "Remote repo ${OWNER}/${REPO} already exists."
else
  echo "Creating ${OWNER}/${REPO} (private)..."
  body="$(python3 -c 'import json; print(json.dumps({"name": "'"${REPO}"'", "private": True, "description": "Lead signal / wholesale REI"}))')"
  create_code="$(api -o /tmp/gh-create-repo.json -w "%{http_code}" -X POST "https://api.github.com/user/repos" -d "$body")"
  if [[ "$create_code" != "201" ]]; then
    echo "error: create repo failed (HTTP $create_code). Response:" >&2
    cat /tmp/gh-create-repo.json >&2 || true
    exit 1
  fi
  rm -f /tmp/gh-create-repo.json
fi

git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/${OWNER}/${REPO}.git"

echo "Pushing main to origin..."
# One-shot HTTPS push with PAT (token is not written to .git/config).
git push -u "https://oauth2:${GITHUB_TOKEN}@github.com/${OWNER}/${REPO}.git" main

echo "Done. Remote is: https://github.com/${OWNER}/${REPO}"
