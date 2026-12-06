import { describe, expect, it } from 'vitest';
import { ALL_SETS, type PlayerCount } from '../data';
import { generateSetup, reroll, type Setup } from './generate';
import { seededRng } from './random';
import { BASE_SETUP } from './rules';

const gen = (players: PlayerCount, seed: number, keep = {}) =>
  generateSetup({ players, setIds: ['core'], catalogue: ALL_SETS, rng: seededRng(seed), keep });

const ids = (s: Setup) => ({
  v: s.villainGroups.map((p) => p.item.id),
  h: s.henchmen.map((p) => p.item.id),
  he: s.heroes.map((p) => p.item.id),
});

describe('data integrity', () => {
  it('has unique ids and resolvable Always Leads', () => {
    const all = ALL_SETS.flatMap((s) => [...s.masterminds, ...s.schemes, ...s.villainGroups, ...s.henchmen, ...s.heroes]);
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    const groups = new Set(ALL_SETS.flatMap((s) => [...s.villainGroups, ...s.henchmen]).map((g) => g.id));
    for (const m of ALL_SETS.flatMap((s) => s.masterminds)) expect(groups.has(m.alwaysLeads)).toBe(true);
  });
});

describe('generateSetup', () => {
  it('respects counts, uniqueness and mastermind lead for many draws', () => {
    for (let seed = 0; seed < 300; seed++) {
      const players = ((seed % 5) + 1) as PlayerCount;
      const s = gen(players, seed);
      const { v, h, he } = ids(s);
      for (const list of [v, h, he]) expect(new Set(list).size).toBe(list.length);
      expect([...v, ...h]).toContain(s.mastermind.alwaysLeads);
      const base = BASE_SETUP[players];
      const expectedHeroes = s.scheme.heroes?.(players) ?? base.heroes;
      expect(he).toHaveLength(expectedHeroes);
      expect(v.length).toBeGreaterThanOrEqual(base.villainGroups + (s.scheme.extraVillainGroups ?? 0));
      expect(h.length).toBeGreaterThanOrEqual(base.henchmanGroups + (s.scheme.extraHenchmanGroups ?? 0));
    }
  });

  it('applies Secret Invasion rules', () => {
    const s = gen(3, 1, { scheme: 'secret-invasion-of-the-skrull-shapeshifters', mastermind: 'magneto' });
    expect(ids(s).v).toEqual(expect.arrayContaining(['skrulls', 'brotherhood']));
    expect(s.heroes).toHaveLength(6);
  });

  it('overflows slots when required groups exceed them (solo)', () => {
    const s = gen(1, 2, { scheme: 'secret-invasion-of-the-skrull-shapeshifters', mastermind: 'loki' });
    expect(ids(s).v.sort()).toEqual(['enemies-of-asgard', 'skrulls']);
    expect(s.notes.some((n) => n.includes('surnombre'))).toBe(true);
  });

  it('applies player-dependent scheme values', () => {
    expect(gen(2, 3, { scheme: 'super-hero-civil-war' }).heroes).toHaveLength(4);
    expect(gen(4, 3, { scheme: 'super-hero-civil-war' }).counts.twists).toBe(5);
    expect(gen(3, 3, { scheme: 'super-hero-civil-war' }).counts.twists).toBe(8);
    expect(gen(4, 3, { scheme: 'legacy-virus' }).counts.wounds).toBe(24);
    expect(gen(2, 3, { scheme: 'negative-zone-prison-breakout', mastermind: 'loki' }).henchmen).toHaveLength(2);
  });

  it('puts Doombot Legion in henchmen for Dr. Doom', () => {
    const s = gen(2, 4, { mastermind: 'dr-doom' });
    expect(s.henchmen[0]).toMatchObject({ item: { id: 'doombot-legion' }, requiredBy: expect.any(String) });
  });
});

describe('reroll', () => {
  it('changes only the targeted hero', () => {
    const s = gen(3, 5);
    const target = s.heroes[1]!.item.id;
    const r = reroll(s, { kind: 'heroes', id: target }, ALL_SETS, seededRng(9));
    expect(ids(r).he).not.toContain(target);
    expect(ids(r).he.filter((id) => ids(s).he.includes(id))).toHaveLength(s.heroes.length - 1);
    expect(r.mastermind.id).toBe(s.mastermind.id);
    expect(ids(r).v).toEqual(ids(s).v);
  });

  it('drops the old lead group when the mastermind is rerolled', () => {
    const s = gen(2, 6, { mastermind: 'magneto', scheme: 'portals-to-the-dark-dimension' });
    const r = reroll(s, { kind: 'mastermind' }, ALL_SETS, seededRng(1));
    expect(r.mastermind.id).not.toBe('magneto');
    expect([...ids(r).v, ...ids(r).h]).toContain(r.mastermind.alwaysLeads);
    expect(r.villainGroups.length).toBe(2);
  });
});
