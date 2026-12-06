/** Card data model. Ids are kebab-case and unique across ALL sets. */

export type PlayerCount = 1 | 2 | 3 | 4 | 5;

export interface GameSet {
  id: string;
  name: string;
  masterminds: Mastermind[];
  schemes: Scheme[];
  villainGroups: VillainGroup[];
  henchmen: HenchmanGroup[];
  heroes: Hero[];
}

export interface Mastermind {
  id: string;
  name: string;
  /**
   * "Always Leads": id of a villain group OR a henchman group that must be in the villain deck
   * (ignored in solo). Undefined = not yet entered from the card: no constraint applied.
   */
  alwaysLeads?: string;
}

export interface VillainGroup {
  id: string;
  name: string;
}

export interface HenchmanGroup {
  id: string;
  name: string;
}

export interface Hero {
  id: string;
  name: string;
  /**
   * Has extra "Transformed" cards on top of its 14 Hero Deck cards. They are set aside in the
   * Transformation Pile, never shuffled into the Hero Deck.
   */
  transformed?: boolean;
}

/**
 * A scheme's setup, expressed as structured modifiers applied on top of the
 * player-count table (see generator/rules.ts). Anything that cannot be modelled
 * goes into `notes` and is shown verbatim to the players.
 */
export interface Scheme {
  id: string;
  name: string;
  /**
   * Number of Scheme Twists, possibly depending on player count.
   * Undefined = not yet entered from the card (the UI says to read the card).
   */
  twists?: number | ((players: PlayerCount) => number);
  /** Replaces the base hero count. */
  heroes?: (players: PlayerCount) => number | undefined;
  /** Replaces the base number of bystanders in the villain deck. */
  bystanders?: number;
  /** Replaces the default wound stack (30). */
  wounds?: (players: PlayerCount) => number;
  extraVillainGroups?: number;
  extraHenchmanGroups?: number;
  /** Villain group ids that must be in the villain deck (they take normal slots first). */
  requiredVillainGroups?: string[];
  /** Henchman group ids that must be in the villain deck. */
  requiredHenchmen?: string[];
  /** Hero ids that must be in the hero deck (they take normal hero slots first). */
  requiredHeroes?: string[];
  /**
   * A separate deck built at setup from extra villain groups + bystanders, NOT shuffled into the
   * villain deck (e.g. Kingdom Come's "Mankind Liberation Front").
   */
  sideDeck?: { name: string; villainGroups: number; bystanders: number };
  /** Human-readable setup reminders (English). */
  notes?: string[];
}
