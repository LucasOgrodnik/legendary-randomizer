import { useSyncExternalStore } from 'react';

/**
 * User-supplied card pictures (e.g. a photo of their own physical card), keyed by card id.
 * Stored only on the device (localStorage, downscaled JPEG data URLs); never bundled or uploaded.
 */
const KEY = 'legendary-randomizer:custom-art';
const MAX_SIDE = 480;

type Store = Record<string, string>;
const listeners = new Set<() => void>();
let cache: Store = read();

function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Store;
  } catch {
    return {};
  }
}

function write(next: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    throw new Error('Not enough storage space on this device for this picture.');
  }
  cache = next;
  listeners.forEach((l) => l());
}

export function useCustomArt(id: string): string | undefined {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => cache[id],
  );
}

export function clearCustomArt(id: string) {
  const { [id]: _removed, ...rest } = cache;
  write(rest);
}

/** Downscales the picture so dozens of them fit in localStorage. */
export async function setCustomArt(id: string, file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  write({ ...cache, [id]: canvas.toDataURL('image/jpeg', 0.8) });
}

export function getAllCustomArt(): Record<string, string> {
  return cache;
}

/** Adds imported pictures (an imported picture replaces the one on the device). Returns the count. */
export function importCustomArt(pictures: Record<string, string>): number {
  const valid = Object.entries(pictures).filter(
    ([id, url]) => typeof id === 'string' && typeof url === 'string' && url.startsWith('data:image/'),
  );
  if (valid.length > 0) write({ ...cache, ...Object.fromEntries(valid) });
  return valid.length;
}
