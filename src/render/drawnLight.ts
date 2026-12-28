import * as THREE from 'three';

/**
 * The light of a drawn picture (as in Pocketful of Light): each form has a lit side and a shaded side,
 * with a short soft turn between them, and cast shadows have a clean edge. Colour comes from the light:
 * the sun is warm, and what it doesn't reach is lit by the blue sky, so shade is blue, never grey.
 * Every lit material shares three.js's Lambert shading, so changing that one piece changes them all at
 * once (before any of them is compiled).
 */
export function useDrawnLight() {
  THREE.ShaderChunk.lights_lambert_pars_fragment = /* glsl */ `
varying vec3 vViewPosition;

struct LambertMaterial {
  vec3 diffuseColor;
  float specularStrength;
};

void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  float lit = smoothstep( 0.0, 0.3, dotNL ) * ( 0.56 + 0.44 * saturate( dotNL ) );
  reflectedLight.directDiffuse += lit * directLight.color * BRDF_Lambert( material.diffuseColor );
}

void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert
`;
  // A drawn shadow: the soft filter's wide edge drawn in to a narrow one.
  // (Its samples are the same at every dot, so the edge is a clean line and not a speckle.)
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment;
  const taps = Array.from({ length: 8 }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / 8);
    const a = i * 2.399963 + 0.6;
    return `texture( shadowMap, vec3( shadowCoord.xy + vec2( ${(Math.cos(a) * r).toFixed(4)}, ${(Math.sin(a) * r).toFixed(4)} ) * radius, shadowCoord.z ) )`;
  });
  const crisp = chunk
    .replace('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', '')
    .replace(/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \)[\s\S]*?\) \* 0\.2;/, `shadow = smoothstep( 0.2, 0.8, ( ${taps.join(' + ')} ) * 0.125 );`);
  if (crisp !== chunk) THREE.ShaderChunk.shadowmap_pars_fragment = crisp;
}

/** How the sun and the sky share the work: by day the sun leads and the blue sky fills the shade. */
export const SUN_SHARE = 0.86;
export const SKY_SHARE = 1.42;

/** What the finishing pass draws a pencil line round: 1 (the usual), down to 0 for things too fine for one. */
export function pencil(shader: { fragmentShader: string }, amount: string) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n  gl_FragColor.a = ${amount};`);
}
