import type { PlayerCount } from '../data/types';

/** Official setup table by player count (core rulebook). */
export interface BaseSetup {
  villainGroups: number;
  henchmanGroups: number;
  /** Cards taken from each henchman group (solo uses only 3). */
  henchmanCardsPerGroup: number;
  bystanders: number;
  heroes: number;
}

export const BASE_SETUP: Record<PlayerCount, BaseSetup> = {
  1: { villainGroups: 1, henchmanGroups: 1, henchmanCardsPerGroup: 3, bystanders: 1, heroes: 3 },
  2: { villainGroups: 2, henchmanGroups: 1, henchmanCardsPerGroup: 10, bystanders: 2, heroes: 5 },
  3: { villainGroups: 3, henchmanGroups: 1, henchmanCardsPerGroup: 10, bystanders: 8, heroes: 5 },
  4: { villainGroups: 3, henchmanGroups: 2, henchmanCardsPerGroup: 10, bystanders: 8, heroes: 5 },
  5: { villainGroups: 4, henchmanGroups: 2, henchmanCardsPerGroup: 10, bystanders: 12, heroes: 6 },
};

export const MASTER_STRIKES = 5;
export const DEFAULT_WOUNDS = 30;
export const SHIELD_OFFICERS = 30;
