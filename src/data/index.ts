import { dcCoreSet } from './sets/dc-core';
import type { GameSet } from './types';

/** Every set the app knows about. Add a new expansion file under sets/ and list it here. */
export const ALL_SETS: GameSet[] = [dcCoreSet];

export type { GameSet } from './types';
export * from './types';
