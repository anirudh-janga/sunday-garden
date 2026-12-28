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

const LIST = pictures as Record<string, { photo: string; page: number | string; shows: string; by: string; licence: string; look: string }>;

/** Things drawn from the same photograph as another. */
const SAME: Record<string, string> = {
  'leaf-grass': 'grass', 'leaf-fern': 'fern', 'wood-fern': 'fern', 'leaf-hosta': 'hosta', 'leaf-silver': 'lambs-ear', 'leaf-box': 'box-ball', 'fence-hedge': 'box-ball', 'fence-box-edge': 'box-ball',
  'vine-rose': 'rose-climber', 'path-daisy': 'daisy', 'lily-pad': 'waterlily', 'pond-lily': 'waterlily', 'fish-4': 'fish-2', cottage: 'cottage-climbers',
  'fence-picket-edge': 'fence-picket', 'fence-stone-edge': 'fence-wall', 'stone-step': 'path',
};

/** The name in the list of the photograph an object is checked against. */
export const PICTURE_OF = (id: string) => SAME[id] ?? id;

export function photoOf(id: string): Photo | null {
  const p = LIST[PICTURE_OF(id)];
  if (!p) return null;
  // (iNaturalist's are named by number; one from anywhere else has its whole address.)
  const page = typeof p.page === 'number' ? `https://www.inaturalist.org/observations/${p.page}` : p.page;
  const src = p.photo.startsWith('https:') ? p.photo : `https://inaturalist-open-data.s3.amazonaws.com/photos/${p.photo.replace('.', '/medium.')}`;
  return { ...p, page, src };
}
