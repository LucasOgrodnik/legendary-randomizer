import type { GameSet } from '../types';

/**
 * Legendary: A DC Deck Building Game — core set (Upper Deck, 2026).
 * Box contents: 5 masterminds, 9 schemes, 7 villain groups, 4 henchman groups, 14 heroes.
 *
 * Sources: official core rulebook (Upper Deck, 2026) and Upper Deck's sponsored previews on ICv2.
 * Data still MISSING (not public / not readable online) — fill it from the physical cards:
 *   - "Always Leads" of The Joker, Lex Luthor and Deathstroke;
 *   - 7 of the 9 schemes, and the setup of "Merge Earth with Bizarro World".
 */
export const dcCoreSet: GameSet = {
  id: 'dc-core',
  name: 'Legendary DC — Boîte de base',
  masterminds: [
    { id: 'captain-cold', name: 'Captain Cold', alwaysLeads: 'rogues' },
    { id: 'circe', name: 'Circe', alwaysLeads: 'beastiamorphs' },
    { id: 'deathstroke', name: 'Deathstroke' },
    { id: 'the-joker', name: 'The Joker' },
    { id: 'lex-luthor', name: 'Lex Luthor' },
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
    { id: 'martian-manhunter', name: 'Martian Manhunter' },
    { id: 'nightwing', name: 'Nightwing' },
    { id: 'starfire', name: 'Starfire' },
    { id: 'superman', name: 'Superman' },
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
      id: 'merge-earth-with-bizarro-world',
      name: 'Merge Earth with Bizarro World',
      notes: ['Bizarro peut entrer dans la ville sans être pioché du paquet Vilains (son Embuscade se déclenche).'],
    },
  ],
};
