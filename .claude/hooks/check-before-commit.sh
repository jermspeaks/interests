#!/usr/bin/env bash
# PreToolUse hook (Bash): run `npm run check` before any command that commits or pushes.
# Exit 2 blocks the command and sends the errors back to Claude to fix; any other command passes through.
set -uo pipefail

cmd=$(jq -r '.tool_input.command // empty')
grep -qE '(^|[^[:alnum:]_-])git([[:space:]]+-[^[:space:]]+)*[[:space:]]+(commit|push)([[:space:]]|$)' <<<"$cmd" || exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if command -v fnm >/dev/null 2>&1; then
  eval "$(fnm env)" >/dev/null 2>&1
  fnm use --silent-if-unchanged >/dev/null 2>&1 || true  # picks up .node-version
fi

if ! out=$(npm run check 2>&1); then
  {
    echo "npm run check failed, so this commit/push was blocked. Fix the errors below, then retry."
    grep -v -E '^\s+at |node_modules/' <<<"$out" | tail -40
  } >&2
  exit 2
fi
exit 0
