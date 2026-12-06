#!/usr/bin/env bash
# Stop hook: if code changed in the working tree but no skill did, block once and remind Claude to
# capture what it learned (per project-skill-maintenance). Never blocks twice in a row.
input=$(cat)

# Already continuing because of this hook: let Claude stop (avoids an infinite loop).
if printf '%s' "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

changed=$( { git diff --name-only HEAD; git ls-files --others --exclude-standard; } 2>/dev/null | sort -u)
[ -z "$changed" ] && exit 0

code=$(printf '%s\n' "$changed" | grep -vE '^\.claude/|\.md$|^docs/' | head -1)
skills=$(printf '%s\n' "$changed" | grep -E '^\.claude/skills/' | head -1)

if [ -n "$code" ] && [ -z "$skills" ]; then
  cat <<'JSON'
{"decision":"block","reason":"Code changed but no skill under .claude/skills/ did. Per CLAUDE.md and project-skill-maintenance: if you researched how a feature works or found a skill that is now wrong, create/update the project-* skill and link it into project-architecture. If nothing non-trivial was learned (trivial edit), say so in one line and stop."}
JSON
fi
exit 0
