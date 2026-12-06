# Project Instructions

App mobile qui tire au sort un setup du jeu de plateau Legendary DC (Upper Deck, 2026) : cerveau, manigance, héros, sbires… Stack and code structure: see `project-architecture`.

## Code documentation: the skill tree

Code documentation lives in a tree of skills under `.claude/skills/`. Start there before exploring
blindly. Entry point: **`project-architecture`** (subsystem map + full skill index).
How to add or fix skills: **`project-skill-maintenance`**.

## Always Do

- **Consult the skill tree first.** Load the relevant `project-*` skill before deep-diving into the
  code. Begin at `project-architecture` if unsure where something lives.
- **MUST capture research as a skill.** Whenever you research how a feature/subsystem works (for a
  bug fix, a change, or an investigation), you MUST, before finishing the task, turn that research
  into a skill per **`project-skill-maintenance`**: create a new `project-<feature>` skill or update an
  existing one so it reflects reality, and link it into the tree.
- **MUST keep skills truthful.** If a skill is wrong, stale, or contradicted by the code, fix it as
  part of your task. A skill that lies is worse than no skill.

## Never Do

- NEVER let feature research evaporate. If you read the code to understand something non-trivial and
  no skill captures it, you are not done until one does (see `project-skill-maintenance`).
- NEVER put secrets (tokens, keys, passwords, connection strings) in skills or commits.
- NEVER use absolute local paths in skills. Use repo-relative paths.
