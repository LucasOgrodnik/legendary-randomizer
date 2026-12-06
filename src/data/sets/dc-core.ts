import type { GameSet } from '../types';

/**
 * Legendary: A DC Deck Building Game — core set (Upper Deck, 2026).
 * Box contents: 5 masterminds, 9 schemes, 7 villain groups, 4 henchman groups, 14 heroes.
 *
 * Sources: official core rulebook (Upper Deck, 2026), Upper Deck's sponsored previews on ICv2, and
 * photos of the physical cards (9 Scheme "Setup" lines, 5 Mastermind "Always Leads" lines).
 * The set is complete for setup purposes.
 */
export const dcCoreSet: GameSet = {
  id: 'dc-core',
  name: 'Legendary DC — Core Set',
  masterminds: [
    { id: 'captain-cold', name: 'Captain Cold', alwaysLeads: 'rogues' },
    { id: 'circe', name: 'Circe', alwaysLeads: 'beastiamorphs' },
    { id: 'deathstroke', name: 'Deathstroke', alwaysLeads: 'titans-for-hire' },
    // Card: Any "Gotham City" or "Arkham Asylum" Villain Group; only one exists in the core set.
    { id: 'the-joker', name: 'The Joker', alwaysLeads: 'gotham-city-underworld' },
    { id: 'lex-luthor', name: 'Lex Luthor', alwaysLeads: 'legion-of-doom' },
  ],
  villainGroups: [
    { id: 'fearsome-five', name: 'Fearsome Five' },
    { id: 'gotham-city-underworld', name: 'Gotham City Underworld' },
    { id: 'legion-of-doom', name: 'Legion of Doom' },
    { id: 'rogues', name: 'Rogues' },
    { id: 'superman-revenge-squad', name: 'Superman Revenge Squad' },
    { id: 'titans-for-hire', name: 'Titans for Hire' },
    { id: 'villainy-inc', name: 'Villainy Inc.' },
  ],
  henchmen: [
    { id: 'beastiamorphs', name: 'Beastiamorphs' },
    { id: 'devoted-goons', name: 'Devoted Goons' },
    { id: 'hive-soldiers', name: 'H.I.V.E. Soldiers' },
    { id: 'the-manhunters', name: 'The Manhunters' },
  ],
  heroes: [
    { id: 'aquaman', name: 'Aquaman' },
    { id: 'batman', name: 'Batman' },
    { id: 'black-canary', name: 'Black Canary' },
    { id: 'cyborg', name: 'Cyborg' },
    { id: 'green-arrow', name: 'Green Arrow' },
    { id: 'green-lantern', name: 'Green Lantern' },
    { id: 'hawkgirl', name: 'Hawkgirl' },
    { id: 'martian-manhunter', name: 'Martian Manhunter', transformed: true },
    { id: 'nightwing', name: 'Nightwing' },
    { id: 'starfire', name: 'Starfire' },
    { id: 'superman', name: 'Superman', transformed: true },
    { id: 'the-flash', name: 'The Flash' },
    { id: 'wonder-woman', name: 'Wonder Woman' },
    { id: 'zatanna', name: 'Zatanna' },
  ],
  schemes: [
    {
      id: 'weaponize-chemo-against-the-city',
      name: 'Weaponize Chemo Against the City',
      twists: 7,
    },
    {
      id: 'break-open-star-labs-virus-bank',
      name: 'Break Open S.T.A.R. Labs Virus Bank',
      twists: 10,
      heroes: (p) => (p === 2 ? 4 : undefined),
    },
    {
      id: 'merge-earth-with-bizarro-world',
      name: 'Merge Earth with Bizarro World',
      twists: 8,
      requiredVillainGroups: ['legion-of-doom'],
      notes: ['Set Bizarro aside (from the Legion of Doom).'],
    },
    {
      id: 'the-12-labors-of-all-star-superman',
      name: 'The 12 Labors of All-Star Superman',
      twists: 11,
      requiredHeroes: ['superman'],
      notes: ['Put a Wound next to the Scheme as a "Labor of Superman."'],
    },
    {
      id: 'terrorize-citizens-with-joker-venom',
      name: 'Terrorize Citizens with Joker Venom',
      twists: 8,
      extraVillainGroups: 1,
    },
    {
      id: 'conquer-paradise-island-of-themyscira',
      name: 'Conquer Paradise Island of Themyscira',
      twists: 11,
      heroes: (p) => (p === 1 ? 4 : undefined),
      requiredHeroes: ['wonder-woman'],
      notes: [
        'The 11 Twists are "Invading Armies."',
        'Use 30 cards in the Bystander Deck as "Amazon Warriors" (before adding the normal number of Bystanders to the Villain Deck).',
      ],
    },
    {
      id: 'kingdom-come',
      name: 'Kingdom Come',
      twists: 8,
      sideDeck: { name: 'Mankind Liberation Front', villainGroups: 2, bystanders: 3 },
      notes: ['Shuffle the two extra Villain Groups and 3 Bystanders into a separate "Mankind Liberation Front" deck.'],
    },
    {
      id: 'corrupt-the-leaders-of-gotham-city',
      name: 'Corrupt the Leaders of Gotham City',
      twists: 11,
      // Card: include a "Gotham City" or "Arkham Asylum" Villain Group; only one exists in the core set.
      requiredVillainGroups: ['gotham-city-underworld'],
    },
    {
      id: 'lash-city-with-deadly-tornado',
      name: 'Lash City with Deadly Tornado',
      twists: 9,
      notes: ['Put this Scheme above the Sewers as the "Tornado."'],
    },
  ],
};
