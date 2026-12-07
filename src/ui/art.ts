/**
 * Visual identity of each card for the UI: two colours + an emblem (see Emblem.tsx).
 * Original artwork only (no official card art or logos). Unknown ids fall back to a
 * per-kind default, so a new expansion renders fine before it gets its own entry here.
 */
export type EmblemName =
  | 'bat' | 'bolt' | 'trident' | 'ring' | 'star' | 'arrow' | 'wings' | 'sonic' | 'cyber'
  | 'eye' | 'sun' | 'tiara' | 'bird' | 'hat'
  | 'snowflake' | 'potion' | 'crosshair' | 'grin' | 'hex'
  | 'skull' | 'mask' | 'fist' | 'robot' | 'paw' | 'hazard';

export interface Art {
  /** Main colour. */
  c1: string;
  /** Secondary colour (gradient end / accents). */
  c2: string;
  emblem: EmblemName;
}

export type CardKind = 'mastermind' | 'scheme' | 'villain' | 'henchmen' | 'hero';

const ART: Record<string, Art> = {
  // Heroes
  aquaman: { c1: '#f2a516', c2: '#0f8a5f', emblem: 'trident' },
  batman: { c1: '#3b4250', c2: '#f5c518', emblem: 'bat' },
  'black-canary': { c1: '#1d1d26', c2: '#f4d35e', emblem: 'sonic' },
  cyborg: { c1: '#9aa5b1', c2: '#e53935', emblem: 'cyber' },
  'green-arrow': { c1: '#2e7d32', c2: '#c0ca33', emblem: 'arrow' },
  'green-lantern': { c1: '#00c853', c2: '#0b2416', emblem: 'ring' },
  hawkgirl: { c1: '#c8892c', c2: '#2e7d32', emblem: 'wings' },
  'martian-manhunter': { c1: '#2e7d32', c2: '#1565c0', emblem: 'eye' },
  nightwing: { c1: '#111827', c2: '#1e88e5', emblem: 'bird' },
  starfire: { c1: '#ff6f00', c2: '#8e24aa', emblem: 'star' },
  superman: { c1: '#1565c0', c2: '#d32f2f', emblem: 'sun' },
  'the-flash': { c1: '#c62828', c2: '#ffd600', emblem: 'bolt' },
  'wonder-woman': { c1: '#b71c1c', c2: '#1a237e', emblem: 'tiara' },
  zatanna: { c1: '#311b92', c2: '#e0e0e0', emblem: 'hat' },
  // Masterminds
  'captain-cold': { c1: '#4fc3f7', c2: '#0d47a1', emblem: 'snowflake' },
  circe: { c1: '#7b1fa2', c2: '#00897b', emblem: 'potion' },
  deathstroke: { c1: '#e65100', c2: '#212121', emblem: 'crosshair' },
  'the-joker': { c1: '#6a1b9a', c2: '#43a047', emblem: 'grin' },
  'lex-luthor': { c1: '#2e7d32', c2: '#4a148c', emblem: 'hex' },
  // Villain groups
  'fearsome-five': { c1: '#ad1457', c2: '#311b92', emblem: 'star' },
  'gotham-city-underworld': { c1: '#37474f', c2: '#6a1b9a', emblem: 'mask' },
  'legion-of-doom': { c1: '#33691e', c2: '#1b1b1b', emblem: 'skull' },
  rogues: { c1: '#0277bd', c2: '#c62828', emblem: 'mask' },
  'superman-revenge-squad': { c1: '#b71c1c', c2: '#212121', emblem: 'fist' },
  'titans-for-hire': { c1: '#ef6c00', c2: '#263238', emblem: 'crosshair' },
  'villainy-inc': { c1: '#880e4f', c2: '#f9a825', emblem: 'skull' },
  // Henchmen
  beastiamorphs: { c1: '#6d4c41', c2: '#7b1fa2', emblem: 'paw' },
  'devoted-goons': { c1: '#546e7a', c2: '#6a1b9a', emblem: 'fist' },
  'hive-soldiers': { c1: '#f9a825', c2: '#212121', emblem: 'hex' },
  'the-manhunters': { c1: '#c62828', c2: '#1565c0', emblem: 'robot' },
};

const DEFAULTS: Record<CardKind, Art> = {
  mastermind: { c1: '#6a1b9a', c2: '#1b1b1b', emblem: 'skull' },
  scheme: { c1: '#ef6c00', c2: '#3e2723', emblem: 'hazard' },
  villain: { c1: '#b71c1c', c2: '#1b1b1b', emblem: 'skull' },
  henchmen: { c1: '#455a64', c2: '#1b1b1b', emblem: 'fist' },
  hero: { c1: '#1565c0', c2: '#0d1b3a', emblem: 'star' },
};

export function artFor(id: string, kind: CardKind): Art {
  // Schemes keep one shared look: they are plots, not characters.
  if (kind === 'scheme') return DEFAULTS.scheme;
  return ART[id] ?? DEFAULTS[kind];
}
