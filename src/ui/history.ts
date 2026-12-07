import { useSyncExternalStore } from 'react';
import type { PlayerCount } from '../data';
import type { Keep, Setup } from '../generator/generate';
import { toKeep } from './storage';

/**
 * Played games, stored on the device (localStorage). Each entry keeps the setup's ids (to reload it)
 * plus a snapshot of the names, so the list still reads fine if card data changes later.
 */
const KEY = 'legendary-randomizer:history';

export type GameResult = 'win' | 'loss';

export interface HistoryEntry {
  /** Unique id (also used to merge imported backups without duplicates). */
  id: string;
  /** ISO date-time of when the game was logged. */
  date: string;
  players: PlayerCount;
  setIds: string[];
  keep: Keep;
  names: { mastermind: string; scheme: string; heroes: string[] };
  result?: GameResult;
}

const listeners = new Set<() => void>();
let cache: HistoryEntry[] = read();

function read(): HistoryEntry[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function write(next: HistoryEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    throw new Error('Not enough storage space on this device to save the history.');
  }
  cache = next;
  listeners.forEach((l) => l());
}

export function useHistory(): HistoryEntry[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => cache,
  );
}

export function getHistory(): HistoryEntry[] {
  return cache;
}

export function entryFromSetup(setup: Setup, result?: GameResult): HistoryEntry {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    date: new Date().toISOString(),
    players: setup.players,
    setIds: setup.setIds,
    keep: toKeep(setup),
    names: {
      mastermind: setup.mastermind.name,
      scheme: setup.scheme.name,
      heroes: setup.heroes.map((h) => h.item.name),
    },
    result,
  };
}

/** Adds the entry, or replaces the one with the same id. Newest first. */
export function upsertEntry(entry: HistoryEntry) {
  write(sortEntries([entry, ...cache.filter((e) => e.id !== entry.id)]));
}

export function removeEntry(id: string) {
  write(cache.filter((e) => e.id !== id));
}

/** Merges imported entries (same id = already known, kept as is). Returns how many were new. */
export function importEntries(entries: HistoryEntry[]): number {
  const merged = mergeHistory(cache, entries);
  const added = merged.length - cache.length;
  if (added > 0) write(merged);
  return added;
}

export function mergeHistory(current: HistoryEntry[], incoming: HistoryEntry[]): HistoryEntry[] {
  const known = new Set(current.map((e) => e.id));
  const fresh = incoming.filter((e) => !known.has(e.id) && (known.add(e.id), true));
  return sortEntries([...current, ...fresh]);
}

function sortEntries(entries: HistoryEntry[]) {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}
