import DATA from '../../assets/movement/movement.json';

/**
 * How things move, from `assets/movement/movement.json`: published figures and the maths that
 * joins them. Change a number there and the garden moves by it.
 */
type Value = { value: number | number[]; unit: string; how: string; from: string[] };
const KINDS = DATA.kinds as unknown as Record<string, { maths: string[]; values: Record<string, Value> }>;

export type Mover = keyof typeof DATA.kinds;
const find = (kind: Mover, name: string) => {
  const v = KINDS[kind].values[name];
  if (!v) throw new Error(`movement.json has no ${kind} "${name}"`);
  return v.value;
};
export const figure = (kind: Mover, name: string) => find(kind, name) as number;
export const span = (kind: Mover, name: string) => find(kind, name) as [number, number];

const G = 9.81;
const AIR = 1.225;
export const TAU = Math.PI * 2;

/**
 * The beat to draw for wings that really beat `f` times a second. A screen shows 60 pictures a
 * second, so anything past about 20 Hz would seem to stand still or run backwards; above 8 Hz the
 * drawn beat rises ever more gently (a bee's 230 becomes 16), so quicker wings still look quicker.
 */
export const drawnBeat = (f: number) => (f <= 8 ? f : 8 * Math.pow(f / 8, 0.2));
/** The same, in radians a second. */
export const drawnTurn = (f: number) => TAU * drawnBeat(f);
/** Half the angle the wing sweeps from top to bottom, in radians. */
export const swing = (strokeDegrees: number) => (strokeDegrees * Math.PI) / 360;

/** A butterfly's wingbeat (Hz) from its span. */
export const butterflyBeat = (name: string) =>
  figure('butterfly', 'beatOfWhite') * Math.pow(figure('butterfly', `span:${name}`) / figure('butterfly', 'spanOfWhite'), figure('butterfly', 'beatBySpan'));

/** Pennycuick's rule: a bird's wingbeat (Hz) from its mass (kg), span (m) and wing shape. */
export const birdBeat = (mass: number, wing: number, aspect: number) =>
  Math.pow(mass, 3 / 8) * Math.sqrt(G) * Math.pow(wing, -23 / 24) * Math.pow((wing * wing) / aspect, -1 / 3) * Math.pow(AIR, -3 / 8);
export const songbirdBeat = (name: string) => birdBeat(figure('songbird', `mass:${name}`), figure('songbird', `span:${name}`), figure('songbird', 'aspect'));

/** The fastest a floating body `L` metres along the water goes by paddling. */
export const hullSpeed = (L: number) => Math.sqrt((G * L) / TAU);
/** A fish's tail beats (Hz) at `speed`, for a body `L` long. */
export const tailBeat = (speed: number, L: number) => Math.max(figure('fish', 'idle'), speed / (figure('fish', 'stride') * L));
/** How high a leap goes that is `t` seconds in the air. */
export const leapHeight = (t: number) => (figure('bunny', 'gravity') * t * t) / 8;
/** How fast a stem or trunk `height` metres tall really sways back (Hz). */
export const stemSway = (height: number) => Math.max(figure('stem', 'tree'), (figure('stem', 'cereal') * figure('stem', 'cerealHeight')) / height);
/** The same as it is drawn: short stems really tremble several times a second, which looks nervous on a small screen. */
export const drawnSway = (height: number) => {
  const [f, calm] = [stemSway(height), figure('stem', 'calm')];
  return f <= calm ? f : calm * Math.pow(f / calm, 0.3);
};
/** How fast a raindrop `mm` across falls (m/s). */
export const dropSpeed = (mm: number) => 9.65 - 10.3 * Math.exp(-0.6 * mm);
/** The length of a chime that rings at `note`, given the longest one's note. */
export const chimeLength = (note: number, lowest: number) => figure('chimes', 'longest') * Math.sqrt(lowest / note);
