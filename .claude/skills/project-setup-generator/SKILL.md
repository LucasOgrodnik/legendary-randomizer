---
name: project-setup-generator
description: >-
  Documents the setup-drawing engine: generateSetup and reroll, the player-count table (BASE_SETUP),
  how required groups (mastermind Always Leads, scheme requirements) fill slots, overflow, and the
  Keep/exclude mechanism used for rerolling and persistence. Use when changing draw rules, debugging a
  wrong setup, or touching rerolls. Triggers on "generateSetup", "reroll", "tirage", "relancer",
  "SetupError", "BASE_SETUP", "player count", "nombre de joueurs", "exceed", "Keep",
  "side deck", "sideVillainGroups", "required hero".
---

# project — Setup generator

Part of the [[project-architecture]] skill tree. Reads the catalogue from [[project-card-data]].

Pure functions (no DOM, RNG injectable) in `src/generator/`.

## Key source files

| File | Role |
|---|---|
| `src/generator/rules.ts` | `BASE_SETUP` by player count; `MASTER_STRIKES`, `CARDS_PER_HERO`, `STARTING_PAWNS/KNIGHTS` |
| `src/generator/generate.ts` | `generateSetup`, `reroll`, `Setup`, `Pick`, `Keep`, `SetupError`, private `fill` |
| `src/generator/random.ts` | `pickOne`, `shuffle` (Fisher–Yates), `seededRng` (for tests) |
| `src/generator/generate.test.ts` | Invariants over 300 seeded draws, scheme rules, rerolls |

## Player-count table (`BASE_SETUP`) — Legendary DC rulebook

| Players | Villain groups | Henchman groups | Bystanders | Heroes |
|---|---|---|---|---|
| 1 | 1 | 1 (2 cards in deck + 2 enter the city before turn 1) | 1 | 3 |
| 2 | 2 | 1 (10) | 2 | 5 |
| 3 | 3 | 1 (10) | 8 | 5 |
| 4 | 4 | 2 (10) | 8 | 5 |
| 5 | 5 | 2 (10) | 16 | 6 |

Differs from Marvel (4p/5p villain groups, 16 bystanders at 5p). Always: 5 Master Strikes, 14 cards per
hero, each player starts with 8 Checkmate Pawns + 4 Checkmate Knights. Wounds/Bystanders/Supports/
Sidekicks decks use all cards owned, so wounds are only shown when a scheme sets a number.

## Solo rules applied (rulebook "Solo Setup")

- **Ignore the mastermind's "Always Leads"** (`leadId` is undefined when `players === 1`).
- Henchmen 2 + 2 (see table); a henchman group added by a scheme uses all 10 cards (note).
- Note added: after each twist, put a HQ hero costing ≤ 6 under the hero deck.

## `generateSetup` algorithm

1. Pool = cards of the selected sets. Mastermind and scheme: the kept id if still in pool, else random
   (excluding `exclude`).
2. Slots = base + scheme `extra*`; heroes = `scheme.heroes(p) ?? base`.
3. **Required picks** (tagged `requiredBy`): mastermind's `alwaysLeads` + scheme `required*`
   (villain groups, henchmen, heroes), resolved against the **whole catalogue**.
4. `fill`: required first → kept ids (until slots full) → shuffled random. Required picks are never
   dropped: if they exceed slots the list **overflows** and a "exceed the usual count" note is added. Tested with
   synthetic schemes (`withScheme` in the test file) since the real DC schemes with modifiers aren't
   entered yet.
5. **Side deck** (`scheme.sideDeck`, e.g. Kingdom Come): `fill` again from the villain-group pool
   minus the groups already in the Villain Deck → `setup.sideDeck.villainGroups` (rerollable, kind
   `sideVillainGroups`, kept via `Keep.sideVillainGroups`).
6. Notes: solo reminders, missing data warnings (`alwaysLeads`/`twists` undefined — see
   [[project-card-data]]), then the scheme's own `notes`.
7. Not enough cards → `SetupError` (English message, shown in UI).

## `reroll` invariant

Builds a `Keep` from current ids **excluding `requiredBy` picks**, removes the target, excludes its id,
and regenerates. Excluding required picks from `Keep` is what makes rerolling the mastermind drop the
old leader's group instead of keeping it as a free pick (tested). If exclusion empties the pool, it
retries without the exclusion.
