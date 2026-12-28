import * as THREE from 'three';
import { clamp } from './random';

/** What the walker has to know of the garden underfoot. */
export interface WalkGround {
  /** The height to stand at (the lawn, a bridge's deck). */
  heightAt(x: number, z: number): number;
  /** Whether someone could stand here (not in the cottage, deep in a pond, or off in the woods). */
  open(x: number, z: number): boolean;
}

/** Eye height of someone standing in the garden (metres). */
export const EYE = 1.6;
/** How wide the view is, top to bottom, on a tall screen (degrees); on a wide one it narrows. */
const FOV = 66;
/** An unhurried garden walk (m/s), and strides a second at that pace. */
const PACE = 1.9;
const STRIDES = 1.75;
const LOOK_UP = 1.0;
const LOOK_DOWN = -1.25;

/**
 * You, in the garden: where you stand and where you look. A thumb on the walking pad (or a tap on
 * the ground ahead) walks; a finger drags the view round. Nothing jolts: the walk eases in and
 * out, slides along what's in the way, and barely bobs.
 */
export class Walker {
  /** Where the feet are. */
  readonly pos = new THREE.Vector3();
  /** Which way we face (0 looks towards -z, as the camera's own turn does), and up or down. */
  yaw = 0;
  pitch = -0.12;
  /** The walking pad: across (right +) and ahead (+), −1…1. */
  readonly push = new THREE.Vector2();
  private readonly vel = new THREE.Vector2();
  private goal: THREE.Vector2 | null = null;
  private stuck = 0;
  private stride = 0;
  private eye = 0;
  private spinYaw = 0;
  private spinPitch = 0;

  constructor(private readonly ground: WalkGround) {}

  stand(x: number, z: number, yaw: number) {
    this.pos.set(x, this.ground.heightAt(x, z), z);
    this.eye = this.pos.y;
    this.yaw = yaw;
    this.stop();
  }

  stop() {
    this.goal = null;
    this.vel.set(0, 0);
    this.push.set(0, 0);
    this.still();
  }

  /** The view stops turning by itself (a finger is down). */
  still() {
    this.spinYaw = this.spinPitch = 0;
  }

  /** Stroll over to a spot. */
  goTo(x: number, z: number) {
    this.goal = new THREE.Vector2(x, z);
    this.stuck = 0;
  }

  /** Turns the view by a drag of this many pixels, on a screen this tall. */
  look(dx: number, dy: number, height: number, fov: number) {
    const k = THREE.MathUtils.degToRad(fov) / Math.max(1, height);
    // (Dragging the garden: what's under the finger comes along with it.)
    this.turn(dx * k * 1.35, dy * k * 1.15);
    this.spinYaw = dx * k * 1.35 * 60;
    this.spinPitch = dy * k * 1.15 * 60;
  }

  turn(yaw: number, pitch: number) {
    this.yaw += yaw;
    this.pitch = clamp(this.pitch + pitch, LOOK_DOWN, LOOK_UP);
  }

  /** Straight ahead, along the ground. */
  ahead(out = new THREE.Vector2()): THREE.Vector2 {
    return out.set(-Math.sin(this.yaw), -Math.cos(this.yaw));
  }

  update(dt: number, touching: boolean) {
    if (!touching && (Math.abs(this.spinYaw) > 1e-3 || Math.abs(this.spinPitch) > 1e-3)) {
      this.turn(this.spinYaw * dt, this.spinPitch * dt);
      const decay = Math.exp(-dt * 7);
      this.spinYaw *= decay;
      this.spinPitch *= decay;
    }
    const f = this.ahead();
    const want = new THREE.Vector2();
    if (this.push.lengthSq() > 0.0025) {
      this.goal = null;
      const p = this.push.clone().clampLength(0, 1);
      want.set(f.x * p.y - f.y * p.x, f.y * p.y + f.x * p.x).multiplyScalar(PACE);
    } else if (this.goal) {
      const dx = this.goal.x - this.pos.x;
      const dz = this.goal.y - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.12) this.goal = null;
      else want.set(dx / d, dz / d).multiplyScalar(Math.min(PACE, d * 2.2));
    }
    this.vel.lerp(want, 1 - Math.exp(-dt * 6));
    const speed = this.vel.length();
    if (speed > 0.01) {
      const went = this.step(this.vel.x * dt, this.vel.y * dt);
      // Walking to a spot that can't be reached: give up gently.
      this.stuck = went < speed * dt * 0.25 ? this.stuck + dt : 0;
      if (this.stuck > 0.4) this.goal = null;
      this.stride += went * (STRIDES / PACE) * Math.PI * 2;
    }
    this.pos.y = this.ground.heightAt(this.pos.x, this.pos.z);
    // Over steps and stones the eyes ride smoothly.
    this.eye += (this.pos.y - this.eye) * (1 - Math.exp(-dt * 9));
  }

  /** Moves the feet, sliding along anything in the way; returns how far they got. */
  private step(dx: number, dz: number): number {
    const { x, z } = this.pos;
    // (Somewhere closed already, a pond dug under our feet: any way out will do.)
    const free = (nx: number, nz: number) => this.ground.open(nx, nz) || !this.ground.open(x, z);
    const go = (a: number, b: number) => {
      this.pos.x = x + a;
      this.pos.z = z + b;
      return Math.hypot(a, b);
    };
    if (free(x + dx, z + dz)) return go(dx, dz);
    // Try the same step turned a little more and more to each side.
    for (const a of [0.5, -0.5, 1, -1, 1.4, -1.4]) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const k = c;
      if (free(x + (dx * c - dz * s) * k, z + (dx * s + dz * c) * k)) return go((dx * c - dz * s) * k, (dx * s + dz * c) * k);
    }
    return 0;
  }

  /** Where the eyes are and look: the camera's place, turn and width of view. */
  place(position: THREE.Vector3, turn: THREE.Quaternion, aspect: number): number {
    const bob = Math.min(1, this.vel.length() / PACE) * Math.sin(this.stride) * 0.014;
    position.set(this.pos.x, this.eye + EYE + bob, this.pos.z);
    turn.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    // A wide screen sees plenty already: keep it from bulging at the sides.
    return Math.min(FOV, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(44)) / Math.max(aspect, 0.1))));
  }
}
