import { coreSet } from './sets/core';
import type { GameSet } from './types';

/** Every set the app knows about. Add a new expansion file under sets/ and list it here. */
export const ALL_SETS: GameSet[] = [coreSet];

export type { GameSet } from './types';
export * from './types';
