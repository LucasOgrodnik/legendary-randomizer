import type { PlayerCount } from '../data/types';

/** Official setup table by player count (Legendary DC core rulebook, "Game Setup"). */
export interface BaseSetup {
  villainGroups: number;
  henchmanGroups: number;
  /** Henchman cards per group shuffled into the villain deck. */
  henchmanCardsPerGroup: number;
  /** Henchman cards (same group) that enter the city before the first turn — solo only. */
  henchmenInCity: number;
  bystanders: number;
  heroes: number;
}

export const BASE_SETUP: Record<PlayerCount, BaseSetup> = {
  1: { villainGroups: 1, henchmanGroups: 1, henchmanCardsPerGroup: 2, henchmenInCity: 2, bystanders: 1, heroes: 3 },
  2: { villainGroups: 2, henchmanGroups: 1, henchmanCardsPerGroup: 10, henchmenInCity: 0, bystanders: 2, heroes: 5 },
  3: { villainGroups: 3, henchmanGroups: 1, henchmanCardsPerGroup: 10, henchmenInCity: 0, bystanders: 8, heroes: 5 },
  4: { villainGroups: 4, henchmanGroups: 2, henchmanCardsPerGroup: 10, henchmenInCity: 0, bystanders: 8, heroes: 5 },
  5: { villainGroups: 5, henchmanGroups: 2, henchmanCardsPerGroup: 10, henchmenInCity: 0, bystanders: 16, heroes: 6 },
};

export const MASTER_STRIKES = 5;
/** Cards per hero in the hero deck. */
export const CARDS_PER_HERO = 14;
/** Personal starting deck: 8 Checkmate Pawns + 4 Checkmate Knights. */
export const STARTING_PAWNS = 8;
export const STARTING_KNIGHTS = 4;
