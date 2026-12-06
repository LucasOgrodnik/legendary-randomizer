---
name: project-card-data
description: >-
  Documents the Legendary card catalogue bundled in the app: the GameSet data model (masterminds,
  schemes, villain groups, henchmen, heroes), how scheme setup rules are encoded, and how to add an
  expansion. Use when adding/fixing cards or sets, or when a scheme's setup looks wrong. Triggers on
  "add expansion", "Dark City", "new set", "card data", "alwaysLeads", "Always Leads", "scheme setup",
  "wrong twists", "core set", "ALL_SETS".
---

# project — Card data

Part of the [[project-architecture]] skill tree. Consumed by [[project-setup-generator]].

The catalogue is plain TypeScript: one `GameSet` object per box, listed in `ALL_SETS`.

## Key source files

| File | Role |
|---|---|
| `src/data/types.ts` | `GameSet`, `Mastermind`, `Scheme`, `VillainGroup`, `HenchmanGroup`, `Hero`, `PlayerCount` |
| `src/data/sets/core.ts` | `coreSet`: base box (4 masterminds, 8 schemes, 7 villain groups, 4 henchmen, 15 heroes) |
| `src/data/index.ts` | `ALL_SETS` registry + type re-exports |

## Model notes

- `Mastermind.alwaysLeads` is the id of a **villain group or a henchman group** (Dr. Doom leads the
  henchman group Doombot Legion). The generator searches both lists across the whole catalogue.
- `Scheme` setup is structured modifiers, all optional except `twists`:
  `twists` (number or fn of players), `heroes(p)` (override, `undefined` = keep base),
  `bystanders` (override), `wounds(p)`, `extraVillainGroups`, `extraHenchmanGroups`,
  `requiredVillainGroups`, `requiredHenchmen`. Anything not modellable goes in `notes` (French,
  displayed as-is).
- Names are the official English card names; UI labels are French.

## Adding an expansion

1. Create `src/data/sets/<set>.ts` exporting a `GameSet` with a unique `id`.
2. Add it to `ALL_SETS` in `src/data/index.ts` — it appears automatically as a checkbox.
3. `npm test`: the data-integrity test checks id uniqueness and that every `alwaysLeads` resolves.

## Data provenance

Core-set lists and scheme setups were entered from knowledge of the published core rules, not from a
scanned rulebook — verify against the physical cards when in doubt. Only the core set exists so far.
