/** Newer body plans: sprites, spiders, crabs, fish, worms, jellies and flowers. */
import { circ, ell, line, path, poly, r2, shade, smoothClosed, tube, type Drawing, type P, type Part } from './shapes';
import type { BlobArt, CrabArt, FishArt, FlowerArt, JellyArt, SpiderArt, WormArt } from './specs';

const WHITE = '#fffdf5';
const LEAF = '#6f9c4e';
const GOLD = '#e2b84f';

/** A round eye with a pupil and a glint. */
function eye(x: number, y: number, r: number): Part[] {
  return [
    circ(x, y, r, { fill: WHITE, w: 0.8 }),
    circ(r2(x + r * 0.15), r2(y + r * 0.12), r2(r * 0.52), { ink: 'solid' }),
    circ(r2(x - r * 0.12), r2(y - r * 0.2), r2(r * 0.2), { fill: '#ffffff', ink: 'none', detail: true }),
  ];
}

export function blob(s: BlobArt): Drawing {
  const shape = s.shape ?? 'round';
  let body: Part;
  let top: number;
  let cy: number;
  let halfW: number;
  switch (shape) {
    case 'pear':
      body = path('M50,30 C64,30 70,44 74,58 C78,74 66,85 50,85 C34,85 22,74 26,58 C30,44 36,30 50,30 Z', { fill: s.c1 });
      [top, cy, halfW] = [30, 62, 25];
      break;
    case 'drop':
      body = path('M50,20 C56,34 76,46 76,62 C76,77 64,85 50,85 C36,85 24,77 24,62 C24,46 44,34 50,20 Z', { fill: s.c1 });
      [top, cy, halfW] = [20, 64, 26];
      break;
    case 'tall':
      body = ell(50, 57, 19, 29, { fill: s.c1 });
      [top, cy, halfW] = [28, 57, 19];
      break;
    case 'lumpy': {
      const pts: P[] = [];
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 - Math.PI / 2;
        const r = 26 + [3, -1.5, 1][i % 3];
        pts.push([50 + Math.cos(a) * r * 1.05, 60 + Math.sin(a) * r * 0.95]);
      }
      body = path(smoothClosed(pts), { fill: s.c1 });
      [top, cy, halfW] = [32, 60, 27];
      break;
    }
    default:
      body = ell(50, 60, 27, 25, { fill: s.c1 });
      [top, cy, halfW] = [35, 60, 27];
  }
  const bottom = 85;
  const limb = shade(s.c1, 0.88);
  const parts: Part[] = [];

  // things behind the body
  if (s.ears === 'cat') {
    parts.push(path(`M31,${top + 12} L33,${top - 6} L43,${top + 4} Z`, { fill: s.c1, mirror: true }));
    parts.push(path(`M34,${top + 6} L35,${top - 1} L39,${top + 3} Z`, { fill: s.cheeks ?? '#e8a7a0', ink: 'none', mirror: true, detail: true }));
  } else if (s.ears === 'round') {
    parts.push(circ(35, top + 5, 7, { fill: s.c1, mirror: true }));
  } else if (s.ears === 'long') {
    parts.push(ell(41, top - 9, 5, 14, { fill: s.c1, mirror: true }, -12));
  } else if (s.ears === 'leaf') {
    parts.push(path(`M42,${top + 4} C28,${top - 2} 24,${top - 14} 30,${top - 20} C36,${top - 12} 40,${top - 4} 42,${top + 4} Z`, { fill: LEAF, mirror: true }));
    parts.push(path(`M41,${top + 2} C36,${top - 6} 33,${top - 12} 31,${top - 17}`, { w: 0.4, mirror: true, detail: true }));
  }
  if (s.tail) {
    parts.push(path(`M${50 + halfW - 4},${cy + 14} C${50 + halfW + 10},${cy + 18} ${50 + halfW + 14},${cy + 2} ${50 + halfW + 6},${cy - 2}`, { paint: { color: s.c1, width: 3 }, w: 1.1 }));
  }
  if (s.arms) parts.push(ell(50 - halfW + 1, cy + 4, 4, 8.5, { fill: s.c1, mirror: true }, 32));
  if (s.feet) parts.push(ell(40, bottom - 1, 7, 4, { fill: limb, mirror: true }));

  parts.push(body);
  if (s.belly) parts.push(ell(50, cy + 9, r2(halfW * 0.55), r2((bottom - cy) * 0.5), { fill: s.belly, ink: 'none' }));
  if (s.stripes) {
    const ry = (bottom - top) / 2;
    const my = (bottom + top) / 2;
    for (const dy of [-0.3, 0.12, 0.52]) {
      const y = my + dy * ry;
      const hw = halfW * Math.sqrt(Math.max(0, 1 - dy * dy)) - 1.5;
      parts.push(path(`M${r2(50 - hw)},${r2(y + 1.5)} Q50,${r2(y - 2.5)} ${r2(50 + hw)},${r2(y + 1.5)}`, { ink: 'none', paint: { color: s.stripes, width: 5 } }));
    }
  }
  if (s.spots) {
    for (const [dx, dy, r] of [[-0.68, -2, 3], [0.62, 6, 2.5], [-0.5, 13, 2.1], [0.45, 15, 1.8]] as [number, number, number][]) {
      parts.push(circ(r2(50 + dx * halfW), cy + dy, r, { fill: s.spots, ink: 'none', detail: true }));
    }
  }

  // face
  const eyeY = r2(top + (cy - top) * (shape === 'drop' ? 0.82 : 0.72));
  const n = s.eyes ?? 2;
  const eyes: [number, number, number][] =
    n === 1 ? [[50, eyeY, 7]] : n === 3 ? [[39, eyeY + 2, 4.2], [61, eyeY + 2, 4.2], [50, eyeY - 7, 4.2]] : [[41, eyeY, 5], [59, eyeY, 5]];
  for (const [x, y, r] of eyes) parts.push(...eye(x, y, r));
  if (s.cheeks) parts.push(ell(38, eyeY + 8, 3.6, 2.2, { fill: s.cheeks, ink: 'none', mirror: true, detail: true }));
  const my = eyeY + (n === 1 ? 11 : 9);
  if (s.mouth === 'o') parts.push(ell(50, my + 1, 2, 2.6, { ink: 'solid' }));
  else if (s.mouth === 'fang') {
    parts.push(path(`M44,${my} Q50,${my + 5} 56,${my}`, { w: 0.9 }));
    parts.push(path(`M46.5,${my + 1.4} L47.6,${my + 4.6} L48.8,${my + 2.2} Z`, { fill: WHITE, w: 0.5, mirror: true }));
  } else if (s.mouth !== 'none') parts.push(path(`M46,${my} Q50,${my + 4} 54,${my}`, { w: 0.9 }));

  return {
    parts,
    glows: s.glow ? [{ x: 50, y: cy, r: 32 }] : undefined,
    anchors: { head: { x: 50, y: top + 1, s: 1 }, back: { x: 50, y: top + 2, s: 0.9 }, wings: { x: 50, y: cy - 10, s: 1.15 } },
  };
}

export function spider(s: SpiderArt): Drawing {
  const parts: Part[] = [];
  for (const l of ['43,33 28,22 22,8', '42,37 24,32 12,26', '42,41 24,47 12,55', '43,44 30,59 24,76']) {
    parts.push(poly(l, { mirror: true, w: 1.1 }));
  }
  parts.push(ell(50, 64, 17, 20, { fill: s.c1 }));
  const c3 = s.c3 ?? shade(s.c1, 0.55);
  if (s.pattern === 'cross') {
    parts.push(line(50, 51, 50, 77, { ink: 'none', paint: { color: c3, width: 2.6 } }));
    parts.push(line(42, 60, 58, 60, { ink: 'none', paint: { color: c3, width: 2.6 } }));
  } else if (s.pattern === 'chevrons') {
    for (const [y, w] of [[57, 7], [65, 6], [73, 4]]) {
      parts.push(path(`M${50 - w},${y} L50,${y + 5} L${50 + w},${y}`, { ink: 'none', paint: { color: c3, width: 2.2 } }));
    }
  } else if (s.pattern === 'spots') {
    for (const [x, y, r] of [[44, 57, 2.6], [56, 57, 2.6], [45.5, 67, 2.2], [54.5, 67, 2.2], [50, 76, 1.8]] as [number, number, number][]) {
      parts.push(circ(x, y, r, { fill: c3, ink: 'none' }));
    }
  }
  if (s.fuzzy) {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      parts.push(line(r2(50 + Math.cos(a) * 16.5), r2(64 + Math.sin(a) * 19.5), r2(50 + Math.cos(a) * 19.5), r2(64 + Math.sin(a) * 22.5), { w: 0.5, detail: true }));
    }
  }
  parts.push(ell(50, 38, 10, 9, { fill: s.c2 ?? shade(s.c1, 0.8) }));
  parts.push(path('M47.5,30.5 Q46,27.5 48,26', { w: 0.9, mirror: true }));
  if (s.bigEyes) {
    parts.push(...eye(45.5, 36, 3.6), ...eye(54.5, 36, 3.6));
  } else {
    parts.push(circ(46.5, 34.5, 1.5, { ink: 'solid', mirror: true }), circ(44, 32.8, 0.9, { ink: 'solid', mirror: true }));
  }
  return {
    parts,
    glows: s.glow ? [{ x: 50, y: 64, r: 26 }] : undefined,
    anchors: { head: { x: 50, y: 30, s: 0.9 }, back: { x: 50, y: 47, s: 0.9 }, wings: { x: 50, y: 52, s: 1 } },
  };
}

export function crab(s: CrabArt): Drawing {
  const parts: Part[] = [];
  const claw = s.c2 ?? shade(s.c1, 0.9);
  for (let i = 0; i < 3; i++) parts.push(poly(`30,${56 + i * 6} 17,${58 + i * 8} 11,${68 + i * 8}`, { mirror: true, w: 1.1 }));
  parts.push(poly('34,48 27,40 25,33', { mirror: true, w: 1.4 }));
  const clawPath = 'M17,34 C9,28 11,15 21,13 C23,19 21,23 25,25 C27,21 29,17 30,21 C31,29 26,36 17,34 Z';
  if (s.bigClaw) {
    // one oversized claw, fiddler-style
    parts.push(path(clawPath, { fill: claw }));
    parts.push(path(clawPath, { fill: s.c3 ?? claw, t: 'matrix(-1 0 0 1 100 0) translate(27 35) scale(1.55) translate(-27 -35)' }));
  } else parts.push(path(clawPath, { fill: claw, mirror: true }));
  parts.push(line(45, 44, 43, 35, { mirror: true, w: 0.9 }), circ(43, 34, 2.3, { ink: 'solid', mirror: true }));
  parts.push(path('M24,56 C24,42 36,38 50,38 C64,38 76,42 76,56 C76,68 64,74 50,74 C36,74 24,68 24,56 Z', { fill: s.c1 }));
  parts.push(path('M44.5,47 Q50,50.5 55.5,47', { w: 0.7, detail: true }));
  if (s.spots) {
    for (const [x, y, r] of [[37, 52, 2.6], [63, 52, 2.6], [43, 63, 2], [57, 63, 2], [50, 57, 2.2]] as [number, number, number][]) {
      parts.push(circ(x, y, r, { fill: s.c3 ?? shade(s.c1, 0.7), ink: 'none', detail: true }));
    }
  }
  parts.push(path('M30,60 Q33,58 36,60 M64,60 Q67,58 70,60', { w: 0.5, detail: true }));
  return {
    parts,
    glows: s.glow ? [{ x: 50, y: 56, r: 28 }] : undefined,
    anchors: { head: { x: 50, y: 37, s: 0.9 }, back: { x: 50, y: 47, s: 0.95 }, wings: { x: 50, y: 52, s: 1 } },
  };
}

export function fish(s: FishArt): Drawing {
  const flowing = s.fins === 'flowing';
  const fin = s.c2 ?? shade(s.c1, 0.85);
  const c3 = s.c3 ?? shade(s.c1, 0.6);
  const parts: Part[] = [
    path(flowing ? 'M27,55 C16,40 8,33 3,27 C9,44 8,63 3,84 C10,75 18,67 27,58 Z' : 'M24,55 L9,41 C13,50 13,60 9,69 Z', { fill: fin }),
    path(flowing ? 'M36,43 C40,22 58,17 70,39 Z' : 'M38,42 C44,29 58,29 66,40 Z', { fill: fin }),
    path('M22,55 C30,38 58,33 74,44 C84,50 85,58 76,64 C60,76 30,73 22,55 Z', { fill: s.c1 }),
  ];
  if (s.pattern === 'stripes') {
    for (const d of ['M40,42 Q38,55 40,68', 'M52,39 Q50,55 52,70', 'M63,42 Q61,55 63,67']) {
      parts.push(path(d, { ink: 'none', paint: { color: c3, width: 4 } }));
    }
  } else if (s.pattern === 'patches') {
    parts.push(ell(46, 47, 8, 5, { fill: c3, ink: 'none' }, -8), ell(60, 59, 6, 4, { fill: c3, ink: 'none' }), ell(33, 58, 5, 3.6, { fill: c3, ink: 'none' }));
  } else if (s.pattern === 'spots') {
    for (const [x, y] of [[36, 52], [44, 46], [48, 58], [56, 50], [60, 62], [30, 58]] as P[]) parts.push(circ(x, y, 1.6, { fill: c3, ink: 'none' }));
  }
  for (const x of [34, 42, 50, 58]) {
    for (const y of [50, 58]) parts.push(path(`M${x},${y} q3,-3 6,0`, { w: 0.4, detail: true }));
  }
  parts.push(path('M65,44 Q61,54 65,64', { w: 0.7 }));
  parts.push(path('M55,60 C60,63 63,68 59,71 C55,69 53,65 55,60 Z', { fill: fin, w: 0.8 }));
  parts.push(...eye(72, 50, 3.6));
  parts.push(path('M82.5,57 Q80.5,58.4 78.5,57.4', { w: 0.7 }));
  if (s.whiskers) parts.push(path('M80,58.5 C84,62 86,66 84,71 M78,59.5 C80,64 80,68 77,72', { w: 0.6 }));
  return {
    parts,
    glows: s.glow ? [{ x: 52, y: 55, r: 30 }] : undefined,
    anchors: { head: { x: 70, y: 41, s: 0.85 }, nose: { x: 82, y: 53, s: 0.9, rot: 72 }, back: { x: 50, y: 36, s: 0.9 }, wings: { x: 48, y: 50, s: 0.9 } },
  };
}

export function worm(s: WormArt): Drawing {
  const n = s.long ? 11 : 9;
  const step = s.long ? 6.9 : 8.6;
  const amp = s.long ? 9 : 6;
  const pts: P[] = [];
  const radii: number[] = [];
  for (let i = 0; i < n; i++) {
    pts.push([12 + i * step, 64 + amp * Math.sin(i * 0.95)]);
    radii.push(i === 0 ? 2.4 : Math.min(6.5, 3.8 + i * 0.8));
  }
  const parts: Part[] = [path(tube(pts, radii), { fill: s.c1 })];
  if (s.stripes && s.c3) {
    let d = `M${r2(pts[1][0])},${r2(pts[1][1] - 2)}`;
    for (let i = 2; i < n; i++) d += ` L${r2(pts[i][0])},${r2(pts[i][1] - 2)}`;
    parts.push(path(d, { ink: 'none', paint: { color: s.c3, width: 1.8 } }));
  }
  // a saddle band, as real earthworms have
  const b = Math.floor(n * 0.55);
  parts.push(path(tube([pts[b], pts[b + 1]], [radii[b] + 0.4, radii[b + 1] + 0.4]), { fill: s.c2 ?? shade(s.c1, 0.82) }));
  for (let i = 1; i < n - 1; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
    const [x, y] = pts[i];
    const r = radii[i] - 0.5;
    parts.push(line(r2(x - nx * r), r2(y - ny * r), r2(x + nx * r), r2(y + ny * r), { w: 0.45, detail: true }));
  }
  const [hx, hy] = pts[n - 1];
  parts.push(circ(r2(hx + 1), r2(hy), 7.2, { fill: s.c1 }));
  parts.push(circ(r2(hx + 3.2), r2(hy - 2), 1.5, { ink: 'solid' }));
  parts.push(path(`M${r2(hx + 2.5)},${r2(hy + 2.6)} Q${r2(hx + 4.8)},${r2(hy + 4.6)} ${r2(hx + 6.6)},${r2(hy + 2)}`, { w: 0.7, detail: true }));
  return {
    parts,
    glows: s.glow ? [{ x: pts[0][0] + 4, y: pts[0][1], r: 14 }] : undefined,
    anchors: { head: { x: r2(hx + 1), y: r2(hy - 7), s: 0.75 }, back: { x: r2(pts[4][0]), y: r2(pts[4][1] - 6), s: 0.8 }, wings: { x: r2(pts[4][0]), y: r2(pts[4][1]), s: 0.8 } },
  };
}

export function jelly(s: JellyArt): Drawing {
  const c2 = s.c2 ?? shade(s.c1, 0.8);
  const parts: Part[] = [];
  const n = s.tentacles ?? 5;
  for (let i = 0; i < n; i++) {
    const x = r2(30 + (40 * i) / Math.max(1, n - 1));
    const sway = i % 2 ? 4 : -4;
    parts.push(path(`M${x},47 C${x - sway},57 ${x + sway},66 ${x},75 S${x - sway},87 ${x + 1},95`, { w: 0.6, paint: { color: c2, width: 1.5, opacity: 0.75 } }));
  }
  parts.push(path('M46,48 C40,58 52,64 45,76 C42,82 47,86 44,90', { w: 0.7, paint: { color: c2, width: 3.4, opacity: 0.8 } }));
  parts.push(path('M54,48 C60,58 48,64 55,76 C58,82 53,86 56,90', { w: 0.7, paint: { color: c2, width: 3.4, opacity: 0.8 } }));
  parts.push(
    path('M22,46 C22,24 36,15 50,15 C64,15 78,24 78,46 Q74,51 70,47 Q66,52 62,47 Q58,52 54,47 Q50,52 46,47 Q42,52 38,47 Q34,52 30,47 Q26,51 22,46 Z', { fill: s.c1, fillOpacity: 0.75 }),
  );
  parts.push(ell(42, 33, 5, 3.4, { fill: c2, fillOpacity: 0.55, ink: 'none', detail: true }, -30), ell(58, 33, 5, 3.4, { fill: c2, fillOpacity: 0.55, ink: 'none', detail: true }, 30));
  parts.push(ell(37, 25, 6, 2.4, { fill: '#ffffff', fillOpacity: 0.55, ink: 'none', detail: true }, -32));
  if (s.face) {
    parts.push(circ(44, 37, 1.8, { ink: 'solid' }), circ(56, 37, 1.8, { ink: 'solid' }));
    parts.push(path('M46.5,41.5 Q50,44.5 53.5,41.5', { w: 0.8 }));
    if (s.c3) parts.push(ell(40.5, 41, 2.6, 1.6, { fill: s.c3, ink: 'none', mirror: true, detail: true }));
  }
  return {
    parts,
    glows: s.glow ? [{ x: 50, y: 36, r: 32 }] : undefined,
    anchors: { head: { x: 50, y: 15, s: 0.9 }, back: { x: 50, y: 16, s: 0.9 }, wings: { x: 50, y: 34, s: 1 } },
  };
}

export function flower(s: FlowerArt): Drawing {
  const leaf = s.c2 ?? LEAF;
  const center = s.c3 ?? GOLD;
  const legs = !!s.legs;
  const bell = s.petal === 'bell';
  const sb = legs ? 70 : 92; // stem bottom
  const parts: Part[] = [];

  if (legs) {
    parts.push(poly('45,82 41,92 36,93', { mirror: true, w: 1.2 }));
    parts.push(path('M40,68 C37,77 44,85 50,85 C56,85 63,77 60,68 C56,64 44,64 40,68 Z', { fill: '#d9b98a' }));
    parts.push(path('M42,76 L37,78 M58,76 L63,78', { w: 0.5, detail: true }));
  } else {
    parts.push(path('M28,92 C42,94 58,94 72,92', { w: 0.8 }));
    parts.push(path('M34,92 L36,86 M38,92 L41,87 M62,92 L64,87 M66,92 L69,86', { w: 0.55, detail: true }));
  }

  const stem = bell ? `M50,${sb} C48,${sb - 14} 50,40 51,32 C53,22 61,21 62,28` : `M50,${sb} C48,${sb - 14} 52,52 50,40`;
  parts.push(path(stem, { w: 0.9, paint: { color: leaf, width: 2.6 } }));
  parts.push(path(`M50,${sb - 12} C42,${sb - 20} 34,${sb - 20} 28,${sb - 14} C34,${sb - 10} 42,${sb - 8} 50,${sb - 12} Z`, { fill: leaf }));
  parts.push(path(`M50,${sb - 22} C58,${sb - 30} 66,${sb - 30} 72,${sb - 24} C66,${sb - 20} 58,${sb - 18} 50,${sb - 22} Z`, { fill: leaf }));
  parts.push(path(`M48,${sb - 12} L31,${sb - 14} M52,${sb - 22} L69,${sb - 24}`, { w: 0.4, detail: true }));

  let head = { x: 50, y: 21, s: 0.9 };
  if (bell) {
    parts.push(
      path('M56.5,32 C56.5,27.5 67.5,27.5 67.5,32 C68.5,38 70,42 74.5,46.5 C71.5,47.5 69.5,46.5 68.5,45 Q65.5,48 62,47 Q58.5,48 55.5,45 C54.5,46.5 52.5,47.5 49.5,46.5 C54,42 55.5,38 56.5,32 Z', { fill: s.c1 }),
    );
    parts.push(path('M59,33 C58.5,38 58,41 57,44 M65,33 C65.5,38 66,41 67,44', { w: 0.4, detail: true }));
    if (s.face) {
      parts.push(path('M58.2,38.6 Q59.6,40 61,38.6 M63,38.6 Q64.4,40 65.8,38.6', { w: 0.7 }));
      parts.push(ell(58, 41.6, 1.7, 1, { fill: '#e8a7a0', ink: 'none', detail: true }), ell(66, 41.6, 1.7, 1, { fill: '#e8a7a0', ink: 'none', detail: true }));
      parts.push(path('M61,42.6 Q62,43.4 63,42.6', { w: 0.5 }));
    }
    head = { x: 62, y: 27, s: 0.8 };
  } else {
    const n = s.petals ?? 6;
    const pointed = s.petal === 'pointed';
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2;
      const r = pointed ? 10.5 : 9.5;
      parts.push(ell(r2(50 + Math.cos(a) * r), r2(34 + Math.sin(a) * r), pointed ? 9 : 6.8, pointed ? 3.2 : 4.8, { fill: s.c1, w: 0.8 }, r2((a * 180) / Math.PI)));
    }
    const face = !!s.face;
    parts.push(circ(50, 34, face ? 7.5 : 4.6, { fill: center }));
    if (face) {
      parts.push(circ(47.3, 33, 1.3, { ink: 'solid' }), circ(52.7, 33, 1.3, { ink: 'solid' }));
      parts.push(path('M47.4,36.4 Q50,38.8 52.6,36.4', { w: 0.7 }));
    } else if (!legs) {
      parts.push(circ(48.5, 33, 0.8, { ink: 'solid', detail: true }), circ(51.5, 35, 0.8, { ink: 'solid', detail: true }));
    }
  }
  if (legs && !s.face) {
    parts.push(circ(46, 74, 1.4, { ink: 'solid' }), circ(54, 74, 1.4, { ink: 'solid' }));
    parts.push(path('M46.5,78.5 Q50,81 53.5,78.5', { w: 0.7 }));
  }
  return {
    parts,
    glows: s.glow ? [{ x: bell ? 62 : 50, y: bell ? 40 : 34, r: 22 }] : undefined,
    anchors: { head, back: head, wings: { x: 50, y: legs ? 74 : 60, s: 0.85 } },
  };
}
