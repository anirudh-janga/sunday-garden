import pictures from '../../references/pictures.json';

/** A photograph an object is checked against. The list, and small copies of each, are in `references/`. */
export interface Photo {
  shows: string;
  look: string;
  by: string;
  licence: string;
  page: string;
  src: string;
}

const LIST = pictures as Record<string, { photo: string; page: number; shows: string; by: string; licence: string; look: string }>;

/** Things drawn from the same photograph as another. */
const SAME: Record<string, string> = {
  'leaf-grass': 'grass', 'leaf-fern': 'fern', 'wood-fern': 'fern', 'leaf-hosta': 'hosta', 'leaf-silver': 'lambs-ear', 'leaf-box': 'box-ball', 'fence-hedge': 'box-ball', 'fence-box-edge': 'box-ball',
  'vine-rose': 'rose-climber', 'path-daisy': 'daisy', 'lily-pad': 'waterlily', 'pond-lily': 'waterlily', 'bunny-baby': 'bunny', 'fish-2': 'fish-1', 'fish-3': 'fish-1', 'fish-4': 'fish-1',
};

/** The name in the list of the photograph an object is checked against. */
export const PICTURE_OF = (id: string) => SAME[id] ?? id;

export function photoOf(id: string): Photo | null {
  const p = LIST[PICTURE_OF(id)];
  if (!p) return null;
  return { ...p, page: `https://www.inaturalist.org/observations/${p.page}`, src: `https://inaturalist-open-data.s3.amazonaws.com/photos/${p.photo.replace('.', '/medium.')}` };
}
