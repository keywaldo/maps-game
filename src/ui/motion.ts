/**
 * How a critter moves about while you try to keep it in your glass.
 *
 * Each body plan gets a gait (snails creep, beetles dart and stop, moths
 * flutter, frogs hop...) and a way of facing where it goes. Rarer critters
 * move faster. Everything is pure and driven by `step(dt)`, so it can be
 * tested and tuned without a browser.
 */
import type { ArtSpec } from '../art';
import type { Rarity } from '../species';

export type Gait = 'creep' | 'dart' | 'scuttle' | 'flutter' | 'hop' | 'swim' | 'float' | 'blink' | 'still';
/** turn: drawn from above, head up, so it rotates to face its way.
 *  flip: drawn side-on facing right, so it mirrors when going left.
 *  front: drawn facing you, so it only leans a little. */
export type Facing = 'turn' | 'flip' | 'front';

export type Pose = {
  x: number;
  y: number;
  /** Degrees, clockwise. */
  angle: number;
  flip: boolean;
  /** Pixels above the ground (hops, flutters). Already included in `y`. */
  lift: number;
  opacity: number;
};

export type Box = { w: number; h: number; pad: number };

export const SPEED: Record<Rarity, number> = { common: 1, uncommon: 1.25, rare: 1.55, elusive: 1.9 };

const TOP_DOWN = new Set(['beetle', 'moth', 'bee', 'dragonfly', 'newt', 'spider']);
const SIDE_ON = new Set(['snail', 'caterpillar', 'fish', 'worm', 'bird', 'mouse', 'slug']);

export function gaitFor(art: ArtSpec): { gait: Gait; facing: Facing } {
  const owl = art.plan === 'bird' && art.owl;
  const facing: Facing = owl ? 'front' : TOP_DOWN.has(art.plan) ? 'turn' : SIDE_ON.has(art.plan) ? 'flip' : 'front';
  if (art.wings) return { gait: 'flutter', facing };
  switch (art.plan) {
    case 'snail':
    case 'slug':
    case 'worm':
    case 'caterpillar':
      return { gait: 'creep', facing };
    case 'beetle':
    case 'spider':
    case 'newt':
      return { gait: 'dart', facing };
    case 'crab':
      return { gait: 'scuttle', facing };
    case 'mouse':
      return { gait: art.ears === 'long' ? 'hop' : 'dart', facing };
    case 'moth':
    case 'dragonfly':
    case 'bee':
      return { gait: 'flutter', facing };
    case 'bird':
    case 'frog':
    case 'blob':
      return { gait: 'hop', facing };
    case 'fish':
      return { gait: 'swim', facing };
    case 'jelly':
      return { gait: 'float', facing };
    case 'wisp':
      return { gait: 'blink', facing };
    case 'flower':
      return { gait: art.legs ? 'creep' : 'still', facing };
    case 'mushroom':
      return { gait: 'still', facing };
  }
}

export type Motion = { step(dt: number): Pose; pose: Pose };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);
/** Shortest turn from a to b, in degrees. */
const turnTo = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

export function createMotion(gait: Gait, facing: Facing, box: Box, speed: number, rand: () => number): Motion {
  /** Pixels per second for a "normal" pace. */
  const base = 0.2 * box.w * speed;
  /** Rarer critters are skittish: now and then they bolt (bolts per second). */
  const easy = gait === 'creep' || gait === 'still' || gait === 'float';
  const skittish = Math.max(0, speed - 1) * (easy ? 1.1 : 0.5);
  const x0 = box.pad, x1 = box.w - box.pad, y0 = box.pad, y1 = box.h - box.pad;
  const between = (a: number, b: number) => a + (b - a) * rand();

  let x = between(x0 + 20, x1 - 20);
  let y = between(y0 + 20, y1 - 20);
  let t = 0;
  let angle = 0;
  let flip = rand() < 0.5;
  let lift = 0;
  let opacity = 1;
  let vx = 0;
  let vy = 0;

  // --- target movers: rest, then travel to a new spot -----------------------
  type Leg = { sx: number; sy: number; tx: number; ty: number; dur: number; u: number; bolt?: boolean };
  let leg: Leg | null = null;
  let rest = between(0.2, 0.6);

  const target = (minD: number, maxD: number, flat = false) => {
    for (let i = 0; i < 12; i++) {
      const a = rand() * Math.PI * 2;
      const d = between(minD, maxD);
      const dx = Math.cos(a) * d;
      const dy = Math.sin(a) * d * (flat ? 0.3 : 1);
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) return { tx, ty };
    }
    // boxed in: head back towards the middle
    return { tx: lerp(x, box.w / 2, 0.6), ty: lerp(y, box.h / 2, 0.6) };
  };

  const TRAVEL: Partial<Record<Gait, { pace: number; dist: [number, number]; rest: [number, number]; flat?: boolean }>> = {
    creep: { pace: 0.75, dist: [60, 160], rest: [0.2, 0.7] },
    dart: { pace: 1.7, dist: [70, 160], rest: [0.6, 1.5] },
    scuttle: { pace: 2.0, dist: [70, 170], rest: [0.5, 1.2], flat: true },
    still: { pace: 0.5, dist: [40, 110], rest: [0.4, 1.2] },
  };

  const stepTravel = (dt: number) => {
    const g = TRAVEL[gait]!;
    const calm = gait === 'creep' || gait === 'still';
    if (calm && rand() < skittish * dt) {
      // startled: a quick scurry somewhere else
      const { tx, ty } = target(60, 130);
      const d = Math.hypot(tx - x, ty - y);
      leg = { sx: x, sy: y, tx, ty, dur: Math.max(0.15, d / (base * 2.2)), u: 0, bolt: true };
    }
    if (!leg) {
      rest -= dt;
      vx = vy = 0;
      if (rest > 0) return;
      const { tx, ty } = target(g.dist[0], g.dist[1], g.flat);
      const d = Math.hypot(tx - x, ty - y);
      leg = { sx: x, sy: y, tx, ty, dur: Math.max(0.15, d / (base * g.pace)), u: 0 };
    }
    leg.u = Math.min(1, leg.u + dt / leg.dur);
    // creeping is steady; darting speeds up and slows down
    const e = calm && !leg.bolt ? leg.u : smooth(leg.u);
    const nx = lerp(leg.sx, leg.tx, e);
    const ny = lerp(leg.sy, leg.ty, e);
    vx = (nx - x) / dt;
    vy = (ny - y) / dt;
    x = nx;
    y = ny;
    if (leg.u >= 1) {
      leg = null;
      rest = between(g.rest[0], g.rest[1]) / speed ** 0.25;
    }
  };

  const stepHop = (dt: number) => {
    if (!leg) {
      rest -= dt;
      vx = vy = 0;
      lift = 0;
      if (rest > 0) return;
      const { tx, ty } = target(40 * Math.sqrt(speed), 90 * Math.sqrt(speed));
      leg = { sx: x, sy: y, tx, ty, dur: 0.34, u: 0 };
    }
    leg.u = Math.min(1, leg.u + dt / leg.dur);
    const nx = lerp(leg.sx, leg.tx, leg.u);
    const ny = lerp(leg.sy, leg.ty, leg.u);
    vx = (nx - x) / dt;
    vy = (ny - y) / dt;
    x = nx;
    y = ny;
    lift = Math.sin(Math.PI * leg.u) * 26;
    if (leg.u >= 1) {
      leg = null;
      lift = 0;
      rest = between(0.45, 1.1) / speed ** 0.25;
    }
  };

  // --- heading movers: always on the go, turning as they please --------------
  let heading = rand() * Math.PI * 2;
  let spin = 0;
  let burst = 0;
  let bolt = 0;
  let nextBurst = between(2, 4);
  let blink = between(2.2, 3.8) / speed;
  let fade = 0; // 0 = visible; counts through a fade-out (0..1) then fade-in (1..2)

  const HEAD: Partial<Record<Gait, { pace: number; wander: number }>> = {
    flutter: { pace: 1.25, wander: 9 },
    swim: { pace: 0.9, wander: 3 },
    float: { pace: 0.85, wander: 3 },
    blink: { pace: 0.6, wander: 3 },
  };

  const stepHeading = (dt: number) => {
    const g = HEAD[gait]!;
    spin += (rand() - 0.5) * g.wander * 6 * dt;
    spin *= Math.exp(-2.5 * dt);
    spin = clamp(spin, -g.wander * 0.5, g.wander * 0.5);
    heading += spin * dt;
    // near an edge, turn back towards the middle
    const edge = 36;
    if (x < x0 + edge || x > x1 - edge || y < y0 + edge || y > y1 - edge) {
      const home = Math.atan2(box.h / 2 - y, box.w / 2 - x);
      const d = Math.atan2(Math.sin(home - heading), Math.cos(home - heading));
      heading += d * Math.min(1, 4 * dt);
    }
    let pace = g.pace;
    if (gait === 'flutter') pace *= 0.8 + 0.4 * Math.sin(t * 1.7);
    if (bolt <= 0 && rand() < skittish * dt) {
      // startled: veer off sharply and speed away for a moment
      bolt = 0.3;
      heading += (rand() < 0.5 ? -1 : 1) * between(1, 2);
    }
    if (bolt > 0) {
      bolt -= dt;
      pace = Math.max(pace, 0.8) * 2.6;
    }
    if (gait === 'swim') {
      nextBurst -= dt;
      if (nextBurst <= 0) {
        burst = 0.35;
        nextBurst = between(2, 4) / speed;
      }
      if (burst > 0) {
        burst -= dt;
        pace *= 2.2;
      }
    }
    vx = Math.cos(heading) * base * pace;
    vy = Math.sin(heading) * base * pace;
    x = clamp(x + vx * dt, x0, x1);
    y = clamp(y + vy * dt, y0, y1);
    // a gentle bob, always upwards so it never sinks below its patch of ground
    lift = gait === 'flutter' ? 3 + Math.sin(t * 9) * 3 : gait === 'float' || gait === 'blink' ? 5 + Math.sin(t * 2) * 5 : 0;

    if (gait === 'blink') {
      if (fade === 0) {
        blink -= dt;
        if (blink <= 0) fade = 1e-6;
      } else {
        const before = fade;
        fade += dt / 0.22;
        if (before < 1 && fade >= 1) {
          // vanish here, reappear somewhere else
          const { tx, ty } = target(110, 190);
          x = tx;
          y = ty;
        }
        if (fade >= 2) {
          fade = 0;
          blink = between(2.2, 3.8) / speed;
        }
      }
      opacity = fade === 0 ? 1 : fade < 1 ? 1 - fade : fade - 1;
    }
  };

  const pose: Pose = { x, y, angle, flip, lift, opacity };

  const step = (dt: number): Pose => {
    dt = clamp(dt, 0, 0.1);
    t += dt;
    if (gait === 'hop') stepHop(dt);
    else if (TRAVEL[gait]) stepTravel(dt);
    else stepHeading(dt);

    const moving = Math.hypot(vx, vy) > 4;
    if (facing === 'turn') {
      if (moving) {
        const want = (Math.atan2(vx, -vy) * 180) / Math.PI;
        angle += turnTo(angle, want) * Math.min(1, 12 * dt);
      }
    } else {
      if (vx < -4) flip = true;
      else if (vx > 4) flip = false;
      const lean = clamp((vx / base) * 6, -10, 10);
      const sway = gait === 'still' ? Math.sin(t * 1.3) * 4 : 0;
      angle += (lean + sway - angle) * Math.min(1, 8 * dt);
    }
    pose.x = x;
    pose.y = y - lift;
    pose.angle = angle;
    pose.flip = flip;
    pose.lift = lift;
    pose.opacity = opacity;
    return pose;
  };

  return { step, pose };
}
