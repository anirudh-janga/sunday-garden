import * as THREE from 'three';
import type { WeatherKind } from '../world/weather';

/** What the player's own sliders ask for (null: as the light has it). */
export interface Dials {
  /** The hour of the garden's day, 0 dawn … 1 night. */
  time: number;
  /** Where the sun stands: turned round the object, and up from the ground, in degrees. */
  turn: number;
  height: number;
  /** How strong the sun is, and the sky's light all round, against what they'd be. */
  sun: number;
  sky: number;
  /** The sun's colour, in kelvin (low is candle-yellow, high is blue). */
  warmth: number;
}
export type Dial = keyof Dials;
export const DIALS: Record<Dial, { name: string; min: number; max: number; step: number; show: (v: number) => string }> = {
  time: { name: 'Hour', min: 0, max: 1, step: 0.01, show: (v) => ['Dawn', 'Morning', 'Afternoon', 'Dusk', 'Night'][v < 0.15 ? 0 : v < 0.43 ? 1 : v < 0.67 ? 2 : v < 0.9 ? 3 : 4] },
  turn: { name: 'Sun from', min: -180, max: 180, step: 5, show: (v) => `${v}°` },
  height: { name: 'Sun height', min: 0, max: 90, step: 1, show: (v) => `${v}°` },
  sun: { name: 'Sunshine', min: 0, max: 3, step: 0.05, show: (v) => `${Math.round(v * 100)}%` },
  sky: { name: 'Sky light', min: 0, max: 3, step: 0.05, show: (v) => `${Math.round(v * 100)}%` },
  warmth: { name: 'Warmth', min: 1800, max: 12000, step: 100, show: (v) => `${v} K` },
};

/** A light to stand things in: the garden's own, or one from a studio. */
export interface Preset {
  id: string;
  name: string;
  about: string;
  weather?: WeatherKind;
  /** Plain white light and no colour grading, so colours can be held against a photograph. */
  plain?: boolean;
  backdrop?: string;
  set: Partial<Dials>;
}
export const LIGHTS: Preset[] = [
  { id: 'dawn', name: 'Dawn', about: 'A low pink sun and mist', set: { time: 0 } },
  { id: 'morning', name: 'Morning', about: 'Clear and fresh', set: { time: 0.3 } },
  { id: 'afternoon', name: 'Afternoon', about: "The garden's usual light", set: { time: 0.55 } },
  { id: 'dusk', name: 'Dusk', about: 'A deep orange sun, nearly down', set: { time: 0.78 } },
  { id: 'night', name: 'Night', about: 'Moonlight; lamps and windows lit', set: { time: 1 } },
  { id: 'rain', name: 'Rain', about: 'Grey, with everything wet', weather: 'rain', set: { time: 0.55 } },
  { id: 'mist', name: 'Mist', about: 'Pale and close', weather: 'mist', set: { time: 0.3 } },
  { id: 'studio', name: 'Studio', about: 'Plain white light on grey, with no colouring: hold it against the photograph here', plain: true, backdrop: '#8f8f8c', set: { turn: -35, height: 45 } },
  { id: 'overcast', name: 'Overcast', about: 'Soft light from everywhere, hardly any shadow', plain: true, backdrop: '#cfd3d6', set: { turn: 0, height: 80, sun: 0.25, sky: 1.35 } },
  { id: 'noon', name: 'Hard noon', about: 'Strong sun straight overhead', plain: true, backdrop: '#a9b7bf', set: { turn: 20, height: 84, sun: 2.6, sky: 0.55 } },
  { id: 'side', name: 'Side light', about: 'Raking across: shows every fold and bump', plain: true, backdrop: '#55585a', set: { turn: 90, height: 14, sun: 2.4, sky: 0.35 } },
  { id: 'back', name: 'Back light', about: 'The sun behind it: shows the outline', plain: true, backdrop: '#3c4348', set: { turn: 180, height: 28, sun: 2.8, sky: 0.45 } },
  { id: 'candle', name: 'Candle', about: 'A small warm light, low and near', plain: true, backdrop: '#17120e', set: { turn: 40, height: 18, sun: 1.6, sky: 0.12, warmth: 1900 } },
];

/** Daylight white is 6500 K (a fit to the colour of a glowing body, in linear light). */
export function kelvin(k: number, out: THREE.Color): THREE.Color {
  const t = k / 100;
  const clamp = (v: number) => Math.min(1, Math.max(0, v / 255));
  const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return out.setRGB(clamp(r), clamp(g), clamp(b), THREE.SRGBColorSpace);
}
