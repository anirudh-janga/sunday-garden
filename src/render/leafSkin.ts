import CUTS from '../../assets/petals/petals.json';

/**
 * Leaves wear one of three photographs (`references/`): a broad leaf with veins in pairs, a smooth
 * one with a strong midrib, and a strap whose veins run side by side. Each plant keeps its own
 * outline and its own green; the picture brings the veins and the uneven light of a real leaf.
 */
export type Skin = 'broad' | 'plain' | 'strap';

const SKIN: Record<string, Skin> = { ovate: 'broad', heart: 'broad', spoon: 'broad', strap: 'strap', blade: 'strap', ribbon: 'strap', thin: 'strap' };
/** The lily and iris kind of plant: whatever its shape, the veins of a leaf run side by side from end to end. */
const PARALLEL = new Set(
  'daffodil bluebell snowdrop lilyofthevalley waterflag solomons-seal snakes-head autumn-crocus tulip crocus hyacinth iris muscari allium crown-imperial foxtail-lily madonna-lily persian-lily squill lily daylily grass hosta japanese-iris spider-lily toad-lily cymbidium tiger-lily hakone-grass moth-orchid vanda siam-tulip gladiolus red-hot-poker agapanthus clivia aloe freesia crocosmia nerine flame-lily ladys-slipper yucca tuberose tiger-flower guaria-morada alstroemeria amaryllis bromeliad copihue kangaroo-paw cooktown-orchid leaf:hosta leaf:grass'.split(' '),
);
export const parallelVeined = (id: string) => PARALLEL.has(id);
export const skinOf = (shape: string, parallel = false): Skin => (parallel ? 'strap' : (SKIN[shape] ?? 'plain'));

const tiles = CUTS as unknown as Record<string, { tile: [number, number, number, number] }>;

/**
 * Petals drawn by hand wear a photographed petal's veins too, in their own shape and colours: a
 * broad one's fan out from its base (hibiscus), a slim one's run along it (sunflower).
 */
export function petalUV(slim: boolean, t: number, w: number): [number, number] {
  const [x, y, a, b] = tiles[slim ? 'skin-ray' : 'skin-fan'].tile;
  return [x + a * (0.5 + 0.46 * Math.max(-1, Math.min(1, w))), y + b * (0.04 + 0.92 * t)];
}

/** Where on the sheet a spot of a leaf is: `t` from stalk to tip, `w` from edge (-1) to edge (1). */
export function skinUV(skin: Skin, t: number, w: number): [number, number] {
  const [x, y, a, b] = tiles[`leaf-${skin}`].tile;
  return [x + a * (0.5 + 0.47 * w), y + b * (0.02 + 0.96 * t)];
}
