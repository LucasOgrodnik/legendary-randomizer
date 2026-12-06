---
name: project-skill-maintenance
description: >-
  The procedure for capturing codebase knowledge into the project skill tree. Use whenever you have
  finished researching how a feature/subsystem works — for a bug fix, a change, or an investigation —
  to turn that research into shared knowledge: create a new project-<feature> skill or update an
  existing one so it reflects reality, then link it into the skill tree under project-architecture.
  Also use when an existing skill is now wrong/stale and must be corrected. MANDATORY per repo
  CLAUDE.md after any feature research. Triggers on "document this", "write a skill", "capture what
  you learned", "update the skill", "skill is out of date", "add to the skill tree", or finishing
  investigation of an undocumented area.
---

# project — Skill Maintenance (knowledge capture)

Part of the [[project-architecture]] skill tree.

This is the **meta-skill**: it keeps the skill tree accurate and growing. Every time an agent
researches how part of the codebase works, that research must not evaporate — it becomes (or updates)
a skill. Per the repo `CLAUDE.md`, this is **mandatory** after feature research.

> Worked example: a bug in search comes in. There's no `project-search` skill yet, so you read the
> code to understand it anyway. **Before finishing**, write a `project-search` skill capturing what you
> learned and link it into the [[project-architecture]] tree. Next time, no one re-derives it.

---

## When this applies

Trigger capture when **any** of these is true at the end of a task:
- You investigated an area that has **no dedicated skill** and learned something non-trivial.
- You discovered an existing skill is **wrong, incomplete, or stale** (code no longer matches it).
- A feature/behaviour **changed** in a way that invalidates what a skill says.

Skip only for: pure one-off conversational answers, trivial mechanical edits, or facts already
captured accurately in an existing skill or doc.

---

## Decision: new skill vs update existing

1. **Read the index** in the `## Sub-skill tree` section of
   `.claude/skills/project-architecture/SKILL.md`, and `ls .claude/skills/` (the folder is the truth if
   they disagree; fix the index). Does a skill already own this area?
2. **Owns it → update that skill.** Correct the wrong parts, add the new facts, fix stale references.
   Prefer editing over duplicating.
3. **No owner, but it's a small detail of an existing area → add a section** to the nearest skill.
4. **No owner, and it's a distinct subsystem/feature → create `project-<feature>`** and link it in.

Pick the **parent**: a frontend feature goes under the frontend skill, a backend feature under the
backend skill, a cross-cutting subsystem directly under [[project-architecture]].

---

## How to write a skill (house style)

- **Location:** `.claude/skills/project-<feature>/SKILL.md` (kebab-case, `project-` prefix).
- **Frontmatter:** `name:` (matches the dir) and a `description:` that is a **block scalar** (`>-`)
  covering *what it documents*, *when to use it*, and explicit **Triggers on "…"** keywords
  (component names, error messages, ticket numbers, the words a user would type). The description is
  how the skill gets auto-discovered, so make the triggers concrete.
- **Body:** concise and scannable: short prose + tables, not walls of text. Lead with a one-line
  statement of what the subsystem is.
- **Back-link to the tree:** near the top, `Part of the [[project-architecture]] skill tree.`
- **Key source files** table (file → role) so readers jump straight to code.
- **Cross-link** related skills inline with `[[skill-name]]`. Link liberally.
- **Bug history:** when a skill exists because of a bug, record the root cause and the invariant the
  fix relies on, so the next change doesn't reintroduce it.
- If a longer doc exists (e.g. `docs/<file>.md`), point at it. The skill is the fast index.

### Accuracy rules (do not skip)
- **Verify every claim against the actual code** before writing it. Don't copy assertions from an
  out-of-date doc; confirm the symbol/file/behaviour still exists.
- **Navigate by symbol, not line number.** Line numbers drift and become lies. Name the
  function/constant/file instead.
- State what you **verified** vs. what is **assumed/by-convention**.
- **No secrets, no absolute local paths.** Skills are committed and every checkout lives elsewhere.

---

## Linking a NEW skill into the tree (checklist)

When you create `project-<feature>`, you are **not done** until:

1. ☐ `Part of the [[project-architecture]] skill tree.` is near the top of the new skill.
2. ☐ A node for it is in the **`## Sub-skill tree`** block of `.claude/skills/project-architecture/SKILL.md`.
3. ☐ The relevant parent skill has a one-line link to it, e.g. `Full breakdown in [[project-<feature>]].`
4. ☐ Sibling skills the feature touches are cross-linked (`[[…]]`), both directions where natural.

When you **update** an existing skill: also fix any now-wrong cross-links and, if its scope changed,
update its node description in the architecture tree.

---

## Definition of done

The work isn't complete until the knowledge you gathered lives in a skill that reflects reality and is
reachable from [[project-architecture]]. If you researched it, write it down. In your final message,
say which skills you created or updated.
