import * as THREE from 'three';
import type { SeasonPalette } from './season';

/** One moment of the day: where the light comes from, its colours, and the mood of the picture. */
interface Key {
  at: number;
  /** Sun (or moon) height and turn, in degrees (turn 0 = the afternoon sun from the front left). */
  elevation: number;
  turn: number;
  sun: THREE.Color;
  sunIntensity: number;
  sky: THREE.Color;
  /** The sky's light in the shade. */
  shade: THREE.Color;
  ground: THREE.Color;
  skyIntensity: number;
  haze: THREE.Color;
  /** How close the haze comes in (dawn mist < 1; > 1 keeps it out among the trees at dusk and night). */
  mist: number;
  lift: THREE.Color;
  gain: THREE.Color;
  saturation: number;
  bloom: number;
  /** Overall brightness of reflections in the water. */
  glow: number;
}

export interface Lighting {
  sunDir: THREE.Vector3;
  sun: THREE.Color;
  sunIntensity: number;
  sky: THREE.Color;
  shade: THREE.Color;
  ground: THREE.Color;
  skyIntensity: number;
  haze: THREE.Color;
  mist: number;
  lift: THREE.Color;
  gain: THREE.Color;
  saturation: number;
  bloom: number;
  glow: number;
  /** 0 by day … 1 at night (for lamps, windows, fireflies). */
  night: number;
}

const C = (hex: string) => new THREE.Color(hex);
const mix = (a: string, b: string, k: number) => C(a).lerp(C(b), k);

/**
 * The day's light, from dawn mist through the golden afternoon (the garden's usual look) and dusk
 * into moonlit night, built on the season's own palette. `light(p)` blends the nearest keys
 * (p: 0 dawn … 1 night).
 */
export class TimeOfDay {
  private readonly keys: Key[];

  constructor(palette: SeasonPalette) {
    const k = (at: number, elevation: number, turn: number, sun: THREE.Color, sunIntensity: number, sky: THREE.Color, shade: string, ground: THREE.Color, skyIntensity: number, haze: THREE.Color, mist: number, lift: string, gain: string, saturation: number, bloom: number, glow: number): Key => ({ at, elevation, turn, sun, sunIntensity, sky, shade: C(shade), ground, skyIntensity, haze, mist, lift: C(lift), gain: C(gain), saturation, bloom, glow });
    this.keys = [
      // (The hours are those of Pocketful of Light: warm light, and shade the blue or lilac of the sky.)
      // Dawn: a low peach sun from the far side, lilac shade, mist lying close.
      k(0.0, 9, -95, C('#ffa678'), 3.0, mix(palette.sky, '#f0d2e2', 0.5), '#c0b6e4', C('#b0927e'), 2.15, mix(palette.fog, '#f3c6bc', 0.6), 0.82, '#201c34', '#fff8f4', 0.98, 0.35, 0.9),
      // Morning: clear, fresh light.
      k(0.3, 30, -55, mix(palette.sun, '#fff1d6', 0.6), 3.0, C(palette.sky), '#b4c9ec', C('#a59a76'), 1.36, mix(palette.fog, '#c8e0ec', 0.5), 1.0, '#1a2036', '#fffdf8', 0.97, 0.25, 1),
      // Afternoon: the garden's usual look, full sun and blue shade.
      k(0.55, 38.3, 0, mix(palette.sun, '#ffecc8', 0.6), 3.1, C(palette.sky), '#b4c8ea', C('#a59a74'), 1.36, mix(palette.fog, '#c8e0ea', 0.45), 1.0, '#1a2036', '#fffcf4', 0.98, 0.25, 1),
      // Dusk: an orange sun going down and violet shade.
      k(0.78, 9, 45, C('#ff9a58'), 3.3, mix('#f6b88a', palette.sky, 0.4), '#baacdf', C('#b0866e'), 2.05, mix(palette.fog, '#eeb49a', 0.65), 1.45, '#221a34', '#fff6ea', 1.0, 0.4, 0.85),
      // Night: clear blue moonlight, never black; the cottage windows glow.
      k(1.0, 50, 120, C('#b4c8ff'), 1.7, C('#3a4c88'), '#7c90d0', C('#4c587c'), 1.6, C('#30468a'), 1.7, '#16224a', '#eaf0ff', 0.78, 0.5, 0.5),
    ];
  }

  light(p: number): Lighting {
    p = Math.min(1, Math.max(0, p));
    let i = 0;
    while (i < this.keys.length - 2 && p > this.keys[i + 1].at) i++;
    const a = this.keys[i];
    const b = this.keys[i + 1];
    const t0 = (p - a.at) / (b.at - a.at);
    const t = t0 * t0 * (3 - 2 * t0);
    const n = (x: number, y: number) => x + (y - x) * t;
    const c = (x: THREE.Color, y: THREE.Color) => x.clone().lerp(y, t);
    // The sun swings round from the morning side to the evening side (the afternoon sun is the
    // garden's usual light from the front left).
    const base = Math.atan2(0.48, -0.62);
    const turn = THREE.MathUtils.degToRad(n(a.turn, b.turn));
    const el = THREE.MathUtils.degToRad(n(a.elevation, b.elevation));
    const az = base + turn;
    const sunDir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
    return {
      sunDir,
      sun: c(a.sun, b.sun),
      sunIntensity: n(a.sunIntensity, b.sunIntensity),
      sky: c(a.sky, b.sky),
      shade: c(a.shade, b.shade),
      ground: c(a.ground, b.ground),
      skyIntensity: n(a.skyIntensity, b.skyIntensity),
      haze: c(a.haze, b.haze),
      mist: n(a.mist, b.mist),
      lift: c(a.lift, b.lift),
      gain: c(a.gain, b.gain),
      saturation: n(a.saturation, b.saturation),
      bloom: n(a.bloom, b.bloom),
      glow: n(a.glow, b.glow),
      night: Math.min(1, Math.max(0, (p - 0.78) / 0.22)),
    };
  }
}
