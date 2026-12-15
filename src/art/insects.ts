/** The original body plans: insects, snails, mushrooms and amphibians. */
import { INK, PAPER, circ, ell, line, path, poly, r2, shade, spiral, tube, type Drawing, type P, type Part } from './shapes';
import type { BeeArt, BeetleArt, CaterpillarArt, DragonflyArt, FrogArt, MothArt, MushroomArt, NewtArt, SnailArt } from './specs';

// ---------------------------------------------------------------------------
// Body plans. All drawn in a 100 × 100 box.

export function beetle(s: BeetleArt): Drawing {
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

  return {
    parts,
    glows: s.glow ? [{ x: 50, y: ecy + ey - 2, r: 16 }] : undefined,
    anchors: { head: { x: 50, y: headCy - (s.snout ? 2 : 5), s: s.snout ? 0.85 : 1 }, back: { x: 50, y: ecy - 2, s: 1 }, wings: { x: 50, y: ecy - ey * 0.45, s: 1 } },
  };
}

export function moth(s: MothArt): Drawing {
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
  return { parts, anchors: { head: { x: 50, y: 26 + y0, s: 0.9 }, back: { x: 50, y: 40 + y0, s: 0.8 } } };
}

export function snail(s: SnailArt): Drawing {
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
  return { parts, anchors: s.small ? { head: { x: 79, y: 59, s: 0.65, rot: 35 }, back: { x: 45.2, y: 38.4, s: 0.85 }, wings: { x: 45.2, y: 57, s: 0.8 } } : { head: { x: 86, y: 53, s: 0.95, rot: 35 }, back: { x: 44, y: 28, s: 1 }, wings: { x: 44, y: 51, s: 1 } } };
}

export function dragonfly(s: DragonflyArt): Drawing {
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
  return { parts, anchors: { head: { x: 50, y: 11, s: 0.8 }, back: { x: 50, y: 26, s: 0.7 } } };
}

export function caterpillar(s: CaterpillarArt): Drawing {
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
  return { parts, anchors: { head: { x: 85, y: 50, s: 0.85 }, back: { x: 50, y: 50, s: 0.9 }, wings: { x: 50, y: 58, s: 0.8 } } };
}

export function bee(s: BeeArt): Drawing {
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
  return { parts, anchors: { head: { x: 50, y: 18, s: 0.9 }, back: { x: 50, y: 31, s: 0.9 } } };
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

export function mushroom(s: MushroomArt): Drawing {
  if (s.cap === 'dome') return { parts: domeMushroom(50, 90, 1, s, true), anchors: { head: { x: 50, y: 25, s: 1 }, back: { x: 50, y: 25, s: 1 }, wings: { x: 50, y: 70, s: 0.8 } } };
  if (s.cap === 'cluster') {
    const parts: Part[] = [path('M14,90 C40,93 64,93 88,90', { w: 0.8 })];
    parts.push(...domeMushroom(30, 90, 0.5, s, false));
    parts.push(...domeMushroom(72, 91, 0.42, s, false));
    parts.push(...domeMushroom(52, 91, 0.72, s, false));
    return {
      parts,
      glows: s.glow ? [{ x: 52, y: 52, r: 26 }, { x: 30, y: 66, r: 15 }, { x: 72, y: 72, r: 12 }] : undefined,
      anchors: { head: { x: 52, y: 45, s: 0.75 }, back: { x: 52, y: 45, s: 0.75 } },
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
  return { parts, anchors: { head: { x: 50, y: 15, s: 1 }, back: { x: 50, y: 15, s: 1 }, wings: { x: 50, y: 74, s: 0.8 } } };
}

export function frog(s: FrogArt): Drawing {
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
  return { parts, anchors: { head: { x: 50, y: 21, s: 1 }, back: { x: 50, y: 46, s: 1 }, wings: { x: 50, y: 38, s: 1.1 } } };
}

export function newt(s: NewtArt): Drawing {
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
  return { parts, anchors: { head: { x: 50, y: 12, s: 0.75 }, back: { x: 49, y: 38, s: 0.8 }, wings: { x: 48, y: 38, s: 0.9 } } };
}
