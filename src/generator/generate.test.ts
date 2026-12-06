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
    expect(dc.schemes).toHaveLength(9);
    for (const m of dc.masterminds) expect(m.alwaysLeads).toBeDefined();
    for (const sc of dc.schemes) expect(sc.twists).toBeDefined();
    // 11 Scheme Twist cards in the box.
    for (const sc of dc.schemes) expect(sc.twists).toBeLessThanOrEqual(11);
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
      expect(v.length).toBeGreaterThanOrEqual(base.villainGroups + (s.scheme.extraVillainGroups ?? 0));
      expect(v.length).toBeLessThanOrEqual(base.villainGroups + (s.scheme.extraVillainGroups ?? 0) + 1);
      expect(h).toHaveLength(base.henchmanGroups + (s.scheme.extraHenchmanGroups ?? 0));
      expect(he).toHaveLength(s.scheme.heroes?.(players) ?? base.heroes);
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
    expect(ids(gen(3, 4, { mastermind: 'lex-luthor' })).v).toContain('legion-of-doom');
    expect(ids(gen(3, 4, { mastermind: 'the-joker' })).v).toContain('gotham-city-underworld');
    expect(ids(gen(3, 4, { mastermind: 'deathstroke' })).v).toContain('titans-for-hire');
  });

  it('ignores Always Leads in solo and splits henchmen 2 + 2', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = gen(1, seed, { mastermind: 'captain-cold', scheme: 'weaponize-chemo-against-the-city' });
      expect(s.villainGroups.every((p) => !p.requiredBy)).toBe(true);
      expect(s.counts.henchmanCardsPerGroup).toBe(2);
      expect(s.counts.henchmenInCity).toBe(2);
    }
  });

  it('flags missing data instead of inventing it', () => {
    const cat = withScheme({ id: 'test-scheme', name: 'Test' }).map((set) =>
      set.id === SET ? { ...set, masterminds: [...set.masterminds, { id: 'test-mm', name: 'Test MM' }] } : set,
    );
    const s = gen(2, 1, { mastermind: 'test-mm', scheme: 'test-scheme' }, cat);
    expect(s.counts.twists).toBeUndefined();
    expect(s.notes.join(' ')).toMatch(/Test MM's Always Leads/);
    expect(s.notes.join(' ')).toMatch(/Twist count/);
  });

  it('applies the real DC scheme setups', () => {
    const cc = { mastermind: 'captain-cold' };
    expect(gen(2, 1, { scheme: 'weaponize-chemo-against-the-city' }).counts.twists).toBe(7);

    const star2 = gen(2, 1, { scheme: 'break-open-star-labs-virus-bank' });
    expect(star2.counts.twists).toBe(10);
    expect(star2.heroes).toHaveLength(4);
    expect(gen(3, 1, { scheme: 'break-open-star-labs-virus-bank' }).heroes).toHaveLength(5);

    const bizarro = gen(2, 1, { ...cc, scheme: 'merge-earth-with-bizarro-world' });
    expect(bizarro.counts.twists).toBe(8);
    expect(ids(bizarro).v.sort()).toEqual(['legion-of-doom', 'rogues']);

    for (const players of [1, 2, 5] as PlayerCount[]) {
      const labors = gen(players, 2, { scheme: 'the-12-labors-of-all-star-superman' });
      expect(labors.counts.twists).toBe(11);
      expect(labors.heroes[0]).toMatchObject({ item: { id: 'superman' }, requiredBy: expect.any(String) });
      expect(labors.heroes).toHaveLength(BASE_SETUP[players].heroes);
    }

    expect(gen(2, 1, { scheme: 'terrorize-citizens-with-joker-venom' }).villainGroups).toHaveLength(3);

    const themy1 = gen(1, 3, { scheme: 'conquer-paradise-island-of-themyscira' });
    expect(themy1.heroes).toHaveLength(4);
    expect(ids(themy1).he).toContain('wonder-woman');
    expect(gen(3, 3, { scheme: 'conquer-paradise-island-of-themyscira' }).heroes).toHaveLength(5);

    expect(ids(gen(3, 1, { scheme: 'corrupt-the-leaders-of-gotham-city' })).v).toContain('gotham-city-underworld');
    expect(gen(2, 1, { scheme: 'lash-city-with-deadly-tornado' }).counts.twists).toBe(9);
  });

  it('reminds to set aside Transformed cards for Superman and Martian Manhunter only', () => {
    const s = gen(2, 1, { scheme: 'the-12-labors-of-all-star-superman' });
    const note = s.notes.find((n) => n.includes('Transformation Pile'));
    expect(note).toContain('Superman');
    const hasMm = ids(s).he.includes('martian-manhunter');
    expect(note!.includes('Martian Manhunter')).toBe(hasMm);
    for (let seed = 0; seed < 50; seed++) {
      const r = gen(2, seed, { scheme: 'weaponize-chemo-against-the-city' });
      const expected = ids(r).he.some((id) => id === 'superman' || id === 'martian-manhunter');
      expect(r.notes.some((n) => n.includes('Transformation Pile'))).toBe(expected);
    }
  });

  it('builds the Kingdom Come side deck from groups not in the Villain Deck', () => {
    for (let seed = 0; seed < 50; seed++) {
      const players = ((seed % 5) + 1) as PlayerCount;
      const s = gen(players, seed, { scheme: 'kingdom-come' });
      expect(s.villainGroups).toHaveLength(BASE_SETUP[players].villainGroups);
      const side = s.sideDeck!.villainGroups.map((p) => p.item.id);
      expect(side).toHaveLength(2);
      expect(new Set([...ids(s).v, ...side]).size).toBe(s.villainGroups.length + 2);
      expect(s.sideDeck!.bystanders).toBe(3);
    }
    expect(gen(2, 1, { scheme: 'lash-city-with-deadly-tornado' }).sideDeck).toBeUndefined();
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
    expect(solo.notes.some((n) => n.includes('10 cards'))).toBe(true);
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
    expect(o.notes.some((n) => n.includes('exceed'))).toBe(true);
  });
});

describe('reroll', () => {
  it('replaces a rerolled card in place: every other row stays identical (bug: list shifted up)', () => {
    for (let seed = 0; seed < 100; seed++) {
      const players = ((seed % 5) + 1) as PlayerCount;
      const s = gen(players, seed);
      for (const kind of ['heroes', 'villainGroups', 'henchmen'] as const) {
        s[kind].forEach((pick, i) => {
          if (pick.requiredBy) return;
          const r = reroll(s, { kind, id: pick.item.id }, ALL_SETS, seededRng(seed + i));
          const before = s[kind].map((p) => p.item.id);
          const after = r[kind].map((p) => p.item.id);
          expect(after).toHaveLength(before.length);
          // Only exception: no unused card left to draw (e.g. Kingdom Come at 5 players uses all 7 groups).
          const exhausted = kind === 'villainGroups' && s.villainGroups.length + (s.sideDeck?.villainGroups.length ?? 0) === 7;
          after.forEach((id, j) => {
            if (j !== i) expect(id).toBe(before[j]);
            else if (!exhausted) expect(id).not.toBe(pick.item.id);
          });
        });
      }
    }
  });

  it('rerolls one side-deck group and keeps the rest', () => {
    const s = gen(3, 7, { scheme: 'kingdom-come' });
    const [a, b] = s.sideDeck!.villainGroups.map((p) => p.item.id);
    const r = reroll(s, { kind: 'sideVillainGroups', id: a! }, ALL_SETS, seededRng(3));
    const side = r.sideDeck!.villainGroups.map((p) => p.item.id);
    expect(side).toContain(b);
    expect(side).not.toContain(a);
    expect(ids(r).v).toEqual(ids(s).v);
  });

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
    const s = gen(2, 6, { mastermind: 'captain-cold', scheme: 'weaponize-chemo-against-the-city' });
    expect(ids(s).v).toContain('rogues');
    for (let seed = 0; seed < 20; seed++) {
      const r = reroll(s, { kind: 'mastermind' }, ALL_SETS, seededRng(seed));
      expect(r.mastermind.id).not.toBe('captain-cold');
      expect(r.villainGroups).toHaveLength(2);
      if (r.mastermind.alwaysLeads) expect([...ids(r).v, ...ids(r).h]).toContain(r.mastermind.alwaysLeads);
    }
  });
});
