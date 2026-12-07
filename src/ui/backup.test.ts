import { describe, expect, it } from 'vitest';
import { parseBackup } from './backup';
import { mergeHistory, type HistoryEntry } from './history';

const entry = (id: string, date: string): HistoryEntry => ({
  id,
  date,
  players: 2,
  setIds: ['dc-core'],
  keep: { mastermind: 'circe', scheme: 'kingdom-come' },
  names: { mastermind: 'Circe', scheme: 'Kingdom Come', heroes: ['Batman'] },
  result: 'win',
});

describe('mergeHistory', () => {
  it('adds only unknown ids, newest first, without duplicates', () => {
    const a = entry('a', '2026-01-01T10:00:00Z');
    const b = entry('b', '2026-03-01T10:00:00Z');
    const c = entry('c', '2026-02-01T10:00:00Z');
    const merged = mergeHistory([a, b], [{ ...a, result: 'loss' }, c, c]);
    expect(merged.map((e) => e.id)).toEqual(['b', 'c', 'a']);
    expect(merged.find((e) => e.id === 'a')?.result).toBe('win'); // device copy wins
  });
});

describe('parseBackup', () => {
  it('accepts a backup and drops malformed entries', () => {
    const text = JSON.stringify({
      app: 'legendary-randomizer',
      version: 1,
      history: [entry('a', '2026-01-01T10:00:00Z'), { id: 'broken' }],
      customArt: { batman: 'data:image/jpeg;base64,AAAA' },
    });
    const b = parseBackup(text);
    expect(b.history.map((e) => e.id)).toEqual(['a']);
    expect(b.customArt.batman).toMatch(/^data:image/);
  });

  it('rejects other files and newer versions', () => {
    expect(() => parseBackup('not json')).toThrow(/not a Legendary Randomizer backup/);
    expect(() => parseBackup('{"app":"other","history":[]}')).toThrow(/not a Legendary Randomizer backup/);
    expect(() => parseBackup('{"app":"legendary-randomizer","version":99,"history":[]}')).toThrow(/newer version/);
  });
});
