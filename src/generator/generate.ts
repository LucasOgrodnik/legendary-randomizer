import type {
  GameSet,
  HenchmanGroup,
  Hero,
  Mastermind,
  PlayerCount,
  Scheme,
  VillainGroup,
} from '../data/types';
import { pickOne, shuffle, type Rng } from './random';
import { BASE_SETUP, CARDS_PER_HERO, MASTER_STRIKES } from './rules';

/** A picked card group. `requiredBy` is set when a rule forced it (it can't be rerolled). */
export interface Pick<T> {
  item: T;
  requiredBy?: string;
}

export interface Setup {
  players: PlayerCount;
  setIds: string[];
  mastermind: Mastermind;
  scheme: Scheme;
  villainGroups: Pick<VillainGroup>[];
  henchmen: Pick<HenchmanGroup>[];
  heroes: Pick<Hero>[];
  /** Scheme side deck (not part of the villain deck), when the scheme has one. */
  sideDeck?: { name: string; villainGroups: Pick<VillainGroup>[]; bystanders: number };
  counts: {
    /** Undefined when the scheme's twist count is not in the data yet. */
    twists?: number;
    bystanders: number;
    /** Only set when the scheme limits the wound stack; otherwise use the whole Wound deck. */
    wounds?: number;
    masterStrikes: number;
    henchmanCardsPerGroup: number;
    /** Solo: henchmen from the first group that enter the city before the first turn. */
    henchmenInCity: number;
    cardsPerHero: number;
  };
  notes: string[];
}

/** Ids to keep from a previous setup when still valid (used to reroll a single slot). */
export interface Keep {
  mastermind?: string;
  scheme?: string;
  villainGroups?: string[];
  henchmen?: string[];
  heroes?: string[];
  sideVillainGroups?: string[];
}

export interface GenerateOptions {
  players: PlayerCount;
  /** Sets whose cards may be drawn. */
  setIds: string[];
  /** All known sets (to resolve required cards that sit outside the selected sets). */
  catalogue: GameSet[];
  rng?: Rng;
  keep?: Keep;
  /** Ids that must not be drawn randomly (e.g. the card being rerolled). */
  exclude?: string[];
}

export class SetupError extends Error {}

export function generateSetup(opts: GenerateOptions): Setup {
  const { players, catalogue } = opts;
  const rng = opts.rng ?? Math.random;
  const keep = opts.keep ?? {};
  const exclude = new Set(opts.exclude ?? []);

  const selected = catalogue.filter((s) => opts.setIds.includes(s.id));
  if (selected.length === 0) throw new SetupError('Select at least one set.');

  const pool = {
    masterminds: selected.flatMap((s) => s.masterminds),
    schemes: selected.flatMap((s) => s.schemes),
    villainGroups: selected.flatMap((s) => s.villainGroups),
    henchmen: selected.flatMap((s) => s.henchmen),
    heroes: selected.flatMap((s) => s.heroes),
  };
  const all = {
    villainGroups: catalogue.flatMap((s) => s.villainGroups),
    henchmen: catalogue.flatMap((s) => s.henchmen),
    heroes: catalogue.flatMap((s) => s.heroes),
  };

  const mastermind = pickKeptOrRandom(pool.masterminds, keep.mastermind, exclude, rng, 'Mastermind');
  const scheme = pickKeptOrRandom(pool.schemes, keep.scheme, exclude, rng, 'Scheme');

  const base = BASE_SETUP[players];
  const villainSlots = base.villainGroups + (scheme.extraVillainGroups ?? 0);
  const henchmanSlots = base.henchmanGroups + (scheme.extraHenchmanGroups ?? 0);
  const heroSlots = scheme.heroes?.(players) ?? base.heroes;

  // Required groups: the mastermind's "Always Leads" + whatever the scheme demands.
  const requiredVillains: Pick<VillainGroup>[] = [];
  const requiredHenchmen: Pick<HenchmanGroup>[] = [];
  // Solo rule: ignore the mastermind's "Always Leads".
  const solo = players === 1;
  const lead = `Always led by ${mastermind.name}`;
  const leadId = solo ? undefined : mastermind.alwaysLeads;
  const ledVillain = all.villainGroups.find((v) => v.id === leadId);
  const ledHenchman = all.henchmen.find((h) => h.id === leadId);
  if (ledVillain) requiredVillains.push({ item: ledVillain, requiredBy: lead });
  if (ledHenchman) requiredHenchmen.push({ item: ledHenchman, requiredBy: lead });
  for (const id of scheme.requiredVillainGroups ?? []) {
    const v = all.villainGroups.find((g) => g.id === id);
    if (v) requiredVillains.push({ item: v, requiredBy: `Required by ${scheme.name}` });
  }
  for (const id of scheme.requiredHenchmen ?? []) {
    const h = all.henchmen.find((g) => g.id === id);
    if (h) requiredHenchmen.push({ item: h, requiredBy: `Required by ${scheme.name}` });
  }

  const notes: string[] = [];
  const villainGroups = fill(pool.villainGroups, requiredVillains, villainSlots, keep.villainGroups, exclude, rng, 'Villain Groups');
  const henchmen = fill(pool.henchmen, requiredHenchmen, henchmanSlots, keep.henchmen, exclude, rng, 'Henchman Groups');
  const requiredHeroes: Pick<Hero>[] = [];
  for (const id of scheme.requiredHeroes ?? []) {
    const h = all.heroes.find((x) => x.id === id);
    if (h) requiredHeroes.push({ item: h, requiredBy: `Required by ${scheme.name}` });
  }
  const heroes = fill(pool.heroes, requiredHeroes, heroSlots, keep.heroes, exclude, rng, 'Heroes');

  let sideDeck: Setup['sideDeck'];
  if (scheme.sideDeck) {
    const used = new Set(villainGroups.map((p) => p.item.id));
    sideDeck = {
      name: scheme.sideDeck.name,
      bystanders: scheme.sideDeck.bystanders,
      villainGroups: fill(
        pool.villainGroups.filter((v) => !used.has(v.id)),
        [],
        scheme.sideDeck.villainGroups,
        keep.sideVillainGroups,
        exclude,
        rng,
        'Villain Groups',
      ),
    };
  }

  if (villainGroups.length > villainSlots) {
    notes.push(`Required groups exceed the usual count: ${villainGroups.length} Villain Groups instead of ${villainSlots}.`);
  }
  if (henchmen.length > henchmanSlots) {
    notes.push(`Required groups exceed the usual count: ${henchmen.length} Henchman Groups instead of ${henchmanSlots}.`);
  }
  if (solo) {
    notes.push(
      `Solo: 2 ${henchmen[0]?.item.name} in the Villain Deck; 2 more enter the city before your first turn; the other 6 are not used.`,
      "Solo: ignore the Mastermind's Always Leads.",
      'Solo: after each Scheme Twist, put a Hero from the HQ that costs 6 or less on the bottom of the Hero Deck.',
    );
    if (henchmen.length > 1) notes.push('Solo: Henchman Groups added by the Scheme use all 10 cards.');
  }
  if (!solo && !mastermind.alwaysLeads) {
    notes.push(`${mastermind.name}'s Always Leads group is not in the app yet: check the card and add that group.`);
  }
  if (scheme.twists === undefined) {
    notes.push(`Twist count for ${scheme.name} is not in the app yet: read the Scheme card.`);
  }
  const transformed = heroes.filter((p) => p.item.transformed).map((p) => p.item.name);
  if (transformed.length > 0) {
    notes.push(
      `Set aside the "Transformed" cards of ${transformed.join(' and ')} in the Transformation Pile (not in the Hero Deck).`,
    );
  }
  notes.push(...(scheme.notes ?? []));

  return {
    players,
    setIds: selected.map((s) => s.id),
    mastermind,
    scheme,
    villainGroups,
    henchmen,
    heroes,
    sideDeck,
    counts: {
      twists: typeof scheme.twists === 'function' ? scheme.twists(players) : scheme.twists,
      bystanders: scheme.bystanders ?? base.bystanders,
      wounds: scheme.wounds?.(players),
      masterStrikes: MASTER_STRIKES,
      henchmanCardsPerGroup: base.henchmanCardsPerGroup,
      henchmenInCity: base.henchmenInCity,
      cardsPerHero: CARDS_PER_HERO,
    },
    notes,
  };
}

export type RerollTarget =
  | { kind: 'mastermind' }
  | { kind: 'scheme' }
  | { kind: 'villainGroups' | 'henchmen' | 'heroes' | 'sideVillainGroups'; id: string };

/**
 * Redraw one element of a setup, keeping everything else that is still valid.
 * Required picks are never carried over as "kept" so that rerolling the mastermind
 * or scheme drops the groups they forced.
 */
export function reroll(
  setup: Setup,
  target: RerollTarget,
  catalogue: GameSet[],
  rng: Rng = Math.random,
): Setup {
  const free = <T extends { id: string }>(picks: Pick<T>[]) =>
    picks.filter((p) => !p.requiredBy).map((p) => p.item.id);
  const keep: Keep = {
    mastermind: setup.mastermind.id,
    scheme: setup.scheme.id,
    villainGroups: free(setup.villainGroups),
    henchmen: free(setup.henchmen),
    heroes: free(setup.heroes),
    sideVillainGroups: setup.sideDeck ? free(setup.sideDeck.villainGroups) : undefined,
  };
  let exclude: string[];
  if (target.kind === 'mastermind' || target.kind === 'scheme') {
    exclude = [setup[target.kind].id];
    delete keep[target.kind];
  } else {
    exclude = [target.id];
    keep[target.kind] = keep[target.kind]?.filter((id) => id !== target.id);
  }
  let next: Setup;
  try {
    next = generateSetup({ players: setup.players, setIds: setup.setIds, catalogue, rng, keep, exclude });
  } catch (e) {
    // Nothing else to draw: retry allowing the excluded card back.
    if (!(e instanceof SetupError)) throw e;
    next = generateSetup({ players: setup.players, setIds: setup.setIds, catalogue, rng, keep });
  }
  // Keep every surviving card on its row so the new card replaces the old one in place.
  next.villainGroups = keepPositions(setup.villainGroups, next.villainGroups);
  next.henchmen = keepPositions(setup.henchmen, next.henchmen);
  next.heroes = keepPositions(setup.heroes, next.heroes);
  if (next.sideDeck && setup.sideDeck) {
    next.sideDeck.villainGroups = keepPositions(setup.sideDeck.villainGroups, next.sideDeck.villainGroups);
  }
  return next;
}

/**
 * Reorder `next` so that picks also present in `prev` stay at their previous index, and new picks
 * fill the freed rows in order. Extra new picks (e.g. a scheme adding a group) go at the end.
 */
function keepPositions<T extends { id: string }>(prev: Pick<T>[], next: Pick<T>[]): Pick<T>[] {
  const nextIds = new Set(next.map((p) => p.item.id));
  const prevIds = new Set(prev.map((p) => p.item.id));
  const fresh = next.filter((p) => !prevIds.has(p.item.id));
  const out: Pick<T>[] = [];
  for (const old of prev) {
    if (nextIds.has(old.item.id)) out.push(next.find((p) => p.item.id === old.item.id)!);
    else if (fresh.length > 0) out.push(fresh.shift()!);
  }
  return [...out, ...fresh];
}

function pickKeptOrRandom<T extends { id: string }>(
  pool: T[],
  keptId: string | undefined,
  exclude: Set<string>,
  rng: Rng,
  label: string,
): T {
  const kept = keptId ? pool.find((x) => x.id === keptId) : undefined;
  if (kept) return kept;
  const candidates = pool.filter((x) => !exclude.has(x.id));
  if (candidates.length === 0) throw new SetupError(`No ${label} available.`);
  return pickOne(candidates, rng);
}

/** Required picks first, then still-valid kept ids, then random picks, without duplicates. */
function fill<T extends { id: string }>(
  pool: T[],
  required: Pick<T>[],
  slots: number,
  keptIds: string[] | undefined,
  exclude: Set<string>,
  rng: Rng,
  label: string,
): Pick<T>[] {
  const out: Pick<T>[] = [];
  const used = new Set<string>();
  for (const r of required) {
    if (!used.has(r.item.id)) {
      out.push(r);
      used.add(r.item.id);
    }
  }
  for (const id of keptIds ?? []) {
    if (out.length >= slots) break;
    const item = pool.find((x) => x.id === id);
    if (item && !used.has(id)) {
      out.push({ item });
      used.add(id);
    }
  }
  const candidates = shuffle(pool.filter((x) => !used.has(x.id) && !exclude.has(x.id)), rng);
  while (out.length < slots) {
    const next = candidates.shift();
    if (!next) throw new SetupError(`Not enough ${label} in the selected sets (${slots} needed).`);
    out.push({ item: next });
    used.add(next.id);
  }
  return out;
}
