/** Shared drawing vocabulary for specimen art: shapes, helpers and types. */

export const INK = '#3b2c1e';
export const PAPER = '#f7f0e0';

export type Attrs = Record<string, number | string>;
export type Part = {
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
/** A soft halo of light behind the drawing; colour defaults to the spec's glow. */
export type Glow = { x: number; y: number; r: number; color?: string };
/** Where accessories attach: x, y and a size scale. */
export type Anchor = { x: number; y: number; s: number; /** Tilt in degrees, for heads that face sideways. */ rot?: number };
/** `nose` is where a single forward horn goes, for creatures in profile. */
export type Anchors = { head: Anchor; nose?: Anchor; back?: Anchor; wings?: Anchor };
export type Drawing = { parts: Part[]; glows?: Glow[]; anchors?: Anchors };

export type P = [number, number];

// ---------------------------------------------------------------------------
// Shape helpers

export const r2 = (n: number) => Math.round(n * 100) / 100;

export const ell = (cx: number, cy: number, rx: number, ry: number, more: Partial<Part> = {}, rot = 0): Part => ({
  tag: 'ellipse',
  a: rot ? { cx, cy, rx, ry, transform: `rotate(${rot} ${cx} ${cy})` } : { cx, cy, rx, ry },
  ...more,
});
export const circ = (cx: number, cy: number, r: number, more: Partial<Part> = {}): Part => ({
  tag: 'circle',
  a: { cx, cy, r },
  ...more,
});
export const path = (d: string, more: Partial<Part> = {}): Part => ({ tag: 'path', a: { d }, ...more });
export const line = (x1: number, y1: number, x2: number, y2: number, more: Partial<Part> = {}): Part => ({
  tag: 'line',
  a: { x1, y1, x2, y2 },
  ...more,
});
export const poly = (points: string, more: Partial<Part> = {}): Part => ({ tag: 'polyline', a: { points }, ...more });

/** Smooth closed curve through points (Catmull-Rom → cubic Bézier). */
export function smoothClosed(pts: P[]): string {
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
export function tube(pts: P[], radii: number[]): string {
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
export function spiral(cx: number, cy: number, rMax: number, turns: number, phase = 0): string {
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

/** Enlarge a whole drawing about (cx, cy), anchors and glows included. */
export function scaleDrawing(d: Drawing, k: number, cx: number, cy: number): Drawing {
  const t = `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`;
  const at = <T extends { x: number; y: number }>(p: T): T => ({ ...p, x: r2(cx + (p.x - cx) * k), y: r2(cy + (p.y - cy) * k) });
  const anchor = (a?: Anchor) => (a ? { ...at(a), s: r2(a.s * k) } : undefined);
  return {
    parts: d.parts.map((p) => ({ ...p, t: p.t ? `${t} ${p.t}` : t, w: r2((p.w ?? 1) / k) })),
    glows: d.glows?.map((g) => ({ ...at(g), r: r2(g.r * k) })),
    anchors: d.anchors && {
      head: anchor(d.anchors.head)!,
      nose: anchor(d.anchors.nose),
      back: anchor(d.anchors.back),
      wings: anchor(d.anchors.wings),
    },
  };
}

export function shade(hex: string, f: number): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex;
  const c = [m[1], m[2], m[3]].map((h) => Math.max(0, Math.min(255, Math.round(parseInt(h, 16) * f))));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
