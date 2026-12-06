---
name: project-architecture
description: >-
  Entry point of the project skill tree. Describes the code architecture of the project — how the
  codebase is physically structured and wired (entrypoints, layers, main flows, shared packages, data
  layer) — and indexes every other project-* skill. Use to understand how the app is built, trace
  where a request flows, locate which layer/file owns a concern, or find the skill for a subsystem.
  Triggers on "architecture", "how is the code structured", "where does X live", "layers", "request
  flow", "startup sequence", "which skill".
---

# project — Code Architecture

Root of the project skill tree. Where a subsystem has its own detailed skill, this links to it;
otherwise it points at the code. To add or fix skills, follow [[project-skill-maintenance]].

<!-- TODO (Claude): fill every section below from the actual code. Remove this comment when done. -->

Stack: _(to fill: frontend → backend → data store, hosting)_

---

## Process layout

| Path | Layer |
|---|---|
| _(to fill)_ | _(one row per top-level folder: what lives there, link to its skill)_ |

---

## Main flows

1. _(to fill: the few end-to-end paths a user or a request takes through the code)_

---

## Conventions

- _(to fill: naming, error handling, config/env vars, testing — only what is verified in the code)_

---

## Sub-skill tree

Keep this index in sync with `.claude/skills/`. One line per skill: name, then what it owns.

```
project-architecture            ← this skill: code-architecture entry point + the index
├── project-skill-maintenance   ← how to add/fix skills
└── (add project-<feature> nodes here, nested under their parent)
```
