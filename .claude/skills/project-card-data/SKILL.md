---
name: project-card-data
description: >-
  Documents the Legendary DC card catalogue bundled in the app: the GameSet data model (masterminds,
  schemes, villain groups, henchmen, heroes), how scheme setup rules are encoded, which data is still
  missing, and how to add an expansion. Use when adding/fixing cards or sets, or when a scheme's setup
  looks wrong. Triggers on "add expansion", "new set", "card data", "alwaysLeads", "Always Leads",
  "scheme setup", "wrong twists", "dc-core", "ALL_SETS", "missing scheme", "Joker", "Lex Luthor",
  "Deathstroke", "see card".
---

# project — Card data

Part of the [[project-architecture]] skill tree. Consumed by [[project-setup-generator]].

The catalogue is plain TypeScript: one `GameSet` object per box, listed in `ALL_SETS`. The only set is
the **Legendary DC core set** (`dcCoreSet`, id `dc-core`). (Marvel core data existed in the first
commit and was removed when the target game turned out to be DC.)

## Key source files

| File | Role |
|---|---|
| `src/data/types.ts` | `GameSet`, `Mastermind`, `Scheme`, `VillainGroup`, `HenchmanGroup`, `Hero`, `PlayerCount` |
| `src/data/sets/dc-core.ts` | `dcCoreSet` + header comment listing the sources and the missing data |
| `src/data/index.ts` | `ALL_SETS` registry + type re-exports |

## DC core box (verified)

Box: 5 masterminds, 9 schemes, 7 villain groups (8 cards), 4 henchman groups (10 cards), 14 heroes
(14 cards each). Sources: official core rulebook PDF (upperdeck.com, "Game Contents", "Your First
Game", "Game Setup", "Solo Mode") and Upper Deck's sponsored previews on icv2.com.

| Kind | Content |
|---|---|
| Masterminds | Captain Cold (leads Rogues — rulebook), Circe (leads Beastiamorphs henchmen — rulebook), Deathstroke, The Joker, Lex Luthor |
| Villain groups | Fearsome Five, Gotham City Underworld, Legion of Doom, Rogues, Superman Revenge Squad, Titans for Hire, Villainy Inc. |
| Henchmen | Beastiamorphs, Devoted Goons, H.I.V.E. Soldiers, The Manhunters |
| Heroes | Aquaman, Batman, Black Canary, Cyborg, Green Arrow, Green Lantern, Hawkgirl, Martian Manhunter, Nightwing, Starfire, Superman, The Flash, Wonder Woman, Zatanna |
| Schemes known | Weaponize Chemo Against the City (7 twists), Merge Earth with Bizarro World (twists unknown) |

## Missing data (do NOT invent — get it from the physical cards)

- `alwaysLeads` of **Deathstroke, The Joker, Lex Luthor** (not in rulebook nor previews).
- **7 of the 9 schemes**, and the twist count / setup of Merge Earth with Bizarro World.
- BoardGameGeek (Cloudflare + API token) can't be read from the cloud session; the rulebook only
  gives examples.

The model tolerates gaps: `alwaysLeads?` undefined ⇒ no constraint + a UI note; `twists?` undefined ⇒
the UI shows "see card" + a note. When filling a gap, also tighten the tests in
`src/generator/generate.test.ts`.

## Model notes

- `Mastermind.alwaysLeads` is the id of a **villain group or a henchman group** (Circe leads the
  henchman group Beastiamorphs). The generator searches both lists across the whole catalogue.
  The rulebook phrases it as "Any 'Rogues' Villain Group": with one group per name in the core set a
  plain id is enough; expansions with several groups of one affiliation would need a richer model.
- `Scheme` setup is structured modifiers, all optional: `twists` (number or fn of players),
  `heroes(p)` (override, `undefined` = keep base), `bystanders` (override), `wounds(p)` (only when the
  scheme limits wounds — by default the whole Wound deck is used), `extraVillainGroups`,
  `extraHenchmanGroups`, `requiredVillainGroups`, `requiredHenchmen`. Anything else goes in `notes`
  (English, displayed as-is). Rulebook: "extra Villain Group" = an 8-card villain group, never henchmen;
  "add a Henchman Group" = all 10 cards, even in solo.
- Names are the official English card names; UI labels are English too.

## Adding an expansion

1. Create `src/data/sets/<set>.ts` exporting a `GameSet` with a unique `id`.
2. Add it to `ALL_SETS` in `src/data/index.ts` — it appears automatically as a checkbox.
3. `npm test`: the data-integrity test checks id uniqueness and that every `alwaysLeads` resolves.
