import { getAllCustomArt, importCustomArt } from './customArt';
import { getHistory, importEntries, type HistoryEntry } from './history';

/**
 * Backup file: history + card pictures, as JSON. It is the only way to move data to another
 * phone or to survive the browser's site data being cleared.
 */
const APP = 'legendary-randomizer';
const VERSION = 1;

export interface Backup {
  app: typeof APP;
  version: number;
  exportedAt: string;
  history: HistoryEntry[];
  customArt: Record<string, string>;
}

export function buildBackup(): Backup {
  return {
    app: APP,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    history: getHistory(),
    customArt: getAllCustomArt(),
  };
}

/** Parses and checks a backup file's text. Throws an Error with a user-facing message. */
export function parseBackup(text: string): Backup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This file is not a Legendary Randomizer backup.');
  }
  const b = data as Partial<Backup>;
  if (!b || b.app !== APP || !Array.isArray(b.history)) {
    throw new Error('This file is not a Legendary Randomizer backup.');
  }
  if ((b.version ?? 0) > VERSION) throw new Error('This backup comes from a newer version of the app: update it first.');
  const history = b.history.filter(
    (e): e is HistoryEntry =>
      !!e && typeof e.id === 'string' && typeof e.date === 'string' && !!e.keep && !!e.names,
  );
  return { app: APP, version: VERSION, exportedAt: String(b.exportedAt ?? ''), history, customArt: b.customArt ?? {} };
}

/** Shares the file (iOS/Android share sheet → "Save to Files", Drive…) or downloads it. */
export async function exportBackup() {
  const date = new Date().toISOString().slice(0, 10);
  const file = new File([JSON.stringify(buildBackup())], `legendary-randomizer-${date}.json`, {
    type: 'application/json',
  });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Legendary Randomizer backup' });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return; // user closed the sheet
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Merges a backup into the device data. Returns a user-facing summary. */
export async function importBackup(file: File): Promise<string> {
  const backup = parseBackup(await file.text());
  const games = importEntries(backup.history);
  const pictures = importCustomArt(backup.customArt);
  return `Imported ${games} new game${games === 1 ? '' : 's'} and ${pictures} picture${pictures === 1 ? '' : 's'}.`;
}
