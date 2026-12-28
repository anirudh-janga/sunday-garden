import { BUILT } from './built';
import type { Entry } from './entry';
import { CREATURES } from './creatures';
import { PLANTS } from './plants';

/** Everything in the garden, one thing at a time, in the order the list shows it. */
export const ENTRIES: Entry[] = [...PLANTS, ...CREATURES, ...BUILT];

export const GROUPS = [...new Set(ENTRIES.map((e) => e.group))].map((name) => ({ name, entries: ENTRIES.filter((e) => e.group === name) }));
