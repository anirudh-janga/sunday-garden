import type { Study } from './habits';
import { BLOOMS } from './blooms';
import { BOLD } from './bold';
import { SHRUBS } from './shrubs';
import { FOLIAGE } from './foliage';
import { WATER } from './water';
import { DAISIES } from './daisies';
import { HEADS } from './heads';
import { SPIRES } from './spires';

/** Plants drawn from the photographs in `references/`, by species. (A species not here yet uses its general shape.) */
export const STUDIES: Record<string, Study> = { ...DAISIES, ...SPIRES, ...HEADS, ...BLOOMS, ...BOLD, ...SHRUBS, ...WATER, ...FOLIAGE };
