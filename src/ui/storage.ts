import { ALL_SETS, type PlayerCount } from '../data';
import { generateSetup, type Keep, type Setup } from '../generator/generate';

const KEY = 'legendary-randomizer:v2';

export interface Settings {
  players: PlayerCount;
  setIds: string[];
}

interface Saved {
  settings: Settings;
  last?: Keep;
}

export const DEFAULT_SETTINGS: Settings = { players: 2, setIds: ALL_SETS.map((s) => s.id) };

/** Only ids are stored; the setup is rebuilt from them (all kept ⇒ deterministic). */
export function load(): { settings: Settings; setup?: Setup } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { settings: DEFAULT_SETTINGS };
    const saved = JSON.parse(raw) as Saved;
    const settings = { ...DEFAULT_SETTINGS, ...saved.settings };
    settings.setIds = settings.setIds.filter((id) => ALL_SETS.some((s) => s.id === id));
    if (settings.setIds.length === 0) settings.setIds = DEFAULT_SETTINGS.setIds;
    const setup = saved.last ? rebuildSetup(settings, saved.last) : undefined;
    return { settings, setup };
  } catch {
    return { settings: DEFAULT_SETTINGS };
  }
}

/** The ids that fully describe a setup: required picks are re-derived from mastermind + scheme. */
export function toKeep(setup: Setup): Keep {
  return {
    mastermind: setup.mastermind.id,
    scheme: setup.scheme.id,
    villainGroups: setup.villainGroups.filter((p) => !p.requiredBy).map((p) => p.item.id),
    henchmen: setup.henchmen.filter((p) => !p.requiredBy).map((p) => p.item.id),
    heroes: setup.heroes.filter((p) => !p.requiredBy).map((p) => p.item.id),
    sideVillainGroups: setup.sideDeck?.villainGroups.map((p) => p.item.id),
  };
}

/** Rebuilds a setup from its ids (everything kept ⇒ deterministic). May throw SetupError. */
export function rebuildSetup(settings: Settings, keep: Keep): Setup {
  return generateSetup({ ...settings, catalogue: ALL_SETS, keep });
}

export function save(settings: Settings, setup?: Setup) {
  const last: Keep | undefined = setup && toKeep(setup);
  try {
    localStorage.setItem(KEY, JSON.stringify({ settings, last } satisfies Saved));
  } catch {
    /* storage full or disabled: ignore */
  }
}
