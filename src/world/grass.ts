import * as THREE from 'three';
import { createRng, lerp } from '../core/random';
import { uniforms as windUniforms, windSampleGLSL } from '../render/wind';
import type { Ground } from './ground';
import { paintUvGLSL } from './groundPaint';
import { pondUvGLSL } from './pond';

const CELL = 0.17; // metres between tufts
const ACROSS = 64; // tufts each way
const REACH = (CELL * ACROSS) / 2;
const BLADES = 5;
const MAP = 160;
const MAP_HALF = 26;
const BARE = 400; // dots across the map of stones and floors
const LOW = -1.2;
const HIGH = 2.6;

/**
 * The mown grass round your feet: a carpet of little tufts that travels with you (each tuft stays
 * where it grows; those left behind come up again ahead), thinning into the painted lawn a few
 * metres off. It keeps off paths, water, soil and the house, and takes the lawn's own colours.
 * Only drawn on foot: from above the lawn is far enough away to be paint.
 */
export class Grass {
  readonly mesh: THREE.Mesh;
  private readonly u = { uFeet: { value: new THREE.Vector2() }, uGrow: { value: 0 }, uLawn: { value: null as THREE.Texture | null }, uBare: { value: null as THREE.Texture | null } };
  /** Where something stands on the lawn (255) and no grass shows. */
  private readonly bare = new Uint8Array(BARE * BARE);
  private readonly bareMap: THREE.DataTexture;
  private wait = 0;
  private standing = -1;

  constructor(ground: Ground, paint: THREE.Texture, pond: THREE.Texture, blocked: (x: number, z: number) => boolean, seed: number) {
    this.u.uLawn.value = lawnMap(ground, blocked);
    this.bareMap = new THREE.DataTexture(this.bare, BARE, BARE, THREE.RedFormat);
    this.bareMap.magFilter = this.bareMap.minFilter = THREE.LinearFilter;
    this.bareMap.unpackAlignment = 1;
    this.u.uBare.value = this.bareMap;
    const rng = createRng(seed);
    const pos: number[] = [];
    const tip: number[] = [];
    for (let b = 0; b < BLADES; b++) {
      const a = (b / BLADES) * Math.PI * 2 + rng();
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      const out = lerp(0.01, 0.075, rng());
      const h = lerp(0.6, 1.1, rng());
      const w = lerp(0.005, 0.0075, rng());
      const lean = lerp(0.1, 0.38, rng());
      // A bent blade: two at the foot, two at the knee, one at the tip.
      const at = (up: number, side: number): [number, number, number] => {
        const r = out + lean * up * up * 0.075;
        return [ca * r - sa * side, up * h * 0.1, sa * r + ca * side];
      };
      const [p0, p1, p2, p3, p4] = [at(0, -w), at(0, w), at(0.6, -w * 0.75), at(0.6, w * 0.75), at(1, 0)];
      for (const [p, t] of [[p0, 0], [p1, 0], [p2, 0.6], [p2, 0.6], [p1, 0], [p3, 0.6], [p2, 0.6], [p3, 0.6], [p4, 1]] as [number[], number][]) {
        pos.push(...p);
        tip.push(t);
      }
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
    const cell = new Float32Array(ACROSS * ACROSS * 4);
    for (let i = 0; i < ACROSS * ACROSS; i++) cell.set([((i % ACROSS) + rng()) * CELL, (Math.floor(i / ACROSS) + rng()) * CELL, rng() * Math.PI * 2, rng()], i * 4);
    g.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 4));
    g.instanceCount = ACROSS * ACROSS;

    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    mat.customProgramCacheKey = () => 'grass';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, windUniforms, this.u, { uPaint: { value: paint }, uPond: { value: pond } });
      const size = (CELL * ACROSS).toFixed(3);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float aTip;\nattribute vec4 aCell;\nuniform vec2 uFeet;\nuniform float uGrow;\nuniform sampler2D uLawn, uBare, uPaint, uPond;\nvarying vec3 vGrass;\n${windSampleGLSL}\n${paintUvGLSL}\n${pondUvGLSL}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          // Where this tuft grows: the one of its places (a carpet's width apart) nearest our feet.
          vec2 root = uFeet - ${(CELL * ACROSS / 2).toFixed(3)} + mod(aCell.xy - uFeet + ${(CELL * ACROSS / 2).toFixed(3)}, ${size});
          vec4 lawn = texture2D(uLawn, (root + ${MAP_HALF.toFixed(1)}) / ${(MAP_HALF * 2).toFixed(1)});
          float wear = texture2D(uPaint, paintUv(root)).r;
          float d = distance(root, uFeet);
          float size = uGrow * (0.6 + 0.7 * aCell.w) * (1.0 - smoothstep(${(REACH * 0.55).toFixed(2)}, ${REACH.toFixed(2)}, d + aCell.w * 0.6));
          // Off the paths and out of the ponds; longer against a path's edge, as mowers leave it.
          size *= 1.0 - smoothstep(0.22, 0.42, wear);
          size *= 1.0 + 0.5 * smoothstep(0.02, 0.2, wear);
          size *= step(texture2D(uPond, pondUv(root)).r, 0.002) * step(0.02, lawn.r + lawn.g);
          size *= 1.0 - smoothstep(0.25, 0.6, texture2D(uBare, (root + ${MAP_HALF.toFixed(1)}) / ${(MAP_HALF * 2).toFixed(1)}).r);
          float ca = cos(aCell.z), sa = sin(aCell.z);
          vec3 transformed = vec3(position.x * ca - position.z * sa, position.y, position.x * sa + position.z * ca) * size;
          float w = windAt(root, 0.0);
          float sway = (w * 0.7 + 0.12 * sin(uWindTime * 2.6 + root.x * 3.1 + root.y * 2.3)) * aTip * aTip * 0.045 * size;
          transformed.xz += uWindDir * sway;
          transformed += vec3(root.x, mix(${LOW.toFixed(2)}, ${HIGH.toFixed(2)}, lawn.a) - 0.004, root.y);
          vGrass = lawn.rgb * lawn.rgb * mix(0.74, 1.3, aTip) * (0.94 + 0.12 * fract(aCell.w * 7.0));`,
        );
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrass;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vGrass;')
        // (Lit as the lawn is, whichever side of the blade we see.)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    };
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
  }

  /**
   * What's standing on the lawn (rounds: middle and radius). Looked over a few times a second,
   * and redrawn only when something has come or gone.
   */
  standOn(dt: number, things: () => Iterable<{ x: number; z: number; r: number }>) {
    this.wait -= dt;
    if (this.wait > 0 || !this.mesh.visible) return;
    this.wait = 0.4;
    let sum = 0;
    const all = [...things()];
    for (const t of all) sum = (sum * 31 + Math.round(t.x * 100) * 7 + Math.round(t.z * 100) * 13 + Math.round(t.r * 100)) | 0;
    if (sum === this.standing) return;
    this.standing = sum;
    const k = BARE / (MAP_HALF * 2);
    this.bare.fill(0);
    for (const t of all) {
      const cx = (t.x + MAP_HALF) * k - 0.5;
      const cz = (t.z + MAP_HALF) * k - 0.5;
      const r = t.r * k;
      for (let j = Math.max(0, Math.floor(cz - r)); j <= Math.min(BARE - 1, Math.ceil(cz + r)); j++) {
        for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(BARE - 1, Math.ceil(cx + r)); i++) {
          if ((i - cx) ** 2 + (j - cz) ** 2 <= r * r) this.bare[j * BARE + i] = 255;
        }
      }
    }
    this.bareMap.needsUpdate = true;
  }

  /** Keeps the carpet mostly ahead of someone at (x, z) looking along `ahead`; it sinks away when `shown` is false. */
  update(dt: number, x: number, z: number, ahead: THREE.Vector2, shown: boolean) {
    const u = this.u;
    u.uGrow.value = THREE.MathUtils.clamp(u.uGrow.value + (shown ? dt : -dt) * 1.6, 0, 1);
    this.mesh.visible = u.uGrow.value > 0;
    if (this.mesh.visible && shown) u.uFeet.value.set(x + ahead.x * REACH * 0.72, z + ahead.y * REACH * 0.72);
  }
}

/** The lawn, for the grass to read: its colour (square roots, for the dark tones) and height; black where none grows. */
function lawnMap(ground: Ground, blocked: (x: number, z: number) => boolean): THREE.DataTexture {
  const data = new Uint8Array(MAP * MAP * 4);
  const c = new THREE.Color();
  for (let j = 0; j < MAP; j++) {
    for (let i = 0; i < MAP; i++) {
      const x = ((i + 0.5) / MAP) * MAP_HALF * 2 - MAP_HALF;
      const z = ((j + 0.5) / MAP) * MAP_HALF * 2 - MAP_HALF;
      const meadow = ground.vertexColor(x, z, c);
      const o = (j * MAP + i) * 4;
      const k = meadow < 0.35 || blocked(x, z) ? 0 : 255;
      data[o] = Math.sqrt(c.r) * k;
      data[o + 1] = Math.sqrt(c.g) * k;
      data[o + 2] = Math.sqrt(c.b) * k;
      data[o + 3] = THREE.MathUtils.clamp(Math.round(((ground.heightAt(x, z) - LOW) / (HIGH - LOW)) * 255), 0, 255);
    }
  }
  const t = new THREE.DataTexture(data, MAP, MAP);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
