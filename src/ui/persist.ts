/**
 * Asks the browser to keep this site's storage even when the device runs low on space
 * (Chrome grants it automatically to installed apps; Safari decides on its own).
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
