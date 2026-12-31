import * as THREE from 'three';
import { makeCanvas } from '../engine/env';
import { useMaterialAtlas } from './materialAtlases';

/**
 * Stone, wood, bark, fur and feathers, cut from photographs (`assets/surfaces/`, made by
 * `tools/surfaces.py`). A picture only makes a surface a little lighter here and darker there:
 * each thing keeps its own shape and its own colours, and the photograph brings the grain.
 */
export type Surface = 'stone' | 'wood' | 'bark' | 'fur' | 'feather';

/** Which picture each is in, which of its channels, how many metres one repeat covers (across, up), and how strongly it shows. */
const LOOK: Record<Surface, { sheet: 0 | 1; mask: string; size: [number, number]; strength: number }> = {
  stone: { sheet: 0, mask: 'vec3(1.0, 0.0, 0.0)', size: [0.6, 0.6], strength: 0.3 },
  wood: { sheet: 0, mask: 'vec3(0.0, 1.0, 0.0)', size: [0.5, 0.2], strength: 0.42 },
  bark: { sheet: 0, mask: 'vec3(0.0, 0.0, 1.0)', size: [0.8, 0.8], strength: 0.75 },
  fur: { sheet: 1, mask: 'vec3(1.0, 0.0, 0.0)', size: [0.15, 0.15], strength: 0.3 },
  feather: { sheet: 1, mask: 'vec3(0.0, 1.0, 0.0)', size: [0.12, 0.09], strength: 0.34 },
};

type Atlas = { value: THREE.DataTexture; ready: Promise<void> };
const sheets: (Atlas | undefined)[] = [];

const loadSheets = [() => sheet(0), () => sheet(1)];

/** Plain (mid grey) until the picture has arrived. */
function sheet(k: 0 | 1): Atlas {
  const known = sheets[k];
  if (known) return known;
  const finish = (data: Uint8Array<ArrayBuffer>, size: number) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  const mine = { value: finish(new Uint8Array([128, 128, 128, 255]), 1) };
  const ready = (async () => {
    const res = await fetch(k ? new URL('../../assets/surfaces/surfaces-2.webp', import.meta.url) : new URL('../../assets/surfaces/surfaces-1.webp', import.meta.url));
    if (!res.ok) throw new Error(`Texture could not load (${res.status}): ${res.url}`);
    const picture = await createImageBitmap(await res.blob());
    const n = picture.height;
    const ctx = makeCanvas(n, n).getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(picture, 0, 0);
    mine.value.dispose();
    mine.value = finish(new Uint8Array(ctx.getImageData(0, 0, n, n).data.buffer as ArrayBuffer), n);
  })();
  void ready.catch(() => {});
  return (sheets[k] = Object.assign(mine, { ready }));
}

/**
 * Lays a photographed surface over a material, from where each spot is on the thing itself, so that
 * it stays put as the thing moves. (Pale birch bark takes only a little of the oak's furrows.)
 * `fine` below 1 draws it smaller. Chains onto any shader patch the material already has.
 */
export function photoSurface(mat: THREE.MeshLambertMaterial, kind: Surface, fine = 1) {
  const { sheet: k, mask, strength } = LOOK[kind];
  const size = LOOK[kind].size.map((x) => x * fine);
  patch(mat, k, `${kind}${fine}`, {
    vertex: /* glsl */ `
      vec3 sp = position;
      #ifdef USE_INSTANCING
        // (At its real size, and a different part of the picture for each.)
        sp *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        sp += vec3(instanceMatrix[3].x * 3.7, 0.0, instanceMatrix[3].z * 3.7);
      #endif
      vSurf = sp;
      vSurfN = normal;`,
    varyings: 'varying vec3 vSurf;\nvarying vec3 vSurfN;',
    fragment: /* glsl */ `
      vec3 sn = abs(vSurfN);
      vec2 suv = sn.y > sn.x && sn.y > sn.z ? vSurf.xz : sn.x > sn.z ? vSurf.zy : vSurf.xy;
      float sg = dot(texture2D(uSurface, suv / vec2(${size[0].toFixed(3)}, ${size[1].toFixed(3)})).rgb, ${mask}) - 0.5;
      ${kind === 'bark' ? 'sg *= 1.0 - 0.65 * smoothstep(0.35, 0.6, diffuseColor.g);' : ''}
      diffuseColor.rgb *= 1.0 + sg * ${(strength * 2).toFixed(3)};`,
  });
}

/** For things put together from several pieces, each of which says what it's made of: see `grain`. */
export function photoPieces(mat: THREE.MeshLambertMaterial) {
  const [stone, wood] = [LOOK.stone, LOOK.wood];
  patch(mat, 0, 'pieces', {
    vertex: /* glsl */ `
      vSkin = aSkin;
      #ifdef USE_INSTANCING
        // (Pieces made to one pattern: a different part of the picture for each.)
        vSkin.xy += instanceMatrix[3].xz * vec2(3.7, 5.3) + instanceMatrix[3].y * 2.9;
      #endif`,
    attributes: 'attribute vec3 aSkin;',
    varyings: 'varying vec3 vSkin;',
    fragment: /* glsl */ `
      bool sw = vSkin.z > 1.5;
      vec3 st = texture2D(uSurface, vSkin.xy / (sw ? vec2(${wood.size[0].toFixed(3)}, ${wood.size[1].toFixed(3)}) : vec2(${stone.size[0].toFixed(3)}))).rgb - 0.5;
      diffuseColor.rgb *= 1.0 + (sw ? st.g * ${(wood.strength * 2).toFixed(3)} : st.r * vSkin.z * ${(stone.strength * 2).toFixed(3)});`,
  });
}

function patch(mat: THREE.MeshLambertMaterial, k: 0 | 1, key: string, o: { vertex: string; varyings: string; attributes?: string; fragment: string }) {
  const load = useMaterialAtlas(mat, loadSheets[k]);
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => `${prevKey()}|surface-${key}`;
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    shader.uniforms.uSurface = load();
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${o.attributes ?? ''}\n${o.varyings}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n{ ${o.vertex}\n}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uSurface;\n${o.varyings}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ ${o.fragment}\n}`);
  };
}

/** What a piece can be: plain, wood, or stone (and how strongly it shows: 0 to 1). */
export const WOOD = 2;

let turn = 0;
/** Where the next piece begins on the picture, so that no two show the same part of it. */
export const elsewhere = (): [number, number] => {
  turn++;
  return [(turn * 0.618) % 1, (turn * 0.755) % 1];
};

/**
 * Marks a piece of a thing as wood (its grain along its longest side), stone or plain. Do it before
 * the piece is turned into place. Needs normals.
 */
export function grain(g: THREE.BufferGeometry, kind: number): THREE.BufferGeometry {
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const out = new Float32Array(pos.count * 3);
  if (kind) {
    g.computeBoundingBox();
    const s = g.boundingBox!.getSize(new THREE.Vector3());
    const long = s.y >= s.x && s.y >= s.z ? 1 : s.x >= s.z ? 0 : 2;
    const [a, b] = [(long + 1) % 3, (long + 2) % 3];
    const [du, dv] = elsewhere();
    for (let i = 0; i < pos.count; i++) {
      // Across the grain: whichever way this face runs.
      const across = Math.abs(nor.getComponent(i, a)) > Math.abs(nor.getComponent(i, b)) ? b : a;
      out.set([pos.getComponent(i, long) + du, pos.getComponent(i, across) + dv, kind], i * 3);
    }
  }
  g.setAttribute('aSkin', new THREE.BufferAttribute(out, 3));
  return g;
}
