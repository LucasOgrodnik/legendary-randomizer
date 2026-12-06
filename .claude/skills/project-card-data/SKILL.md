---
name: project-card-data
description: >-
  Documents the Legendary DC card catalogue bundled in the app: the GameSet data model (masterminds,
  schemes, villain groups, henchmen, heroes), how scheme setup rules are encoded, the 9 DC schemes,
  each mastermind's Always Leads, and how to add an expansion. Use when adding/fixing cards or sets, or when a scheme's setup
  looks wrong. Triggers on "add expansion", "new set", "card data", "alwaysLeads", "Always Leads",
  "scheme setup", "wrong twists", "dc-core", "ALL_SETS", "missing scheme", "Joker", "Lex Luthor",
  "Deathstroke", "see card", "Kingdom Come", "Mankind Liberation Front",
  "requiredHeroes", "sideDeck", "Themyscira", "12 Labors", "Transformed", "14 cards",
  "Transformation Pile".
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
| `src/data/sets/dc-core.ts` | `dcCoreSet` + header comment listing the sources |
| `src/data/index.ts` | `ALL_SETS` registry + type re-exports |

## DC core box (verified)

Box: 5 masterminds, 9 schemes, 7 villain groups (8 cards), 4 henchman groups (10 cards), 14 heroes
(14 cards each). Sources: official core rulebook PDF (upperdeck.com, "Game Contents", "Your First
Game", "Game Setup", "Solo Mode") and Upper Deck's sponsored previews on icv2.com.

| Kind | Content |
|---|---|
| Masterminds → Always Leads (cards) | Captain Cold → Rogues; Circe → Beastiamorphs (henchmen); Deathstroke → Titans for Hire; The Joker → any "Gotham City"/"Arkham Asylum" group = Gotham City Underworld in core; Lex Luthor → Legion of Doom |
| Villain groups | Fearsome Five, Gotham City Underworld, Legion of Doom, Rogues, Superman Revenge Squad, Titans for Hire, Villainy Inc. |
| Henchmen | Beastiamorphs, Devoted Goons, H.I.V.E. Soldiers, The Manhunters |
| Heroes (14 cards each in the Hero Deck) | Aquaman, Batman, Black Canary, Cyborg, Green Arrow, Green Lantern, Hawkgirl, Martian Manhunter, Nightwing, Starfire, Superman, The Flash, Wonder Woman, Zatanna |

### Hero card counts and "Transformed" cards

Rulebook "Game Contents": every hero has exactly **14** Hero Deck cards (1 rare, 3 uncommons, 2×5
commons), and the box also has **15 Transformed Hero cards** spread over "several Heroes". Those are
set aside in the Transformation Pile, never in the Hero Deck, so a hero like Superman has more than 14
cards physically but still 14 in the deck. `Hero.transformed: true` is set only where verified in the
rulebook text: **Superman** and **Martian Manhunter**. Other heroes may have Transformed cards too
(15 cards total) — confirm from the physical cards before flagging them.

## Schemes (transcribed from photos of the 9 physical cards)

| Scheme | Twists | Modelled as |
|---|---|---|
| Weaponize Chemo Against the City | 7 | — |
| Break Open S.T.A.R. Labs Virus Bank | 10 | `heroes`: 4 at exactly 2 players |
| Merge Earth with Bizarro World | 8 | `requiredVillainGroups: legion-of-doom` + note (set Bizarro aside) |
| The 12 Labors of All-Star Superman | 11 | `requiredHeroes: superman` + note (Wound as "Labor of Superman") |
| Terrorize Citizens with Joker Venom | 8 | `extraVillainGroups: 1` |
| Conquer Paradise Island of Themyscira | 11 | `requiredHeroes: wonder-woman`, `heroes`: 4 in solo, notes (Invading Armies, 30 Amazon Warrior bystanders) |
| Kingdom Come | 8 | `sideDeck`: "Mankind Liberation Front" = 2 extra villain groups + 3 bystanders, NOT in the Villain Deck |
| Corrupt the Leaders of Gotham City | 11 | card says "a Gotham City or Arkham Asylum group" → `requiredVillainGroups: gotham-city-underworld` (only match in core) |
| Lash City with Deadly Tornado | 9 | note (Scheme above the Sewers as the "Tornado") |

Only the **Setup** lines are encoded; Twist/Evil Wins text stays on the cards.

## Data completeness

All setup data of the core set is entered (5 Always Leads + 9 Scheme setups, from card photos). The
model still tolerates gaps for future sets: `alwaysLeads?` undefined ⇒ no constraint + a UI note;
`twists?` undefined ⇒ the UI shows "see card" + a note (tested with synthetic cards). BGG answers 403
to automated readers and bypassing its bot protection is not allowed: get card text from the user.

## Model notes

- `Mastermind.alwaysLeads` is the id of a **villain group or a henchman group** (Circe leads the
  henchman group Beastiamorphs). The generator searches both lists across the whole catalogue.
  The rulebook phrases it as "Any 'Rogues' Villain Group": with one group per name in the core set a
  plain id is enough; expansions with several groups of one affiliation would need a richer model.
- `Scheme` setup is structured modifiers, all optional: `twists` (number or fn of players),
  `heroes(p)` (override, `undefined` = keep base), `bystanders` (override), `wounds(p)` (only when the
  scheme limits wounds — by default the whole Wound deck is used), `extraVillainGroups`,
  `extraHenchmanGroups`, `requiredVillainGroups`, `requiredHenchmen`, `requiredHeroes`, `sideDeck`
  (`{name, villainGroups, bystanders}`: a separate deck NOT shuffled into the Villain Deck). Anything
  else goes in `notes`
  (English, displayed as-is). Rulebook: "extra Villain Group" = an 8-card villain group, never henchmen;
  "add a Henchman Group" = all 10 cards, even in solo.
- Names are the official English card names; UI labels are English too.

## Adding an expansion

1. Create `src/data/sets/<set>.ts` exporting a `GameSet` with a unique `id`.
2. Add it to `ALL_SETS` in `src/data/index.ts` — it appears automatically as a checkbox.
3. `npm test`: the data-integrity test checks id uniqueness and that every `alwaysLeads` resolves.
