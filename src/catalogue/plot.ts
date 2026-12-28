import * as THREE from 'three';
import { regrow } from '../core/regrow';
import { Ground } from '../world/ground';
import { GroundPaint } from '../world/groundPaint';
import { Ponds, createPondTexture } from '../world/pond';
import { PALETTES } from '../world/season';
import type { Ask, Light } from './entry';

/** A square of the real garden: its lawn, its painted earth and (dug here) its pond. */
export class Plot {
  readonly group = new THREE.Group();
  readonly ground: Ground;
  readonly paint = new GroundPaint();
  readonly ponds: Ponds;
  /** Height of the water (or the lawn, if there's no pond) in the middle. */
  level = 0;

  constructor(ask: Ask, pond = 0) {
    const palette = PALETTES[ask.season];
    const texture = createPondTexture();
    this.paint.attach(ask.renderer);
    this.ground = new Ground(20261025, palette, this.paint.texture, texture);
    this.ponds = new Ponds(this.ground, texture, palette);
    this.group.add(this.ground.mesh, this.ponds.group);
    this.level = this.ground.heightAt(0, 0);
    if (pond) {
      regrow.instant = true;
      this.ponds.beginStroke();
      this.ponds.dab(0, 0, pond);
      this.ponds.dab(pond * 0.7, pond * 0.25, pond * 0.75);
      this.ponds.endStroke();
      for (let i = 0; i < 4; i++) this.ponds.update(0.5);
      regrow.instant = false;
      this.ponds.update(0.1);
      this.level = this.ponds.levelAt(0, 0) ?? this.level;
    }
  }

  readonly heightAt = (x: number, z: number) => this.ground.heightAt(x, z);

  update(dt: number) {
    this.paint.update(dt);
    this.ponds.update(dt);
  }

  light(l: Light) {
    this.ponds.setLight(l.sunDir, l.sky, l.haze, l.glow, l.night);
  }
}

/** Builds things as they are in a garden that has stood a while: grown, settled, mossy. */
export function settled<T>(build: () => T): T {
  regrow.instant = true;
  try {
    return build();
  } finally {
    regrow.instant = false;
  }
}
