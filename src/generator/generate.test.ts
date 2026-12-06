import { describe, expect, it } from 'vitest';
import { ALL_SETS, type GameSet, type PlayerCount } from '../data';
import { generateSetup, reroll, type Setup } from './generate';
import { seededRng } from './random';
import { BASE_SETUP } from './rules';

const SET = 'dc-core';
const gen = (players: PlayerCount, seed: number, keep = {}, catalogue: GameSet[] = ALL_SETS) =>
  generateSetup({ players, setIds: [SET], catalogue, rng: seededRng(seed), keep });

const ids = (s: Setup) => ({
  v: s.villainGroups.map((p) => p.item.id),
  h: s.henchmen.map((p) => p.item.id),
  he: s.heroes.map((p) => p.item.id),
});

/** Catalogue with one synthetic scheme, to exercise scheme modifiers independently of real data. */
const withScheme = (scheme: GameSet['schemes'][number]): GameSet[] =>
  ALL_SETS.map((s) => (s.id === SET ? { ...s, schemes: [...s.schemes, scheme] } : s));

describe('data integrity', () => {
  it('has unique ids and resolvable Always Leads', () => {
    const all = ALL_SETS.flatMap((s) => [...s.masterminds, ...s.schemes, ...s.villainGroups, ...s.henchmen, ...s.heroes]);
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    const groups = new Set(ALL_SETS.flatMap((s) => [...s.villainGroups, ...s.henchmen]).map((g) => g.id));
    for (const m of ALL_SETS.flatMap((s) => s.masterminds)) {
      if (m.alwaysLeads) expect(groups.has(m.alwaysLeads)).toBe(true);
    }
  });

  it('matches the DC core box contents', () => {
    const dc = ALL_SETS.find((s) => s.id === SET)!;
    expect(dc.masterminds).toHaveLength(5);
    expect(dc.villainGroups).toHaveLength(7);
    expect(dc.henchmen).toHaveLength(4);
    expect(dc.heroes).toHaveLength(14);
    expect(dc.schemes.length).toBeLessThanOrEqual(9);
  });
});

describe('generateSetup', () => {
  it('respects the setup table, uniqueness and Always Leads for many draws', () => {
    for (let seed = 0; seed < 300; seed++) {
      const players = ((seed % 5) + 1) as PlayerCount;
      const s = gen(players, seed);
      const { v, h, he } = ids(s);
      for (const list of [v, h, he]) expect(new Set(list).size).toBe(list.length);
      const base = BASE_SETUP[players];
      expect(v).toHaveLength(base.villainGroups);
      expect(h).toHaveLength(base.henchmanGroups);
      expect(he).toHaveLength(base.heroes);
      expect(s.counts.bystanders).toBe(base.bystanders);
      if (players > 1 && s.mastermind.alwaysLeads) expect([...v, ...h]).toContain(s.mastermind.alwaysLeads);
    }
  });

  it('uses the DC table: 4 villain groups at 4 players, 5 groups and 16 bystanders at 5', () => {
    expect(gen(4, 1).villainGroups).toHaveLength(4);
    const five = gen(5, 1);
    expect(five.villainGroups).toHaveLength(5);
    expect(five.counts.bystanders).toBe(16);
    expect(five.heroes).toHaveLength(6);
  });

  it('puts the Beastiamorphs in henchmen for Circe, Rogues in villains for Captain Cold', () => {
    expect(gen(2, 4, { mastermind: 'circe' }).henchmen[0]).toMatchObject({
      item: { id: 'beastiamorphs' },
      requiredBy: expect.any(String),
    });
    expect(ids(gen(3, 4, { mastermind: 'captain-cold' })).v).toContain('rogues');
  });

  it('ignores Always Leads in solo and splits henchmen 2 + 2', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = gen(1, seed, { mastermind: 'captain-cold' });
      expect(s.villainGroups.every((p) => !p.requiredBy)).toBe(true);
      expect(s.counts.henchmanCardsPerGroup).toBe(2);
      expect(s.counts.henchmenInCity).toBe(2);
    }
  });

  it('flags missing data instead of inventing it', () => {
    const s = gen(2, 1, { mastermind: 'the-joker', scheme: 'merge-earth-with-bizarro-world' });
    expect(s.counts.twists).toBeUndefined();
    expect(s.notes.join(' ')).toMatch(/Always Leads.*The Joker/);
    expect(s.notes.join(' ')).toMatch(/Rebondissements/);
    expect(gen(2, 1, { scheme: 'weaponize-chemo-against-the-city' }).counts.twists).toBe(7);
  });

  it('applies scheme modifiers (synthetic scheme)', () => {
    const cat = withScheme({
      id: 'test-scheme',
      name: 'Test',
      twists: (p) => (p >= 4 ? 5 : 8),
      heroes: (p) => (p === 2 ? 4 : undefined),
      bystanders: 12,
      wounds: (p) => 6 * p,
      extraHenchmanGroups: 1,
      requiredVillainGroups: ['legion-of-doom'],
    });
    const two = gen(2, 3, { scheme: 'test-scheme', mastermind: 'captain-cold' }, cat);
    expect(two.heroes).toHaveLength(4);
    expect(two.henchmen).toHaveLength(2);
    expect(two.counts).toMatchObject({ twists: 8, bystanders: 12, wounds: 12 });
    expect(ids(two).v.sort()).toEqual(['legion-of-doom', 'rogues']);
    expect(gen(4, 3, { scheme: 'test-scheme' }, cat).counts.twists).toBe(5);

    // Solo: required group still forced; extra henchman group noted as 10 cards.
    const solo = gen(1, 3, { scheme: 'test-scheme' }, cat);
    expect(ids(solo).v).toEqual(['legion-of-doom']);
    expect(solo.henchmen).toHaveLength(2);
    expect(solo.notes.some((n) => n.includes('10 cartes'))).toBe(true);
  });

  it('overflows slots when required groups exceed them', () => {
    const cat = withScheme({ id: 'test-scheme', name: 'Test', twists: 8, requiredVillainGroups: ['legion-of-doom'] });
    const s = gen(2, 2, { scheme: 'test-scheme', mastermind: 'captain-cold' }, cat);
    expect(ids(s).v.sort()).toEqual(['legion-of-doom', 'rogues']);
    const cat2 = withScheme({
      id: 'test-scheme',
      name: 'Test',
      twists: 8,
      requiredVillainGroups: ['legion-of-doom', 'villainy-inc'],
    });
    const o = gen(2, 2, { scheme: 'test-scheme', mastermind: 'captain-cold' }, cat2);
    expect(o.villainGroups).toHaveLength(3);
    expect(o.notes.some((n) => n.includes('surnombre'))).toBe(true);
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
    const s = gen(2, 6, { mastermind: 'captain-cold' });
    expect(ids(s).v).toContain('rogues');
    for (let seed = 0; seed < 20; seed++) {
      const r = reroll(s, { kind: 'mastermind' }, ALL_SETS, seededRng(seed));
      expect(r.mastermind.id).not.toBe('captain-cold');
      expect(r.villainGroups).toHaveLength(2);
      if (r.mastermind.alwaysLeads) expect([...ids(r).v, ...ids(r).h]).toContain(r.mastermind.alwaysLeads);
    }
  });
});
