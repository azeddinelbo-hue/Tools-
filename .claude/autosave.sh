#!/bin/bash
# Auto-commit and push all changes to the dev branch after each Claude turn.
cd "$(git rev-parse --show-toplevel)" || exit 0
BR=claude/windows-crm-specification-wxsj4c
[ "$(git branch --show-current)" = "$BR" ] || exit 0
git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "Autosave $(date -u +%Y-%m-%dT%H:%MZ)" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_014GxkbL6Acwusizy91RgW5p"
fi
for i in 1 2 3 4; do git push -q -u origin "$BR" 2>/dev/null && exit 0; sleep $((i*2)); done
exit 0
