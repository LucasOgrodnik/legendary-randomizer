---
name: project-setup-generator
description: >-
  Documents the setup-drawing engine: generateSetup and reroll, the player-count table (BASE_SETUP),
  how required groups (mastermind Always Leads, scheme requirements) fill slots, overflow, and the
  Keep/exclude mechanism used for rerolling and persistence. Use when changing draw rules, debugging a
  wrong setup, or touching rerolls. Triggers on "generateSetup", "reroll", "tirage", "relancer",
  "SetupError", "BASE_SETUP", "player count", "nombre de joueurs", "surnombre", "Keep".
---

# project — Setup generator

Part of the [[project-architecture]] skill tree. Reads the catalogue from [[project-card-data]].

Pure functions (no DOM, RNG injectable) in `src/generator/`.

## Key source files

| File | Role |
|---|---|
| `src/generator/rules.ts` | `BASE_SETUP` by player count; `MASTER_STRIKES`, `DEFAULT_WOUNDS`, `SHIELD_OFFICERS` |
| `src/generator/generate.ts` | `generateSetup`, `reroll`, `Setup`, `Pick`, `Keep`, `SetupError`, private `fill` |
| `src/generator/random.ts` | `pickOne`, `shuffle` (Fisher–Yates), `seededRng` (for tests) |
| `src/generator/generate.test.ts` | Invariants over 300 seeded draws, scheme rules, rerolls |

## Player-count table (`BASE_SETUP`)

| Players | Villain groups | Henchman groups (cards each) | Bystanders | Heroes |
|---|---|---|---|---|
| 1 | 1 | 1 (3) | 1 | 3 |
| 2 | 2 | 1 (10) | 2 | 5 |
| 3 | 3 | 1 (10) | 8 | 5 |
| 4 | 3 | 2 (10) | 8 | 5 |
| 5 | 4 | 2 (10) | 12 | 6 |

## `generateSetup` algorithm

1. Pool = cards of the selected sets. Mastermind and scheme: the kept id if still in pool, else random
   (excluding `exclude`).
2. Slots = base + scheme `extra*`; heroes = `scheme.heroes(p) ?? base`.
3. **Required picks** (tagged `requiredBy`): mastermind's `alwaysLeads` + scheme `required*`, resolved
   against the **whole catalogue**.
4. `fill`: required first → kept ids (until slots full) → shuffled random. Required picks are never
   dropped: if they exceed slots the list **overflows** and a "surnombre" note is added (e.g. solo +
   Secret Invasion + Loki = 2 villain groups).
5. Not enough cards → `SetupError` (French message, shown in UI).

## `reroll` invariant

Builds a `Keep` from current ids **excluding `requiredBy` picks**, removes the target, excludes its id,
and regenerates. Excluding required picks from `Keep` is what makes rerolling the mastermind drop the
old leader's group instead of keeping it as a free pick (tested). If exclusion empties the pool, it
retries without the exclusion.
