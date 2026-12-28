import * as THREE from 'three';

/**
 * The sky you see from the garden: blue overhead, pale towards the trees, a few soft clouds with
 * bluish undersides sailing over on the wind, and the sun or the moon. (The view
 * from above never sees it.) Drawn last of the solid things, so only where nothing hides it.
 */
export class Sky {
  readonly mesh: THREE.Mesh;
  private readonly u = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uCloud: { value: new THREE.Color() },
    uShade: { value: new THREE.Color() },
    uOrb: { value: new THREE.Color() },
    uOrbDir: { value: new THREE.Vector3(0, 1, 0) },
    uCover: { value: 0.5 },
    uNight: { value: 0 },
    uDrift: { value: new THREE.Vector2(3.7, 1.9) },
  };

  constructor() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.u,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
          gl_Position = p.xyww;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uHorizon, uCloud, uShade, uOrb, uOrbDir;
        uniform float uCover, uNight;
        uniform vec2 uDrift;
        varying vec3 vDir;
        float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float puffs(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.0) * 0.26 + noise(p * 4.4 + 3.0) * 0.14 + noise(p * 8.9) * 0.07 + noise(p * 17.0 + 5.0) * 0.03; }
        void main() {
          vec3 d = normalize(vDir);
          float up = max(d.y, 0.0);
          vec3 col = mix(uHorizon, uTop, 1.0 - exp(-up * 3.2));
          // The sun (a soft bright round) or the moon (a clear pale one).
          float near = dot(d, uOrbDir);
          float disc = mix(smoothstep(0.9988, 0.9992, near), smoothstep(0.99935, 0.99945, near), uNight);
          float halo = pow(max(near, 0.0), mix(60.0, 220.0, uNight)) * 0.35;
          col += uOrb * (disc + halo);
          // Clouds: a flat sheet overhead, so they grow small towards the trees.
          vec2 p = d.xz / (up + 0.3) * 1.7 + uDrift;
          float c = puffs(p);
          float edge = 1.0 - uCover;
          float body = smoothstep(edge, edge + 0.2, c);
          // Lit where they face the sun, blue-lilac beneath.
          float thick = puffs(p + uOrbDir.xz * 0.16);
          float lit = smoothstep(0.05, -0.05, thick - c);
          vec3 cloud = mix(uShade, uCloud, 0.35 + 0.65 * lit);
          float show = body * smoothstep(0.02, 0.2, up) * 0.92;
          col = mix(col, cloud, show);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  /** The hour and the weather: `haze` is the air near the ground, `grey` how clouded over it is (0–1). */
  setLight(l: { sun: THREE.Color; sky: THREE.Color; haze: THREE.Color; sunDir: THREE.Vector3; night: number }, grey: number) {
    const u = this.u;
    const n = l.night;
    const low = 1 - THREE.MathUtils.smoothstep(l.sunDir.y, 0.1, 0.45); // near dawn and dusk
    u.uTop.value.set('#4590e2').lerp(new THREE.Color('#8f9fd6'), low * 0.6).lerp(new THREE.Color('#0d1a42'), n).lerp(l.haze, grey * 0.75);
    this.horizon(l.haze, n, low, grey, u.uHorizon.value);
    u.uCloud.value.set('#ffffff').lerp(l.sun, low * 0.45).multiplyScalar(1 - n * 0.8).lerp(l.haze, grey * 0.5);
    u.uShade.value.copy(l.sky).lerp(u.uTop.value, 0.4).multiplyScalar(1 - n * 0.75);
    u.uOrb.value.set('#fff2cf').lerp(l.sun, low * 0.7).lerp(new THREE.Color('#dfe8ff'), n).multiplyScalar((1 - grey) * (1 - n * 0.2));
    u.uOrbDir.value.copy(l.sunDir).normalize();
    u.uNight.value = n;
    u.uCover.value = 0.52 + grey * 0.26 - n * 0.06;
  }

  /** The colour of the air where the sky meets the trees (what far things fade into). */
  horizon(haze: THREE.Color, night: number, low: number, grey: number, out: THREE.Color): THREE.Color {
    return out.copy(haze).lerp(new THREE.Color('#dcecf4'), 0.55 * (1 - night) * (1 - low) * (1 - grey));
  }

  get air(): THREE.Color {
    return this.u.uHorizon.value;
  }

  /** The clouds sail on, on a high, slow version of the garden's wind. */
  update(dt: number, wind: THREE.Vector2) {
    this.u.uDrift.value.addScaledVector(wind, -dt * 0.006);
  }
}
