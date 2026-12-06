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
  if (selected.length === 0) throw new SetupError('Sélectionne au moins une extension.');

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
  };

  const mastermind = pickKeptOrRandom(pool.masterminds, keep.mastermind, exclude, rng, 'cerveau');
  const scheme = pickKeptOrRandom(pool.schemes, keep.scheme, exclude, rng, 'manigance');

  const base = BASE_SETUP[players];
  const villainSlots = base.villainGroups + (scheme.extraVillainGroups ?? 0);
  const henchmanSlots = base.henchmanGroups + (scheme.extraHenchmanGroups ?? 0);
  const heroSlots = scheme.heroes?.(players) ?? base.heroes;

  // Required groups: the mastermind's "Always Leads" + whatever the scheme demands.
  const requiredVillains: Pick<VillainGroup>[] = [];
  const requiredHenchmen: Pick<HenchmanGroup>[] = [];
  // Solo rule: ignore the mastermind's "Always Leads".
  const solo = players === 1;
  const lead = `Toujours mené par ${mastermind.name}`;
  const leadId = solo ? undefined : mastermind.alwaysLeads;
  const ledVillain = all.villainGroups.find((v) => v.id === leadId);
  const ledHenchman = all.henchmen.find((h) => h.id === leadId);
  if (ledVillain) requiredVillains.push({ item: ledVillain, requiredBy: lead });
  if (ledHenchman) requiredHenchmen.push({ item: ledHenchman, requiredBy: lead });
  for (const id of scheme.requiredVillainGroups ?? []) {
    const v = all.villainGroups.find((g) => g.id === id);
    if (v) requiredVillains.push({ item: v, requiredBy: `Exigé par ${scheme.name}` });
  }
  for (const id of scheme.requiredHenchmen ?? []) {
    const h = all.henchmen.find((g) => g.id === id);
    if (h) requiredHenchmen.push({ item: h, requiredBy: `Exigé par ${scheme.name}` });
  }

  const notes: string[] = [];
  const villainGroups = fill(pool.villainGroups, requiredVillains, villainSlots, keep.villainGroups, exclude, rng, 'groupes de Vilains');
  const henchmen = fill(pool.henchmen, requiredHenchmen, henchmanSlots, keep.henchmen, exclude, rng, 'groupes de Sbires');
  const heroes = fill(pool.heroes, [], heroSlots, keep.heroes, exclude, rng, 'Héros');

  if (villainGroups.length > villainSlots) {
    notes.push(`Groupes obligatoires en surnombre : ${villainGroups.length} groupes de Vilains au lieu de ${villainSlots}.`);
  }
  if (henchmen.length > henchmanSlots) {
    notes.push(`Groupes obligatoires en surnombre : ${henchmen.length} groupes de Sbires au lieu de ${henchmanSlots}.`);
  }
  if (solo) {
    notes.push(
      `Solo : 2 Sbires de « ${henchmen[0]?.item.name} » dans le paquet Vilains, 2 autres entrent dans la ville avant le 1er tour ; les 6 restants ne servent pas.`,
      'Solo : on ignore le « Always Leads » du Cerveau.',
      'Solo : après chaque Rebondissement, placez un Héros du QG coûtant 6 ou moins sous la pioche Héros.',
    );
    if (henchmen.length > 1) notes.push('Solo : les groupes de Sbires ajoutés par la Manigance utilisent leurs 10 cartes.');
  }
  if (!solo && !mastermind.alwaysLeads) {
    notes.push(`« Always Leads » de ${mastermind.name} pas encore saisi : vérifiez la carte et ajoutez ce groupe.`);
  }
  if (scheme.twists === undefined) {
    notes.push(`Nombre de Rebondissements de ${scheme.name} pas encore saisi : lisez la carte Manigance.`);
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
  | { kind: 'villainGroups' | 'henchmen' | 'heroes'; id: string };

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
  };
  let exclude: string[];
  if (target.kind === 'mastermind' || target.kind === 'scheme') {
    exclude = [setup[target.kind].id];
    delete keep[target.kind];
  } else {
    exclude = [target.id];
    keep[target.kind] = keep[target.kind]?.filter((id) => id !== target.id);
  }
  try {
    return generateSetup({ players: setup.players, setIds: setup.setIds, catalogue, rng, keep, exclude });
  } catch (e) {
    // Nothing else to draw: retry allowing the excluded card back.
    if (e instanceof SetupError) {
      return generateSetup({ players: setup.players, setIds: setup.setIds, catalogue, rng, keep });
    }
    throw e;
  }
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
  if (candidates.length === 0) throw new SetupError(`Aucun(e) ${label} disponible.`);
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
    if (!next) throw new SetupError(`Pas assez de ${label} dans les extensions choisies (${slots} requis).`);
    out.push({ item: next });
    used.add(next.id);
  }
  return out;
}
