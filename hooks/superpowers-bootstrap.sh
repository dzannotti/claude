#!/usr/bin/env bash
set -euo pipefail

skill="$HOME/.claude/skills/using-superpowers/SKILL.md"
body=$(awk 'NR==1 && /^---$/ {fm=1; next} fm && /^---$/ {fm=0; next} !fm' "$skill")
text="<EXTREMELY_IMPORTANT>
You have superpowers. The using-superpowers skill is below. It is already loaded: do not load it again.

${body}
</EXTREMELY_IMPORTANT>"

jq -n --arg ctx "$text" '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $ctx}}'
