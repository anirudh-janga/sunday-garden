import type * as THREE from 'three';
import type { Season } from '../world/season';
import type { WindField } from '../render/wind';

/** How something is asked for: which one, at what stage of bloom, in which season, near or far shape. */
export interface Ask {
  look: number;
  /** One of the three plants each flower is grown as. */
  plant: number;
  /** 0 in tight bud … 1 fully open. */
  bloom: number;
  season: Season;
  far: boolean;
  wind: WindField;
  renderer: THREE.WebGLRenderer;
}

export interface Light {
  sunDir: THREE.Vector3;
  sky: THREE.Color;
  haze: THREE.Color;
  glow: number;
  night: number;
}

export interface Made {
  object: THREE.Object3D;
  /** What to measure and look at, when that isn't the whole object (a fish, not its pond). */
  box?: THREE.Box3;
  update?(dt: number, camera: THREE.Vector3): void;
  /** Follows the light (lamps by night, water reflecting the sky). */
  light?(l: Light): void;
  /** It brings its own ground or water: no floor under it. */
  ground?: boolean;
}

/** One thing in the catalogue. */
export interface Entry {
  id: string;
  name: string;
  group: string;
  shelf?: string;
  about?: string;
  looks?: string[];
  /** A plant with buds that open, grown in three shapes. */
  blooms?: boolean;
  /** It has a simpler shape for far off. */
  far?: boolean;
  /** Changes with the season. */
  seasonal?: boolean;
  /** Seen best from above (radians above level) … */
  pitch?: number;
  /** …or by night. */
  time?: number;
  make(ask: Ask): Made;
}
