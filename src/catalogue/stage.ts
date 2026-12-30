import * as THREE from 'three';
import { PostFX } from '../render/post';
import { useSoftLight } from '../render/softLight';
import { mossUniforms } from '../render/moss';
import { WindField, bindWind } from '../render/wind';
import { setPlantSeason } from '../world/flowers';
import { PALETTES, type Season } from '../world/season';
import { TimeOfDay } from '../world/timeOfDay';
import { Weather } from '../world/weather';
import type { Ask, Entry, Light, Made } from './entry';
import { LIGHTS, kelvin, type Dials, type Preset } from './lights';

const SOFT_SKY = new THREE.Color('#f2eee6');
const SOFT_GROUND = new THREE.Color('#9a8e72');
const WHITE = new THREE.Color('#ffffff');

/**
 * One thing on an empty stage, lit and drawn exactly as the garden draws it (the same shading, the
 * same sun, sky, weather and finishing), or in plain studio light.
 */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.01, 400);
  readonly box = new THREE.Box3();
  playing = true;
  made: Made | null = null;
  light: Preset = LIGHTS[2];
  readonly dials: Partial<Dials> = {};
  backdrop: string | null = null;
  floor = true;
  /** How much of the picture the page's panels cover, in CSS pixels. */
  cover = { top: 0, bottom: 0 };
  private season: Season = 'summer';
  private readonly post: PostFX;
  private readonly wind: WindField;
  private readonly weather = new Weather();
  private readonly hemi = new THREE.HemisphereLight('#ffffff', '#777777', 1);
  private readonly sun = new THREE.DirectionalLight('#ffffff', 1);
  private readonly ground: THREE.Mesh;
  private readonly haze = new THREE.Color();
  private readonly target = new THREE.Vector3();
  private readonly first = { azimuth: 0.5, pitch: 0.3, distance: 1, target: new THREE.Vector3() };
  private azimuth = 0.5;
  private pitch = 0.3;
  private distance = 1;
  private size = 1;

  constructor(readonly canvas: HTMLCanvasElement, windSeed = 20261045) {
    this.wind = new WindField(windSeed);
    useSoftLight();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    bindWind(this.wind);
    this.scene.background = this.haze;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 4;
    this.ground = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.28 }));
    this.ground.receiveShadow = true;
    this.scene.add(this.hemi, this.sun, this.sun.target, this.ground, this.weather.group);
    this.post = new PostFX(this.renderer, this.scene, this.camera);
  }

  show(entry: Entry, ask: Omit<Ask, 'wind' | 'renderer'>, keepView = false) {
    this.clear();
    this.season = ask.season;
    setPlantSeason(ask.season);
    mossUniforms.uMossTime.value = 1e3;
    const made = entry.make({ ...ask, wind: this.wind, renderer: this.renderer });
    this.made = made;
    this.scene.add(made.object);
    made.update?.(0.001, this.camera.position);
    made.object.updateMatrixWorld(true);
    if (made.box) this.box.copy(made.box);
    else this.measure(made.object);
    const size = this.box.getSize(new THREE.Vector3());
    this.size = Math.max(0.03, size.length());
    if (!keepView) {
      this.first.pitch = entry.pitch ?? 0.3;
      this.box.getCenter(this.first.target);
      this.fit();
      this.home();
    }
    this.shine();
  }

  /** (Every plant's true outline: `setFromObject` would read the biggest box each shape could fill.) */
  private measure(object: THREE.Object3D) {
    this.box.setFromObject(object, true);
    if (this.box.isEmpty()) this.box.set(new THREE.Vector3(-0.2, 0, -0.2), new THREE.Vector3(0.2, 0.3, 0.2));
  }

  private clear() {
    if (!this.made) return;
    this.scene.remove(this.made.object);
    this.made.object.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose();
      (o as Partial<THREE.Mesh>).geometry?.dispose();
    });
    this.made = null;
  }

  /** Lights it: the preset, then whatever the sliders say instead. */
  shine() {
    const { light, dials } = this;
    const asked = { ...light.set, ...dials };
    this.weather.set(light.weather ?? 'clear', true);
    const l = new TimeOfDay(PALETTES[this.season]).light(asked.time ?? 0.55);
    this.weather.shade(l);
    const plain = !!light.plain && dials.time === undefined;
    if (plain) {
      l.night = 0;
      this.sun.color.copy(WHITE);
      this.sun.intensity = 1.2;
      this.hemi.color.set('#ffffff');
      this.hemi.groundColor.set('#8c8c8c');
      this.hemi.intensity = 2.1;
      this.post.setGrade(new THREE.Color(0, 0, 0), WHITE, 1, 0, 0);
    } else {
      // (As the garden does it: see `applyTime` in engine/world.ts.)
      const soft = 1 - l.night;
      this.sun.color.copy(l.sun);
      this.sun.intensity = l.sunIntensity * THREE.MathUtils.lerp(1, 0.38, soft);
      this.hemi.color.copy(l.sky).lerp(SOFT_SKY, 0.55 * soft);
      this.hemi.groundColor.copy(l.ground).lerp(SOFT_GROUND, 0.6 * soft);
      this.hemi.intensity = l.skyIntensity * THREE.MathUtils.lerp(1, 1.75, soft);
      this.post.setGrade(l.lift, l.gain, l.saturation, l.bloom);
    }
    if (asked.turn !== undefined || asked.height !== undefined) {
      const el = THREE.MathUtils.degToRad(asked.height ?? THREE.MathUtils.radToDeg(Math.asin(l.sunDir.y)));
      const az = asked.turn !== undefined ? this.first.azimuth + THREE.MathUtils.degToRad(asked.turn) : Math.atan2(l.sunDir.x, l.sunDir.z);
      l.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    }
    this.sun.intensity *= asked.sun ?? 1;
    this.hemi.intensity *= asked.sky ?? 1;
    if (asked.warmth !== undefined) {
      kelvin(asked.warmth, this.sun.color);
      this.hemi.color.lerp(this.sun.color, 0.5);
    }
    this.haze.set(this.backdrop ?? (plain ? light.backdrop! : l.haze));
    const reach = Math.max(1.2, this.size) * 1.3;
    const mid = this.box.getCenter(new THREE.Vector3());
    this.sun.target.position.copy(mid);
    this.sun.position.copy(mid).addScaledVector(l.sunDir, reach * 3);
    const cam = this.sun.shadow.camera;
    Object.assign(cam, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * 0.5, far: reach * 6 });
    cam.updateProjectionMatrix();
    // (The garden's own softness for a shadow map this many times smaller.)
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = (0.03 * reach) / 24;
    this.ground.visible = this.floor && !this.made?.ground;
    this.ground.scale.setScalar(reach * 4);
    this.ground.position.set(mid.x, Math.min(this.box.min.y, 0), mid.z);
    this.made?.light?.({ sunDir: l.sunDir, sky: l.sky, haze: this.haze, glow: l.glow, night: l.night } satisfies Light);
  }

  private fit() {
    const s = this.box.getSize(new THREE.Vector3());
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const across = Math.hypot(s.x, s.z);
    const upright = s.y * Math.cos(this.first.pitch) + across * Math.sin(this.first.pitch);
    // It has the part of the picture between the name and the buttons.
    const { clientHeight: h } = this.canvas.parentElement!;
    const free = Math.max(0.3, 1 - (this.cover.top + this.cover.bottom) / Math.max(1, h));
    this.first.distance = Math.max((upright / 2 / half / free) * 1.15, (across / 2 / half / this.camera.aspect) * 1.25, 0.12) + across * 0.25;
  }

  home() {
    this.azimuth = this.first.azimuth;
    this.pitch = this.first.pitch;
    this.distance = this.first.distance;
    this.target.copy(this.first.target);
  }

  /** Capture angles in degrees: turn relative to the fitted view, pitch above the horizon. */
  setCaptureCamera(turn: number, pitch: number | null) {
    this.azimuth = this.first.azimuth + THREE.MathUtils.degToRad(turn);
    this.pitch = pitch === null ? this.first.pitch : THREE.MathUtils.degToRad(pitch);
  }

  orbit(dx: number, dy: number) {
    this.azimuth -= dx * 0.008;
    this.pitch = Math.min(1.55, Math.max(-0.5, this.pitch + dy * 0.008));
  }

  zoom(k: number) {
    this.distance = Math.min(this.first.distance * 6, Math.max(this.size * 0.12, this.distance * k));
  }

  pan(dx: number, dy: number) {
    const k = (2 * this.distance * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) / Math.max(1, this.canvas.clientHeight);
    const e = this.camera.matrixWorld.elements;
    this.target.addScaledVector(new THREE.Vector3(e[0], e[1], e[2]), -dx * k).addScaledVector(new THREE.Vector3(e[4], e[5], e[6]), dy * k);
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.post.setSize(w, h, ratio, devicePixelRatio || 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.fit();
  }

  step(dt: number, windEnvelope?: number) {
    const c = Math.cos(this.pitch) * this.distance;
    this.camera.position.set(this.target.x + Math.sin(this.azimuth) * c, this.target.y + Math.sin(this.pitch) * this.distance, this.target.z + Math.cos(this.azimuth) * c);
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!;
    this.camera.setViewOffset(w, h, 0, (this.cover.bottom - this.cover.top) / 2, w, h);
    this.camera.near = Math.max(0.005, this.distance * 0.03);
    this.camera.lookAt(this.target);
    this.camera.updateProjectionMatrix();
    if (!this.playing) dt = 0;
    this.wind.update(dt, windEnvelope);
    this.weather.update(dt, this.camera, this.target, this.wind.direction);
    this.made?.update?.(dt, this.camera.position);
  }

  draw() {
    this.post.render(0);
  }
}
