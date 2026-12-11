/**
 * Hand-drawn specimen art.
 *
 * Every critter is described by a small "art spec" (body plan + colours +
 * a few flags). A renderer for each body plan turns that into a list of
 * shapes, and the composer below inks and paints them:
 *
 *   - "sketch":     ink lines only, like a first field sketch
 *   - "painted":    ink plus a slightly mis-registered watercolour wash
 *   - "silhouette": a solid ink shadow, for specimens not yet discovered
 *
 * A wobble filter (turbulence + displacement) roughens every line so nothing
 * looks computer-perfect, and a grain filter gives the wash some paper tooth.
 *
 * To use your own drawing for a species instead, set `image` on it in
 * species.ts (see the README).
 */

export const INK = '#3b2c1e';
export const PAPER = '#f7f0e0';

type Base = { c1: string; c2?: string; c3?: string; glow?: string };
export type BeetleArt = Base & {
  plan: 'beetle';
  shape?: 'round' | 'long';
  pattern?: 'spots' | 'stripes' | 'mottled' | 'plain';
  spots?: number;
  inkSpots?: boolean;
  snout?: boolean;
  antlers?: boolean;
  shine?: boolean;
};
export type MothArt = Base & {
  plan: 'moth';
  antenna: 'feather' | 'club';
  wing?: 'moth' | 'butterfly';
  eyespots?: boolean;
  tails?: boolean;
  band?: string;
  dots?: string;
  clock?: boolean;
};
export type SnailArt = Base & { plan: 'snail'; shell?: 'spiral' | 'bands' | 'china'; small?: boolean };
export type DragonflyArt = Base & { plan: 'dragonfly'; slender?: boolean };
export type CaterpillarArt = Base & { plan: 'caterpillar'; fuzzy?: boolean; horn?: boolean; stripe?: boolean };
export type BeeArt = Base & { plan: 'bee' };
export type MushroomArt = Base & { plan: 'mushroom'; cap: 'dome' | 'bell' | 'cluster'; spots?: boolean };
export type FrogArt = Base & { plan: 'frog' };
export type NewtArt = Base & { plan: 'newt' };

export type ArtSpec =
  | BeetleArt
  | MothArt
  | SnailArt
  | DragonflyArt
  | CaterpillarArt
  | BeeArt
  | MushroomArt
  | FrogArt
  | NewtArt;

export type RenderMode = 'sketch' | 'painted' | 'silhouette';

type Attrs = Record<string, number | string>;
type Part = {
  tag: 'path' | 'ellipse' | 'circle' | 'line' | 'polyline';
  a: Attrs;
  /** Watercolour fill. Opaque fills also hide the lines drawn before them. */
  fill?: string;
  fillOpacity?: number;
  /** 'line' (default) = outline; 'solid' = filled with ink; 'none' = no ink. */
  ink?: 'line' | 'solid' | 'none';
  /** Ink width multiplier. */
  w?: number;
  /** A coloured brush stroke instead of a fill (stripes, bands). */
  paint?: { color: string; width: number; opacity?: number };
  /** Also draw a copy mirrored across the centre line (x = 50). */
  mirror?: boolean;
  /** Fine detail: left out of silhouettes. */
  detail?: boolean;
  /** Extra transform, applied before mirroring. */
  t?: string;
};
type Glow = { x: number; y: number; r: number };
type Drawing = { parts: Part[]; glows?: Glow[] };

type P = [number, number];

// ---------------------------------------------------------------------------
// Shape helpers

const r2 = (n: number) => Math.round(n * 100) / 100;

const ell = (cx: number, cy: number, rx: number, ry: number, more: Partial<Part> = {}, rot = 0): Part => ({
  tag: 'ellipse',
  a: rot ? { cx, cy, rx, ry, transform: `rotate(${rot} ${cx} ${cy})` } : { cx, cy, rx, ry },
  ...more,
});
const circ = (cx: number, cy: number, r: number, more: Partial<Part> = {}): Part => ({
  tag: 'circle',
  a: { cx, cy, r },
  ...more,
});
const path = (d: string, more: Partial<Part> = {}): Part => ({ tag: 'path', a: { d }, ...more });
const line = (x1: number, y1: number, x2: number, y2: number, more: Partial<Part> = {}): Part => ({
  tag: 'line',
  a: { x1, y1, x2, y2 },
  ...more,
});
const poly = (points: string, more: Partial<Part> = {}): Part => ({ tag: 'polyline', a: { points }, ...more });

/** Smooth closed curve through points (Catmull-Rom → cubic Bézier). */
function smoothClosed(pts: P[]): string {
  const n = pts.length;
  let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r2(c1[0])},${r2(c1[1])} ${r2(c2[0])},${r2(c2[1])} ${r2(p2[0])},${r2(p2[1])}`;
  }
  return d + 'Z';
}

/** Outline of a tapering tube along a centre line (bodies, tails). */
function tube(pts: P[], radii: number[]): string {
  const n = pts.length;
  const left: P[] = [];
  const right: P[] = [];
  const dirs: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    dirs.push([dx, dy]);
    left.push([pts[i][0] - dy * radii[i], pts[i][1] + dx * radii[i]]);
    right.push([pts[i][0] + dy * radii[i], pts[i][1] - dx * radii[i]]);
  }
  const start: P = [pts[0][0] - dirs[0][0] * radii[0], pts[0][1] - dirs[0][1] * radii[0]];
  const end: P = [pts[n - 1][0] + dirs[n - 1][0] * radii[n - 1], pts[n - 1][1] + dirs[n - 1][1] * radii[n - 1]];
  return smoothClosed([start, ...left, end, ...right.reverse()]);
}

/** Archimedean spiral, as an open path. */
function spiral(cx: number, cy: number, rMax: number, turns: number, phase = 0): string {
  const steps = Math.round(turns * 36);
  const thetaMax = turns * Math.PI * 2;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * thetaMax;
    const r = (th / thetaMax) * rMax;
    const x = cx + r * Math.cos(th + phase);
    const y = cy + r * Math.sin(th + phase);
    d += `${i ? 'L' : 'M'}${r2(x)},${r2(y)}`;
  }
  return d;
}

function shade(hex: string, f: number): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex;
  const c = [m[1], m[2], m[3]].map((h) => Math.max(0, Math.min(255, Math.round(parseInt(h, 16) * f))));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------------------
// Body plans. All drawn in a 100 × 100 box.

function beetle(s: BeetleArt): Drawing {
  const long = s.shape === 'long';
  const ex = long ? 17 : 21;
  const ey = (long ? 28 : 25) - (s.antlers ? 3 : 0);
  const ecy = (long ? 62 : 61) + (s.antlers ? 7 : 0);
  const top = ecy - ey;
  const proCy = top - 5;
  const proRx = ex * 0.68;
  const headCy = proCy - 10;
  const pro = s.c2 ?? shade(s.c1, 0.6);
  const head = s.c3 && !s.pattern ? s.c3 : pro;
  const parts: Part[] = [];

  // legs (under the body)
  parts.push(
    poly(`${50 - proRx + 2},${proCy + 2} ${50 - proRx - 8},${proCy - 4} ${50 - proRx - 12},${proCy - 13} ${50 - proRx - 15},${proCy - 16}`, { mirror: true, w: 0.9 }),
    poly(`${50 - ex + 4},${ecy - 10} ${50 - ex - 9},${ecy - 13} ${50 - ex - 16},${ecy - 7}`, { mirror: true, w: 0.9 }),
    poly(`${50 - ex + 5},${ecy + 4} ${50 - ex - 6},${ecy + 12} ${50 - ex - 10},${ecy + 25}`, { mirror: true, w: 0.9 }),
  );

  // antennae
  if (s.snout) {
    parts.push(poly(`48,${headCy - 9} 42,${headCy - 13} 38,${headCy - 22}`, { mirror: true, w: 0.8 }));
    parts.push(ell(38, headCy - 23, 1.8, 2.6, { ink: 'solid', mirror: true }));
  } else if (!s.antlers) {
    parts.push(path(`M47,${headCy - 4} C44,${headCy - 10} 40,${headCy - 14} 35,${headCy - 17}`, { mirror: true, w: 0.8 }));
    parts.push(ell(34.5, headCy - 17.5, 1.6, 2.4, { ink: 'solid', mirror: true }, -50));
  }

  // glowing abdomen tip (fireflies)
  if (s.glow) {
    parts.push(ell(50, ecy + ey - 1, ex * 0.5, 7, { fill: s.glow }));
  }

  // wing cases, thorax, head
  parts.push(ell(50, ecy, ex, ey, { fill: s.c1 }));

  if (s.pattern === 'stripes') {
    const c = s.c3 ?? shade(s.c1, 0.6);
    parts.push(path(`M${50 - ex * 0.45},${top + 5} C${50 - ex * 0.55},${ecy} ${50 - ex * 0.5},${ecy + ey * 0.6} ${50 - ex * 0.3},${ecy + ey - 5}`, { ink: 'none', paint: { color: c, width: 3.2 }, mirror: true }));
    parts.push(path(`M${50 - ex * 0.8},${top + 9} C${50 - ex * 0.95},${ecy} ${50 - ex * 0.85},${ecy + ey * 0.4} ${50 - ex * 0.6},${ecy + ey * 0.75}`, { ink: 'none', paint: { color: c, width: 2.4 }, mirror: true }));
  } else if (s.pattern === 'spots') {
    const spots: [number, number, number][] = [
      [50 - ex * 0.5, ecy - ey * 0.42, 4.2],
      [50 - ex * 0.55, ecy + ey * 0.25, 4],
      [50 - ex * 0.22, ecy + ey * 0.62, 3],
      [50 - ex * 0.8, ecy - ey * 0.05, 2.6],
      [50 - ex * 0.25, ecy - ey * 0.05, 2.4],
    ];
    for (const [x, y, r] of spots.slice(0, s.spots ?? 3)) {
      parts.push(
        s.inkSpots !== false
          ? circ(x, y, r, { ink: 'solid', mirror: true })
          : circ(x, y, r, { fill: s.c3 ?? PAPER, mirror: true, w: 0.7 }),
      );
    }
  } else if (s.pattern === 'mottled') {
    const c = s.c3 ?? shade(s.c1, 0.7);
    const blobs: [number, number, number][] = [
      [50 - ex * 0.5, ecy - ey * 0.5, 2.6],
      [50 - ex * 0.7, ecy - ey * 0.1, 2],
      [50 - ex * 0.35, ecy + ey * 0.1, 2.8],
      [50 - ex * 0.6, ecy + ey * 0.45, 2.2],
      [50 - ex * 0.25, ecy + ey * 0.7, 1.8],
    ];
    for (const [x, y, r] of blobs) parts.push(ell(x, y, r, r * 0.75, { fill: c, ink: 'none', mirror: true, detail: true }, 20));
  }

  if (s.shine) {
    parts.push(ell(50 - ex * 0.55, ecy - ey * 0.35, 3, 9, { fill: '#ffffff', fillOpacity: 0.55, ink: 'none', detail: true }, 18));
  }

  // wing-case seam
  parts.push(line(50, top + 1, 50, ecy + ey - 1, { w: 0.9 }));

  parts.push(ell(50, proCy, proRx, 8, { fill: pro }));
  if (s.antlers) {
    // stag-beetle mandibles: bowed outwards, tips hooking in, with a small inner tine
    parts.push(path(`M46,${headCy - 4} C38,${headCy - 9} 36,${headCy - 18} 43,${headCy - 26} C44,${headCy - 23} 45,${headCy - 21} 47,${headCy - 20} C44,${headCy - 18} 42,${headCy - 15} 43,${headCy - 13} L46,${headCy - 15} C46,${headCy - 11} 47,${headCy - 8} 49,${headCy - 5} Z`, { fill: shade(pro, 0.85), mirror: true, w: 0.9 }));
    parts.push(ell(50, headCy, 9, 6.5, { fill: head }));
  } else {
    parts.push(ell(50, headCy, s.snout ? 6 : 7, 5.5, { fill: head }));
  }
  if (s.snout) parts.push(ell(50, headCy - 10, 2.8, 8, { fill: head }));
  parts.push(circ(45.5, headCy - 1, 1.3, { ink: 'solid', mirror: true, detail: true }));

  return { parts, glows: s.glow ? [{ x: 50, y: ecy + ey - 2, r: 16 }] : undefined };
}

function moth(s: MothArt): Drawing {
  const bfly = s.wing === 'butterfly';
  const c2 = s.c2 ?? s.c1;
  const body = s.c3 ?? shade(s.c1, 0.55);
  const parts: Part[] = [];
  const y0 = s.tails ? -6 : 0; // luna moths have long tails: lift everything a little

  const fore = bfly
    ? `M48,${38 + y0} C40,${22 + y0} 22,${12 + y0} 10,${18 + y0} C4,${26 + y0} 8,${42 + y0} 20,${50 + y0} C30,${52 + y0} 40,${50 + y0} 48,${46 + y0} Z`
    : `M48,${36 + y0} C40,${26 + y0} 24,${16 + y0} 8,${20 + y0} C6,${30 + y0} 10,${42 + y0} 18,${50 + y0} C28,${52 + y0} 40,${50 + y0} 48,${46 + y0} Z`;
  const hind = s.tails
    ? `M48,${46 + y0} C38,${48 + y0} 22,${54 + y0} 22,${64 + y0} C22,${72 + y0} 28,${78 + y0} 29,${86 + y0} C30,${92 + y0} 29,${97 + y0} 26,${100 + y0} C33,${98 + y0} 37,${90 + y0} 38,${80 + y0} C44,${72 + y0} 48,${60 + y0} 48,${52 + y0} Z`
    : bfly
      ? `M48,${46 + y0} C36,${48 + y0} 18,${54 + y0} 18,${68 + y0} C18,${80 + y0} 32,${86 + y0} 40,${78 + y0} C45,${72 + y0} 48,${60 + y0} 48,${52 + y0} Z`
      : `M48,${46 + y0} C38,${48 + y0} 24,${52 + y0} 20,${62 + y0} C18,${72 + y0} 30,${78 + y0} 38,${74 + y0} C44,${70 + y0} 47,${60 + y0} 48,${52 + y0} Z`;

  parts.push(path(hind, { fill: c2, mirror: true }));
  if (s.eyespots) {
    const ex = s.tails ? 31 : 32;
    const ey = (s.tails ? 64 : 66) + y0;
    parts.push(circ(ex, ey, 6.5, { fill: s.band ?? '#e8b04a', mirror: true, w: 0.8 }));
    parts.push(circ(ex, ey, 3.2, { ink: 'solid', mirror: true }));
    parts.push(circ(ex - 1, ey - 1, 1.1, { fill: '#ffffff', ink: 'none', mirror: true, detail: true }));
  }
  parts.push(path(`M47,${50 + y0} L${bfly ? 26 : 28},${68 + y0}`, { mirror: true, w: 0.5, detail: true }));

  parts.push(path(fore, { fill: s.c1, mirror: true }));
  // veins
  parts.push(path(`M47,${40 + y0} C36,${32 + y0} 24,${26 + y0} 14,${23 + y0}`, { mirror: true, w: 0.5, detail: true }));
  parts.push(path(`M47,${43 + y0} C36,${40 + y0} 22,${38 + y0} 12,${36 + y0}`, { mirror: true, w: 0.5, detail: true }));
  if (s.band) {
    parts.push(path(`M14,${32 + y0} C24,${31 + y0} 34,${35 + y0} 42,${42 + y0}`, { ink: 'none', paint: { color: s.band, width: 3.6 }, mirror: true }));
  }
  if (s.dots) {
    for (const [x, y] of [[13, 24], [11, 31], [13, 39], [18, 46]] as P[]) {
      parts.push(circ(x, y + y0, 1.9, { fill: s.dots, ink: 'none', mirror: true, detail: true }));
    }
  }
  if (s.clock) {
    const cx = 24;
    const cy = 33 + y0;
    parts.push(circ(cx, cy, 6.5, { fill: '#f4ead0', mirror: true, w: 0.8 }));
    parts.push(line(cx, cy, cx, cy - 4.5, { mirror: true, w: 0.7, detail: true }));
    parts.push(line(cx, cy, cx + 3, cy + 1.5, { mirror: true, w: 0.7, detail: true }));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      parts.push(line(r2(cx + Math.cos(a) * 5), r2(cy + Math.sin(a) * 5), r2(cx + Math.cos(a) * 6.3), r2(cy + Math.sin(a) * 6.3), { mirror: true, w: 0.6, detail: true }));
    }
  }

  // body
  parts.push(ell(50, 60 + y0, 4, 13, { fill: body }));
  parts.push(ell(50, 41 + y0, 5, 8, { fill: shade(body, 1.15) }));
  parts.push(circ(50, 31 + y0, 4.2, { fill: body }));
  if (!bfly) {
    for (let i = 0; i < 3; i++) parts.push(path(`M46.5,${54 + i * 5 + y0} Q50,${56 + i * 5 + y0} 53.5,${54 + i * 5 + y0}`, { w: 0.5, detail: true }));
  }

  // antennae
  if (s.antenna === 'feather') {
    parts.push(ell(41.5, 19 + y0, 2.6, 9, { fill: shade(body, 1.2), mirror: true, w: 0.7 }, -32));
    parts.push(path(`M48,${28 + y0} L37,${12 + y0}`, { mirror: true, w: 0.6, detail: true }));
  } else {
    parts.push(path(`M48.5,${28 + y0} C46,${21 + y0} 43,${14 + y0} 40,${9 + y0}`, { mirror: true, w: 0.8 }));
    parts.push(ell(39.6, 8.4 + y0, 1.8, 2.6, { ink: 'solid', mirror: true }, -30));
  }
  return { parts };
}

function snail(s: SnailArt): Drawing {
  const body = s.c3 ?? '#d8c3a2';
  const parts: Part[] = [];
  const t = s.small ? 'translate(10 16) scale(0.8)' : undefined;
  const w = s.small ? 1.25 : 1;
  parts.push(line(84, 57, 91, 41, { w: 0.9 * w, t }), line(79, 58, 80, 44, { w: 0.9 * w, t }));
  parts.push(circ(91, 40.5, 2, { ink: 'solid', t }), circ(80, 43.5, 1.8, { ink: 'solid', t }));
  parts.push(
    path('M10,80 C10,76 20,75 32,74 L66,72 C70,64 74,56 82,54 C90,53 95,60 93,68 C91,76 84,80 74,81 L18,82 C13,82 10,82 10,80 Z', { fill: body, w, t }),
  );
  parts.push(path('M90,66 L96,64', { w: 0.8 * w, t }), circ(87.5, 61.5, 1.1, { ink: 'solid', detail: true, t }));
  parts.push(path('M22,79 C34,78 48,78 62,77', { w: 0.5 * w, detail: true, t }));
  parts.push(circ(44, 51, 24, { fill: s.c1, w, t }));
  if (s.shell === 'bands' && s.c2) {
    parts.push(path(spiral(46, 53, 22, 2.3, 0.6), { ink: 'none', paint: { color: s.c2, width: 3.6 }, t }));
  }
  if (s.shell === 'china' && s.c2) {
    for (const [x, y] of [[30, 40], [58, 36], [62, 58], [34, 64], [48, 30], [24, 54], [50, 70]] as P[]) {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        parts.push(circ(r2(x + Math.cos(a) * 1.8), r2(y + Math.sin(a) * 1.8), 1.4, { fill: s.c2, ink: 'none', detail: true, t }));
      }
      parts.push(circ(x, y, 0.9, { fill: '#e2b84f', ink: 'none', detail: true, t }));
    }
  }
  parts.push(path(spiral(46, 53, 22, 2.3), { w: 0.9 * w, t }));
  parts.push(ell(34, 38, 5, 2.6, { fill: '#ffffff', fillOpacity: 0.5, ink: 'none', detail: true, t }, -35));
  return { parts };
}

function dragonfly(s: DragonflyArt): Drawing {
  const sl = !!s.slender;
  const wing = s.c3 ?? '#cfe3ea';
  const eye = s.c2 ?? shade(s.c1, 0.6);
  const parts: Part[] = [];
  // wings
  parts.push(ell(27, 25, 21, sl ? 3.6 : 4.8, { fill: wing, fillOpacity: 0.45, mirror: true, w: 0.7 }, -6));
  parts.push(ell(28, 34, 20, sl ? 4 : 5.8, { fill: wing, fillOpacity: 0.45, mirror: true, w: 0.7 }, 7));
  parts.push(path('M46,26 C34,24 20,24 8,23', { mirror: true, w: 0.4, detail: true }));
  parts.push(path('M46,32 C34,34 20,36 9,36', { mirror: true, w: 0.4, detail: true }));
  parts.push(ell(10, 23.2, 2.2, 1, { ink: 'solid', mirror: true, detail: true }, -6));
  parts.push(ell(10.5, 36.3, 2.2, 1, { ink: 'solid', mirror: true, detail: true }, 7));
  // abdomen
  const r = sl ? 2.3 : 3.6;
  parts.push(
    path(tube([[50, 36], [50, 50], [50, 64], [50, 78], [50, 90], [50, 95]], [r + 0.6, r, r * 0.9, r * 0.85, r * 0.95, r * 0.5]), { fill: s.c1 }),
  );
  for (let y = 44; y < 92; y += 7) parts.push(line(50 - r, y, 50 + r, y, { w: 0.5, detail: true }));
  // thorax, head, eyes
  parts.push(ell(50, 28, sl ? 4.5 : 6, sl ? 6.5 : 8, { fill: shade(s.c1, 0.9) }));
  parts.push(ell(50, 19.5, 4.6, 3, { fill: s.c1 }));
  const ex = sl ? 43.5 : 45;
  parts.push(circ(ex, 15.5, sl ? 4.2 : 6, { fill: eye, mirror: true }));
  parts.push(circ(ex - 1.2, 14, 1.2, { fill: '#ffffff', ink: 'none', mirror: true, detail: true }));
  return { parts };
}

function caterpillar(s: CaterpillarArt): Drawing {
  const parts: Part[] = [];
  const head = s.c2 ?? shade(s.c1, 0.8);
  // an arched body, tail on the left, head raised on the right
  const center: P[] = [[13, 76], [22, 74], [31, 67], [40, 60], [50, 58], [60, 62], [69, 67], [77, 66]];
  const radii = [5.5, 7, 7.6, 7.8, 8, 8, 8, 8];
  // prolegs under the tail end and true legs under the front
  for (const i of [1, 2, 6, 7]) {
    const [x, y] = center[i];
    parts.push(ell(x, y + radii[i] + 1, 2, 2.8, { fill: head, w: 0.7 }));
  }
  if (s.horn) parts.push(path('M14,71 C9,63 13,58 18,60', { w: 1.1 }));
  parts.push(path(tube(center, radii), { fill: s.c1 }));
  for (let i = 1; i < center.length; i++) {
    const a = center[i - 1];
    const b = center[i];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const r = (radii[i - 1] + radii[i]) / 2 - 0.6;
    // segment crease across the body
    parts.push(path(`M${r2(x - dy * r)},${r2(y + dx * r)} Q${r2(x + dx * 1.6)},${r2(y + dy * 1.6)} ${r2(x + dy * r)},${r2(y - dx * r)}`, { w: 0.5, detail: true }));
    if (s.stripe && s.c3) {
      parts.push(line(r2(a[0] - dy * 3), r2(a[1] + dx * 3), r2(b[0] - dy * 3), r2(b[1] + dx * 3), { ink: 'none', paint: { color: s.c3, width: 2.2 } }));
    } else if (s.c3) {
      parts.push(circ(r2(x + dy * 3.5), r2(y - dx * 3.5), 1.9, { fill: s.c3, ink: 'none', detail: true }));
    }
    if (s.fuzzy) {
      for (const k of [-1, 0, 1]) {
        const ox = x + dy * r + dx * k * 2.6;
        const oy = y - dx * r + dy * k * 2.6;
        parts.push(line(r2(ox), r2(oy), r2(ox + dy * 5 + dx * k * 1.5), r2(oy - dx * 5 + dy * k * 1.5), { w: 0.55, detail: true }));
      }
    }
  }
  const hx = 85, hy = 58;
  parts.push(circ(hx, hy, 9, { fill: head }));
  parts.push(circ(hx + 3.5, hy - 2, 1.5, { ink: 'solid', detail: true }));
  parts.push(path(`M${hx + 5},${hy + 4} Q${hx + 7},${hy + 6} ${hx + 8},${hy + 3}`, { w: 0.6, detail: true }));
  parts.push(line(hx + 1, hy - 8.5, hx + 2, hy - 13, { w: 0.8 }), line(hx + 5, hy - 7.5, hx + 8, hy - 11.5, { w: 0.8 }));
  return { parts };
}

function bee(s: BeeArt): Drawing {
  const dark = s.c2 ?? INK;
  const wing = s.c3 ?? '#dbe8ee';
  const parts: Part[] = [];
  parts.push(poly('42,44 34,52 32,61', { mirror: true, w: 0.9 }));
  parts.push(poly('42,50 31,58 29,68', { mirror: true, w: 0.9 }));
  parts.push(poly('44,58 37,70 35,81', { mirror: true, w: 0.9 }));
  parts.push(ell(31, 34, 15, 7, { fill: wing, fillOpacity: 0.5, mirror: true, w: 0.7 }, -28));
  parts.push(ell(34, 46, 10, 5.4, { fill: wing, fillOpacity: 0.5, mirror: true, w: 0.7 }, -10));
  // abdomen with bands
  const cx = 50, cy = 64, rx = 14, ry = 18;
  parts.push(ell(cx, cy, rx, ry, { fill: s.c1 }));
  const wAt = (y: number) => rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) - 0.6;
  for (const [y1, y2] of [[53, 58], [63, 68], [73, 77]]) {
    const w1 = wAt(y1), w2 = wAt(y2);
    parts.push(path(`M${r2(cx - w1)},${y1} Q${cx},${y1 + 3} ${r2(cx + w1)},${y1} L${r2(cx + w2)},${y2} Q${cx},${y2 + 3} ${r2(cx - w2)},${y2} Z`, { fill: dark, ink: 'none' }));
  }
  // thorax with fuzz
  parts.push(circ(50, 40, 11, { fill: dark }));
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    parts.push(line(r2(50 + Math.cos(a) * 10.5), r2(40 + Math.sin(a) * 10.5), r2(50 + Math.cos(a) * 13), r2(40 + Math.sin(a) * 13), { w: 0.5, detail: true }));
  }
  parts.push(ell(50, 38, 6, 4, { fill: s.c1, ink: 'none', detail: true }));
  parts.push(circ(50, 24, 7, { fill: dark }));
  parts.push(ell(45.5, 23, 2.4, 3.8, { ink: 'solid', mirror: true }));
  parts.push(poly('47.5,18 45,11 40,8', { mirror: true, w: 0.8 }));
  return { parts };
}

function domeMushroom(x: number, y: number, sc: number, s: MushroomArt, withGround: boolean): Part[] {
  const t = `translate(${x} ${y}) scale(${sc}) translate(-50 -90)`;
  const w = 1 / sc;
  const stem = s.c3 ?? '#efe3c8';
  const parts: Part[] = [];
  if (withGround) {
    parts.push(path('M22,90 C40,92 60,92 78,90', { w: 0.8 * w, t }));
    parts.push(path('M28,90 L30,84 M31,90 L34,85 M66,90 L68,85 M70,90 L73,84', { w: 0.6 * w, detail: true, t }));
  }
  parts.push(path('M44,90 C45,78 45,66 44,58 L56,58 C55,66 55,78 56,90 C52,92 48,92 44,90 Z', { fill: stem, w, t }));
  parts.push(path('M44,67 C48,70 52,70 56,67', { w: 0.6 * w, detail: true, t }));
  parts.push(path('M18,60 C18,34 34,24 50,24 C66,24 82,34 82,60 C70,64 30,64 18,60 Z', { fill: s.c1, w, t }));
  parts.push(path('M24,61 C36,65 64,65 76,61', { w: 0.5 * w, detail: true, t }));
  if (s.spots) {
    for (const [cx, cy, r] of [[36, 40, 4], [54, 33, 3.4], [67, 45, 3.6], [47, 50, 2.6], [27, 52, 2.4], [60, 55, 2]] as [number, number, number][]) {
      parts.push(circ(cx, cy, r, { fill: s.c2 ?? '#fbf5e6', w: 0.6 * w, t }));
    }
  }
  parts.push(ell(36, 34, 7, 2.6, { fill: '#ffffff', fillOpacity: 0.4, ink: 'none', detail: true, t }, -25));
  return parts;
}

function mushroom(s: MushroomArt): Drawing {
  if (s.cap === 'dome') return { parts: domeMushroom(50, 90, 1, s, true) };
  if (s.cap === 'cluster') {
    const parts: Part[] = [path('M14,90 C40,93 64,93 88,90', { w: 0.8 })];
    parts.push(...domeMushroom(30, 90, 0.5, s, false));
    parts.push(...domeMushroom(72, 91, 0.42, s, false));
    parts.push(...domeMushroom(52, 91, 0.72, s, false));
    return {
      parts,
      glows: s.glow ? [{ x: 52, y: 52, r: 26 }, { x: 30, y: 66, r: 15 }, { x: 72, y: 72, r: 12 }] : undefined,
    };
  }
  // bell / inkcap
  const stem = s.c3 ?? '#f1e8d6';
  const edge = s.c2 ?? INK;
  const parts: Part[] = [
    path('M24,92 C40,94 60,94 76,92', { w: 0.8 }),
    path('M30,92 L32,86 M34,92 L37,87 M64,92 L66,87 M68,92 L71,86', { w: 0.6, detail: true }),
    path('M46,92 C47,80 47,72 46,64 L54,64 C53,72 53,80 54,92 Z', { fill: stem }),
    path('M30,64 C30,36 38,14 50,14 C62,14 70,36 70,64 C62,67 38,67 30,64 Z', { fill: s.c1 }),
    path('M31,63 C40,67 60,67 69,63', { ink: 'none', paint: { color: edge, width: 3.4 } }),
  ];
  for (const [x, y] of [[44, 26], [55, 28], [40, 40], [50, 38], [60, 42], [36, 52], [47, 52], [58, 54], [64, 56]] as P[]) {
    parts.push(path(`M${x - 2},${y} L${x},${y + 2.5} L${x + 2},${y}`, { w: 0.5, detail: true }));
  }
  for (const [x, y] of [[35, 67], [47, 69], [60, 68]] as P[]) parts.push(ell(x, y, 1.4, 2.6, { ink: 'solid', detail: true }));
  return { parts };
}

function frog(s: FrogArt): Drawing {
  const spot = s.c2 ?? shade(s.c1, 0.65);
  const eye = s.c3 ?? '#e2b64a';
  const parts: Part[] = [];
  // back legs
  parts.push(path('M22,80 L12,90 M22,80 L17,94 M22,80 L25,95', { mirror: true, w: 0.9 }));
  parts.push(path('M35,62 C23,57 14,66 18,76 C22,84 32,84 39,78 Z', { fill: s.c1, mirror: true }));
  // front legs
  parts.push(path('M27,58 L20,61 M27,58 L23,65 M27,58 L29,65', { mirror: true, w: 0.9 }));
  parts.push(path('M39,44 C33,48 29,52 26,58 L30,60 C32,55 36,52 41,50 Z', { fill: s.c1, mirror: true }));
  // body
  parts.push(path('M50,20 C64,20 72,32 72,50 C72,68 62,78 50,78 C38,78 28,68 28,50 C28,32 36,20 50,20 Z', { fill: s.c1 }));
  parts.push(path('M40,33 C38,45 38,57 41,68', { mirror: true, w: 0.5, detail: true }));
  for (const [x, y, r] of [[44, 44, 3.6], [57, 51, 3], [46, 62, 3.3], [56, 66, 2.3], [39, 54, 2.1], [61, 38, 2]] as [number, number, number][]) {
    parts.push(circ(x, y, r, { fill: spot, ink: 'none', detail: true }));
  }
  parts.push(circ(47.5, 22.5, 0.8, { ink: 'solid', detail: true }), circ(52.5, 22.5, 0.8, { ink: 'solid', detail: true }));
  // eyes
  parts.push(circ(40, 26, 7, { fill: eye, mirror: true }));
  parts.push(ell(40, 26, 3.8, 2.1, { ink: 'solid', mirror: true }));
  parts.push(circ(38.5, 24.4, 1.2, { fill: '#ffffff', ink: 'none', mirror: true, detail: true }));
  return { parts };
}

function newt(s: NewtArt): Drawing {
  const spot = s.c2 ?? '#e07a2e';
  const parts: Part[] = [];
  const legs: [string, P][] = [
    ['45,30 36,27 32,21', [32, 21]],
    ['55,32 64,30 68,24', [68, 24]],
    ['42,55 33,58 29,64', [29, 64]],
    ['51,58 60,62 62,69', [62, 69]],
  ];
  for (const [pts, [x, y]] of legs) {
    parts.push(poly(pts, { w: 1.3 }));
    parts.push(path(`M${x},${y} l-3,-2 M${x},${y} l0,-3.5 M${x},${y} l3,-2`, { w: 0.6, detail: true }));
  }
  const center: P[] = [[50, 9], [51.5, 20], [50, 32], [46.5, 45], [46.5, 57], [52, 69], [57.5, 79], [55.5, 89], [48, 96]];
  parts.push(path(tube(center, [6, 6.2, 7, 7.4, 7, 5.4, 3.8, 2.4, 0.9]), { fill: s.c1 }));
  for (const [x, y, r] of [[50.5, 26, 1.8], [48, 38, 2.2], [46.5, 50, 2], [49, 62, 1.8], [54.5, 73, 1.5], [57, 83, 1.1]] as [number, number, number][]) {
    parts.push(circ(x, y, r, { fill: spot, ink: 'none' }));
  }
  if (s.c3) parts.push(path('M51.5,20 C51,28 49,40 46.5,50 C46,60 50,66 54,72', { ink: 'none', paint: { color: s.c3, width: 1.2, opacity: 0.8 }, detail: true }));
  parts.push(circ(46.6, 9.5, 1.4, { ink: 'solid' }), circ(53.4, 9.5, 1.4, { ink: 'solid' }));
  return { parts };
}

function draw(spec: ArtSpec): Drawing {
  switch (spec.plan) {
    case 'beetle': return beetle(spec);
    case 'moth': return moth(spec);
    case 'snail': return snail(spec);
    case 'dragonfly': return dragonfly(spec);
    case 'caterpillar': return caterpillar(spec);
    case 'bee': return bee(spec);
    case 'mushroom': return mushroom(spec);
    case 'frog': return frog(spec);
    case 'newt': return newt(spec);
  }
}

// ---------------------------------------------------------------------------
// Composer

export type RenderOptions = {
  mode: RenderMode;
  /** Base ink width in box units (100 = full width). */
  ink?: number;
  /** Unique id prefix: needed when several SVGs share one document. */
  uid?: string;
  /** Add classes / pathLength so CSS can animate the drawing in. */
  animate?: boolean;
  /** Seed for the wobble, so each species wobbles a little differently. */
  seed?: number;
};

const attrs = (a: Attrs) =>
  Object.entries(a)
    .map(([k, v]) => `${k}="${typeof v === 'number' ? r2(v) : v}"`)
    .join(' ');

const MIRROR = 'matrix(-1 0 0 1 100 0)';

export function renderSpecimen(spec: ArtSpec, opts: RenderOptions): string {
  const { mode } = opts;
  const ink = opts.ink ?? 1.5;
  const uid = opts.uid ?? 's';
  const seed = opts.seed ?? 3;
  const drawing = draw(spec);
  const out: string[] = [];
  let inkIndex = 0;
  const inkCount = drawing.parts.reduce((n, p) => n + ((p.ink ?? 'line') === 'line' ? (p.mirror ? 2 : 1) : 0), 0);

  const emit = (p: Part, tf: string | undefined) => {
    const base = attrs(p.a);
    const tAttr = tf ? ` transform="${tf}"` : '';
    // shapes that already carry their own transform (rotated ellipses) get wrapped
    const wrap = (inner: string) => (tf ? `<g${tAttr}>${inner}</g>` : inner);
    const sw = r2(ink * (p.w ?? 1));
    const inkMode = p.ink ?? 'line';

    if (mode === 'silhouette') {
      if (p.detail) return;
      if (p.fill && (p.fillOpacity ?? 1) >= 0.4) {
        out.push(wrap(`<${p.tag} ${base} fill="${INK}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`));
      } else if (p.paint) {
        // painted stripes vanish into the silhouette
      } else if (inkMode === 'solid') {
        out.push(wrap(`<${p.tag} ${base} fill="${INK}"/>`));
      } else if (inkMode === 'line' || p.fill) {
        out.push(wrap(`<${p.tag} ${base} fill="none" stroke="${INK}" stroke-width="${r2(sw * 1.4)}" stroke-linecap="round" stroke-linejoin="round"/>`));
      }
      return;
    }

    const opaque = p.fill && (p.fillOpacity ?? 1) >= 0.6;
    if (p.fill && opaque) {
      out.push(wrap(`<${p.tag} ${base} fill="${PAPER}"${opts.animate ? ' class="occ"' : ''}/>`));
    }
    if (p.fill && mode === 'painted') {
      const fo = p.fillOpacity ?? 0.92;
      const edge = shade(p.fill, 0.72);
      const off = 'translate(0.9 0.7)';
      const t2 = tf ? `${off} ${tf}` : off;
      out.push(
        `<g transform="${t2}"${opts.animate ? ' class="wash"' : ''}><${p.tag} ${base} fill="${p.fill}" fill-opacity="${fo}" stroke="${edge}" stroke-opacity="${r2(fo * 0.4)}" stroke-width="${r2(ink * 1.2)}"/></g>`,
      );
    }
    if (p.paint && mode === 'painted') {
      out.push(
        wrap(`<${p.tag} ${base} fill="none" stroke="${p.paint.color}" stroke-width="${p.paint.width}" stroke-opacity="${p.paint.opacity ?? 0.9}" stroke-linecap="round"${opts.animate ? ' class="wash"' : ''}/>`),
      );
    }
    if (inkMode === 'line') {
      const anim = opts.animate
        ? ` pathLength="1" class="ink" style="--i:${r2(inkIndex++ / Math.max(1, inkCount))}"`
        : '';
      out.push(
        wrap(`<${p.tag} ${base} fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${anim}/>`),
      );
    } else if (inkMode === 'solid') {
      out.push(wrap(`<${p.tag} ${base} fill="${INK}" stroke="${INK}" stroke-width="${r2(sw * 0.4)}"${opts.animate ? ' class="ink-solid"' : ''}/>`));
    }
  };

  for (const p of drawing.parts) {
    emit(p, p.t);
    if (p.mirror) emit(p, p.t ? `${MIRROR} ${p.t}` : MIRROR);
  }

  const glow =
    drawing.glows && spec.glow && mode !== 'silhouette'
      ? `<g filter="url(#${uid}-blur)"${opts.animate ? ' class="wash"' : ''}>${drawing.glows
          .map((g) => `<circle cx="${g.x}" cy="${g.y}" r="${g.r}" fill="${spec.glow}" opacity="${mode === 'painted' ? 0.75 : 0.35}"/>`)
          .join('')}</g>`
      : '';

  const grain =
    mode === 'silhouette'
      ? ''
      : `<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="${seed + 7}" result="g"/>` +
        `<feColorMatrix in="g" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="gray"/>` +
        `<feComposite in="wob" in2="gray" operator="arithmetic" k1="0.3" k2="0.72" k3="0" k4="0"/>`;

  const defs =
    `<defs>` +
    `<filter id="${uid}-wob" filterUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${seed}" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="${mode === 'silhouette' ? 1.6 : 2.2}" xChannelSelector="R" yChannelSelector="G" result="wob"/>` +
    grain +
    `</filter>` +
    `<filter id="${uid}-blur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><feGaussianBlur stdDeviation="6"/></filter>` +
    `</defs>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">` +
    defs +
    glow +
    `<g filter="url(#${uid}-wob)"${mode === 'silhouette' ? ' opacity="0.85"' : ''}>${out.join('')}</g>` +
    `</svg>`
  );
}

const urlCache = new Map<string, string>();

/** A data: URL for an <img>, cached per species/mode/size. */
export function specimenUrl(key: string, spec: ArtSpec, mode: RenderMode, ink = 1.5, seed = 3): string {
  const k = `${key}|${mode}|${ink}`;
  let url = urlCache.get(k);
  if (!url) {
    url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderSpecimen(spec, { mode, ink, seed }));
    urlCache.set(k, url);
  }
  return url;
}
