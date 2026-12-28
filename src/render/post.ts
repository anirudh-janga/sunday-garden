import * as THREE from 'three';

/**
 * A lean post pipeline for phones. The scene is rendered once (with MSAA) into a half-float
 * target, a soft bloom is built at quarter resolution or below (bright pass, then a short
 * dual-filter blur chain), and one final full-screen pass adds the bloom, tone maps, converts to
 * sRGB, grades it, and draws a fine warm-brown pencil line where one thing stands in front of another
 * (from the scene's depth), as in Pocketful of Light. Only two passes touch every pixel.
 */

const fullscreenVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** Bright pass + 4-tap downsample: keeps only what's brighter than the threshold. */
const brightFrag = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uThreshold;
varying vec2 vUv;
vec3 bright(vec2 uv) {
  vec3 c = texture2D(tSrc, uv).rgb;
  float l = max(c.r, max(c.g, c.b));
  return c * smoothstep(uThreshold, uThreshold + 0.25, l);
}
void main() {
  vec2 o = uTexel * 1.0;
  vec3 c = bright(vUv + vec2(-o.x, -o.y)) + bright(vUv + vec2(o.x, -o.y)) + bright(vUv + vec2(-o.x, o.y)) + bright(vUv + vec2(o.x, o.y));
  gl_FragColor = vec4(c * 0.25, 1.0);
}`;

/** Dual-filter (Kawase) downsample. */
const downFrag = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec2 o = uTexel;
  vec3 c = texture2D(tSrc, vUv).rgb * 4.0;
  c += texture2D(tSrc, vUv - o).rgb;
  c += texture2D(tSrc, vUv + o).rgb;
  c += texture2D(tSrc, vUv + vec2(o.x, -o.y)).rgb;
  c += texture2D(tSrc, vUv - vec2(o.x, -o.y)).rgb;
  gl_FragColor = vec4(c / 8.0, 1.0);
}`;

/** Dual-filter (Kawase) upsample, added onto the finer level. */
const upFrag = /* glsl */ `
uniform sampler2D tSrc;
uniform sampler2D tBase;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec2 o = uTexel;
  vec3 c = texture2D(tSrc, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
  c += texture2D(tSrc, vUv + vec2(-o.x, o.y)).rgb * 2.0;
  c += texture2D(tSrc, vUv + vec2(0.0, o.y * 2.0)).rgb;
  c += texture2D(tSrc, vUv + vec2(o.x, o.y)).rgb * 2.0;
  c += texture2D(tSrc, vUv + vec2(o.x * 2.0, 0.0)).rgb;
  c += texture2D(tSrc, vUv + vec2(o.x, -o.y)).rgb * 2.0;
  c += texture2D(tSrc, vUv + vec2(0.0, -o.y * 2.0)).rgb;
  c += texture2D(tSrc, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  gl_FragColor = vec4(c / 12.0 + texture2D(tBase, vUv).rgb, 1.0);
}`;

/** Bloom + Khronos PBR Neutral tone mapping + sRGB + warm grade and vignette, in one pass. */
const finalFrag = /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform float uBloom;
uniform vec3 uLift, uGain;
uniform float uSaturation, uVignette, uAspect;
uniform vec2 uTexel;
uniform float uSharpen;
uniform sampler2D tDepth;
uniform vec2 uNear;
uniform float uLine, uScale;
varying vec2 vUv;
/** How far off (0 at the lens … 1 far away), so that a step in depth counts for less the farther it is. */
float far(vec2 uv) {
  float z = texture2D(tDepth, uv).r;
  return log2(1.0 + uScale * uNear.x * uNear.y / (uNear.y - z * (uNear.y - uNear.x))) * 0.1;
}
float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
/** The pencil's pressure, wandering slowly over the paper. */
float press(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
vec3 neutral(vec3 color) {
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;
  float d = 1.0 - startCompression;
  float newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}
vec3 toSRGB(vec3 c) {
  return mix(c * 12.92, pow(c, vec3(0.41666)) * 1.055 - 0.055, step(0.0031308, c));
}
void main() {
  // Gentle contrast-aware sharpening: the screen shows this image upscaled (phone screens are
  // 3x), so lift fine detail back, clamped to the neighbourhood so edges never ring or halo.
  vec2 dx = vec2(uTexel.x, 0.0), dy = vec2(0.0, uTexel.y);
  vec4 c4 = texture2D(tScene, vUv), n4 = texture2D(tScene, vUv + dy), s4 = texture2D(tScene, vUv - dy);
  vec4 e4 = texture2D(tScene, vUv + dx), w4 = texture2D(tScene, vUv - dx);
  vec3 c = c4.rgb, n = n4.rgb, s = s4.rgb, e = e4.rgb, w = w4.rgb;
  vec3 lo = min(c, min(min(n, s), min(e, w)));
  vec3 hi = max(c, max(max(n, s), max(e, w)));
  c = clamp(c + (c - (n + s + e + w) * 0.25) * uSharpen, lo, hi);
  c += texture2D(tBloom, vUv).rgb * uBloom;
  c = toSRGB(clamp(neutral(c), 0.0, 1.0));
  // The pencil: a line where the depth steps, a lighter one where only the colour does.
  float d0 = far(vUv);
  float step2 = abs(far(vUv + dx) + far(vUv - dx) - 2.0 * d0) + abs(far(vUv + dy) + far(vUv - dy) - 2.0 * d0);
  float line = smoothstep(0.0035, 0.014, step2);
  line = max(line, smoothstep(0.16, 0.42, length(sqrt(max(w, 0.0)) - sqrt(max(e, 0.0))) + length(sqrt(max(n, 0.0)) - sqrt(max(s, 0.0)))) * 0.4 * smoothstep(0.62, 0.3, d0));
  // (Alpha says what is too fine for a line: grass and stems. Lines are fainter far off.)
  line *= smoothstep(0.55, 1.0, min(c4.a, min(min(n4.a, s4.a), min(e4.a, w4.a)))) * mix(0.22, 1.0, smoothstep(0.86, 0.34, d0));
  line *= (0.72 + 0.28 * press(gl_FragCoord.xy * 0.11)) * uLine;
  c = mix(c, c * vec3(0.4, 0.3, 0.27) + vec3(0.05, 0.025, 0.02), line);
  // Darks lean to blue, so they never go dead black.
  c = uLift * 0.35 + c * (uGain - uLift * 0.35);
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, uSaturation);
  vec2 v = (vUv - 0.5) * vec2(uAspect, 1.0);
  float vig = smoothstep(0.95, 0.25, length(v) * 1.1);
  c *= mix(1.0 - uVignette, 1.0, vig);
  gl_FragColor = vec4(c, 1.0);
}`;

const LEVELS = 3; // bloom chain: 1/4, 1/8, 1/16 of full resolution

/** (The scene's own target always needs a depth buffer, whatever its antialiasing: without one, nearer things don't hide what's behind them.) */
function target(w: number, h: number, samples = 0, depth = false) {
  w = Math.max(1, w);
  h = Math.max(1, h);
  return new THREE.WebGLRenderTarget(w, h, {
    depthTexture: depth ? new THREE.DepthTexture(w, h, THREE.UnsignedIntType) : null,
    type: THREE.HalfFloatType,
    samples,
    depthBuffer: depth,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
}

function pass(frag: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({ vertexShader: fullscreenVert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
}

export class PostFX {
  private sceneRT: THREE.WebGLRenderTarget;
  private readonly bloomRTs: THREE.WebGLRenderTarget[] = [];
  private readonly upRTs: THREE.WebGLRenderTarget[] = [];
  private readonly quad: THREE.Mesh;
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly bright = pass(brightFrag, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 0.92 } });
  private readonly down = pass(downFrag, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
  private readonly up = pass(upFrag, { tSrc: { value: null }, tBase: { value: null }, uTexel: { value: new THREE.Vector2() } });
  private readonly final = pass(finalFrag, {
    tScene: { value: null },
    tBloom: { value: null },
    uBloom: { value: 0.55 },
    uLift: { value: new THREE.Color('#2a1a10') },
    uGain: { value: new THREE.Color('#fff4e6') },
    uSaturation: { value: 1.08 },
    uVignette: { value: 0.22 },
    uAspect: { value: 1 },
    uTexel: { value: new THREE.Vector2(1, 1) },
    uSharpen: { value: 0.6 },
    tDepth: { value: null },
    uNear: { value: new THREE.Vector2(0.3, 400) },
    uLine: { value: 0.74 },
    uScale: { value: 1 },
  });
  private samples = 4;
  bloomEnabled = true;
  private black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
  ) {
    this.sceneRT = target(1, 1, this.samples, true);
    for (let i = 0; i < LEVELS; i++) {
      this.bloomRTs.push(target(1, 1));
      this.upRTs.push(target(1, 1));
    }
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.final);
    this.quad.frustumCulled = false;
    this.black.needsUpdate = true;
  }

  /**
   * Compile every material in the scene ahead of use, as it will really be drawn: into the scene
   * target, not straight to the screen (the two need different shaders: compiled for the screen,
   * every one was compiled a second time, mid-play, the first time it was drawn).
   */
  warm(): Promise<unknown> {
    const r = this.renderer;
    const before = r.getRenderTarget();
    r.setRenderTarget(this.sceneRT);
    // (The shaders are made at once, while the target is set; the promise is their compiling.)
    const compiled = r.compileAsync(this.scene, this.camera);
    r.setRenderTarget(before);
    return compiled.catch(() => {});
  }

  /** MSAA sample count for the scene (0 turns antialiasing off). */
  setSamples(samples: number) {
    if (samples === this.samples) return;
    this.samples = samples;
    const { width, height } = this.sceneRT;
    this.sceneRT.depthTexture?.dispose();
    this.sceneRT.dispose();
    this.sceneRT = target(width, height, samples, true);
  }

  /** The colour grade (lift/gain/saturation) and bloom strength, e.g. for the time of day. */
  setGrade(lift: THREE.Color, gain: THREE.Color, saturation: number, bloom: number, vignette = 0.08) {
    const u = this.final.uniforms;
    (u.uLift.value as THREE.Color).copy(lift);
    (u.uGain.value as THREE.Color).copy(gain);
    u.uSaturation.value = saturation;
    u.uBloom.value = bloom;
    u.uVignette.value = vignette;
  }

  /** The pencil line's strength, and how much the scene is scaled up for judging it (small things looked at closely). */
  setLine(strength: number, scale = 1) {
    this.final.uniforms.uLine.value = strength;
    this.final.uniforms.uScale.value = scale;
  }

  /** `screenRatio`: the screen's own pixel ratio (how much the picture will be stretched). */
  setSize(width: number, height: number, pixelRatio: number, screenRatio: number) {
    const w = Math.round(width * pixelRatio);
    const h = Math.round(height * pixelRatio);
    this.sceneRT.setSize(w, h);
    for (let i = 0; i < LEVELS; i++) {
      const k = 4 << i;
      this.bloomRTs[i].setSize(Math.ceil(w / k), Math.ceil(h / k));
      this.upRTs[i].setSize(Math.ceil(w / k), Math.ceil(h / k));
    }
    this.final.uniforms.uAspect.value = width / height;
    this.final.uniforms.uTexel.value.set(1 / w, 1 / h);
    // Sharpen more the more the screen will stretch the picture.
    const stretch = Math.max(1, (screenRatio || 1) / pixelRatio);
    this.final.uniforms.uSharpen.value = Math.min(1.0, 0.45 + (stretch - 1) * 0.6);
  }

  private blit(mat: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.quad, this.cam);
  }

  render(_delta: number) {
    const r = this.renderer;
    r.setRenderTarget(this.sceneRT);
    r.render(this.scene, this.camera);

    let bloomTex: THREE.Texture = this.black;
    if (this.bloomEnabled) {
      this.bright.uniforms.tSrc.value = this.sceneRT.texture;
      this.bright.uniforms.uTexel.value.set(1 / this.sceneRT.width, 1 / this.sceneRT.height);
      this.blit(this.bright, this.bloomRTs[0]);
      for (let i = 1; i < LEVELS; i++) {
        const src = this.bloomRTs[i - 1];
        this.down.uniforms.tSrc.value = src.texture;
        this.down.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
        this.blit(this.down, this.bloomRTs[i]);
      }
      // Back up the chain, each level blurred and added onto the next finer one.
      let src = this.bloomRTs[LEVELS - 1];
      for (let i = LEVELS - 2; i >= 0; i--) {
        this.up.uniforms.tSrc.value = src.texture;
        this.up.uniforms.tBase.value = this.bloomRTs[i].texture;
        this.up.uniforms.uTexel.value.set(0.5 / src.width, 0.5 / src.height);
        this.blit(this.up, this.upRTs[i]);
        src = this.upRTs[i];
      }
      bloomTex = src.texture;
    }

    this.final.uniforms.tScene.value = this.sceneRT.texture;
    this.final.uniforms.tBloom.value = bloomTex;
    this.final.uniforms.tDepth.value = this.sceneRT.depthTexture;
    this.final.uniforms.uNear.value.set(this.camera.near, this.camera.far);
    this.blit(this.final, null);
  }
}
