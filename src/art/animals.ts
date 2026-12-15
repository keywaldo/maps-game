/** Body plans for birds, owls, mice (and hedgehogs), slugs and wisps. */
import { circ, ell, line, path, poly, r2, scaleDrawing, shade, tube, type Drawing, type P, type Part } from './shapes';
import type { BirdArt, MouseArt, SlugArt, WispArt } from './specs';

const WHITE = '#fffdf5';
const BARK = '#8a6a48';

/** A twig for perching birds. */
const perch = (y: number): Part[] => [
  path(`M12,${y} C34,${y - 3} 58,${y + 1} 88,${y - 2}`, { w: 1, paint: { color: BARK, width: 2.8 } }),
  path(`M70,${y - 1} C73,${y - 5} 76,${y - 7} 80,${y - 8}`, { w: 0.7, detail: true }),
];

function owl(s: BirdArt): Drawing {
  const c2 = s.c2 ?? shade(s.c1, 0.78);
  const disc = s.breast ?? '#efe2c8';
  const parts: Part[] = [
    ...perch(89),
    path('M34,35 L29,19 L42,29 Z', { fill: c2, mirror: true }),
    path('M28,60 C28,40 36,26 50,26 C64,26 72,40 72,60 C72,76 62,86 50,86 C38,86 28,76 28,60 Z', { fill: s.c1 }),
    path('M44,66 l2,2 l2,-2 M52,66 l2,2 l2,-2 M48,73 l2,2 l2,-2 M40,74 l2,2 l2,-2 M56,74 l2,2 l2,-2', { w: 0.5, detail: true }),
    path('M30,54 C24,62 26,76 35,83 C37,72 37,62 33,53 Z', { fill: c2, mirror: true }),
    path('M50,37 C44,33 33,34 32,44 C31,54 42,57 50,51 C58,57 69,54 68,44 C67,34 56,33 50,37 Z', { fill: disc }),
    circ(41, 45, 5.6, { fill: s.c3 ?? '#f0c24a', w: 0.9 }),
    circ(59, 45, 5.6, { fill: s.c3 ?? '#f0c24a', w: 0.9 }),
    circ(41, 45.3, 3, { ink: 'solid' }),
    circ(59, 45.3, 3, { ink: 'solid' }),
    circ(40, 43.8, 0.9, { fill: '#ffffff', ink: 'none', detail: true }),
    circ(58, 43.8, 0.9, { fill: '#ffffff', ink: 'none', detail: true }),
    path('M48,50 L50,56 L52,50 Z', { fill: '#d6a24a', w: 0.8 }),
    path('M42,86 l-2,3.5 M44.5,86 l0,4 M47,86 l2,3.5', { w: 0.8, mirror: true }),
  ];
  return {
    parts,
    glows: s.glow ? [{ x: 50, y: 56, r: 32 }] : undefined,
    anchors: { head: { x: 50, y: 27, s: 1 }, back: { x: 50, y: 28, s: 0.95 }, wings: { x: 50, y: 54, s: 1.1 } },
  };
}

export function bird(s: BirdArt): Drawing {
  if (s.owl) return owl(s);
  const c2 = s.c2 ?? shade(s.c1, 0.75);
  const parts: Part[] = [...perch(88)];
  parts.push(poly('48,74 47,83 43,87.5', { w: 0.9 }), poly('47,83 50,87.5', { w: 0.8 }));
  parts.push(poly('57,73 57,83 53,87', { w: 0.9 }), poly('57,83 60,87', { w: 0.8 }));
  const tail = s.tail ?? 'cocked';
  if (tail === 'cocked') parts.push(path('M38,58 L18,33 C16,30 12,32 13,35 L32,66 Z', { fill: c2 }));
  else if (tail === 'long') parts.push(path('M36,63 L6,76 C3,78 5,82 9,81 L38,70 Z', { fill: c2 }), path('M34,66 L8,78', { w: 0.4, detail: true }));
  else parts.push(path('M37,60 C26,49 11,47 8,57 C6,67 20,73 37,68 Z', { fill: c2 }), path('M34,62 L12,54 M34,64 L10,61 M34,66 L13,68', { w: 0.4, detail: true }));
  if (s.crest) parts.push(path('M60,33 L55,20 L63,27 L64,17 L70,30 Z', { fill: c2 }));
  parts.push(
    path('M30,63 C29,50 42,44 54,45 C56,36 61,29 69,29 C77,29 81,35 81,41 C81,46 79,49 77,52 C79,58 78,66 74,71 C68,77 58,78 48,77 C37,76 30,72 30,63 Z', { fill: s.c1 }),
  );
  if (s.breast) parts.push(path('M77,51 C80,58 78,66 73,71 C68,74 63,73 62,70 C67,64 70,57 77,51 Z', { fill: s.breast, ink: 'none' }));
  parts.push(path('M40,55 C48,50 60,52 64,58 C62,66 52,72 36,70 C30,68 34,60 40,55 Z', { fill: c2 }));
  parts.push(path('M44,64 L58,60 M41,67.5 L56,65', { w: 0.4, detail: true }));
  parts.push(path('M80,37.5 L89.5,41.5 L80,45 Z', { fill: s.c3 ?? '#e0a43a', w: 0.8 }));
  parts.push(circ(72.5, 37.5, 2, { ink: 'solid' }), circ(71.9, 36.8, 0.6, { fill: '#ffffff', ink: 'none', detail: true }));
  return {
    parts,
    glows: s.glow ? [{ x: 55, y: 55, r: 30 }] : undefined,
    anchors: { head: { x: 69, y: 30, s: 0.8 }, back: { x: 48, y: 46, s: 0.85 }, wings: { x: 48, y: 54, s: 0.95 } },
  };
}

export function mouse(s: MouseArt): Drawing {
  const c2 = s.c2 ?? shade(s.c1, 0.8);
  const pink = s.c3 ?? '#e3a7a2';
  const parts: Part[] = [];
  const tail = s.tail ?? (s.spiky ? 'none' : 'long');
  if (tail === 'long') parts.push(path('M28,70 C14,74 6,66 8,56 C9,50 15,48 17,52', { w: 0.9, paint: { color: pink, width: 2.2 } }));
  else if (tail === 'fluffy') parts.push(path('M30,68 C14,68 8,52 14,40 C19,31 31,29 33,38 C27,42 27,52 35,60 Z', { fill: c2 }));
  else if (tail === 'many') {
    // a fan of fox-like tails, each with a white tip
    for (const rot of [-10, 22, 54]) {
      const t = `rotate(${rot} 32 66)`;
      parts.push({ ...path('M32,68 C18,70 9,56 13,42 C16,32 26,28 31,34 C25,40 26,52 36,60 Z', { fill: c2 }), t });
      parts.push({ ...path('M13,42 C16,32 26,28 31,34 C26,36 22,38 20.5,42 C18,41 15,41 13,42 Z', { fill: WHITE, w: 0.7 }), t });
    }
  }
  parts.push(ell(44, 78.5, 5, 2.6, { fill: c2 }), ell(65, 76.5, 4.5, 2.4, { fill: c2 }));
  parts.push(path('M24,74 C20,60 32,48 48,48 C60,48 68,52 74,56 L81,60 C85,62 87,64 85,66.5 C81,70 72,72 66,74 C56,78 34,80 24,74 Z', { fill: s.c1 }));
  if (s.belly) parts.push(path('M30,74 C42,78 58,77 70,72 C62,70 46,70 30,74 Z', { fill: s.belly, ink: 'none' }));
  if (s.stripes) {
    parts.push(path('M32,58 C42,52 56,51 66,55', { ink: 'none', paint: { color: c2, width: 2.6 } }));
    parts.push(path('M30,64 C40,58 56,57 66,61', { ink: 'none', paint: { color: shade(s.c1, 1.15), width: 2.2 } }));
  }
  if (s.spiky) {
    const pts: P[] = [];
    for (let i = 0; i <= 26; i++) {
      const a = ((175 - (135 * i) / 26) * Math.PI) / 180;
      const [rx, ry] = i % 2 ? [21, 16] : [28, 23];
      pts.push([46 + rx * Math.cos(a), 69 - ry * Math.sin(a)]);
    }
    pts.push([62, 64], [46, 69], [24, 72]);
    parts.push(path('M' + pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(' L') + ' Z', { fill: c2 }));
  }
  const ears = s.ears ?? 'round';
  if (ears === 'long') {
    parts.push(ell(59, 38, 4.6, 14, { fill: shade(s.c1, 0.9) }, -28));
    parts.push(ell(66, 37, 5, 15, { fill: s.c1 }, -12), ell(66, 38, 2.4, 10.5, { fill: pink, ink: 'none', detail: true }, -12));
  }
  else {
    const r = ears === 'big' ? 9 : s.spiky ? 4 : 6.5;
    parts.push(circ(66, 51 - r * 0.5, r, { fill: s.c1 }), circ(66, 51 - r * 0.5, r * 0.6, { fill: pink, ink: 'none', detail: true }));
  }
  parts.push(path('M65,54 C63,60 64,66 67,71', { w: 0.4, detail: true }));
  parts.push(circ(85.5, 64.5, 1.7, { ink: 'solid' }));
  parts.push(circ(74.5, 58, 1.9, { ink: 'solid' }), circ(73.9, 57.3, 0.6, { fill: '#ffffff', ink: 'none', detail: true }));
  parts.push(path('M82,64.5 L91,62 M82,65.5 L92,66.5 M81,66.5 L89,70', { w: 0.35, detail: true }));
  // drawn small, then enlarged a little to fill the frame
  return scaleDrawing(
    {
      parts,
      glows: s.glow ? [{ x: 50, y: 64, r: 30 }] : undefined,
      anchors: { head: { x: 68, y: 47, s: 0.8, rot: 10 }, back: { x: 46, y: s.spiky ? 46 : 49, s: 0.9 }, wings: { x: 46, y: 58, s: 1 } },
    },
    1.12,
    50,
    62,
  );
}

export function slug(s: SlugArt): Drawing {
  const c2 = s.c2 ?? shade(s.c1, 0.85);
  const spine: P[] = [[13, 78], [28, 75], [44, 72], [60, 68], [73, 63], [83, 58]];
  const radii = [2.5, 5.5, 7.5, 8.5, 8.5, 8];
  const parts: Part[] = [];
  if (s.frills) {
    spine.slice(1, 5).forEach(([x, y], i) => {
      for (const dx of [-5, 0, 5]) parts.push(ell(r2(x + dx), r2(y - radii[i + 1] - 2), 2.4, 4.6, { fill: s.c3 ?? shade(s.c1, 1.2), w: 0.7 }, dx * 2));
    });
  }
  parts.push(line(85, 52, 90, 38, { w: 1 }), line(80, 52, 79, 39, { w: 1 }));
  parts.push(path(tube(spine, radii), { fill: s.c1 }));
  if (s.spots) {
    for (const [x, y, r] of [[24, 75, 1.6], [33, 72, 2.2], [41, 75, 1.5], [48, 69, 1.9], [55, 73, 1.4], [77, 63, 1.6], [86, 61, 1.3]] as [number, number, number][]) {
      parts.push(circ(x, y, r, { fill: s.c3 ?? shade(s.c1, 0.6), ink: 'none' }));
    }
  }
  parts.push(ell(64, 64, 11, 6.6, { fill: c2, w: 0.8 }, -20));
  parts.push(path('M56,65 C60,61 66,59 71,59 M57,68 C62,65 68,63 73,63', { w: 0.35, detail: true }));
  parts.push(circ(57.5, 67.5, 1, { ink: 'solid', detail: true }));
  parts.push(path('M16,81 C32,80 50,78 66,74 C74,71 82,67 88,63', { w: 0.4, detail: true }));
  parts.push(circ(90.2, 37.5, 1.9, { ink: 'solid' }), circ(79, 38.5, 1.7, { ink: 'solid' }));
  parts.push(path('M86.5,62 Q89,64.2 91.2,61.6', { w: 0.6 }));
  return {
    parts,
    glows: s.glow ? [{ x: 55, y: 68, r: 28 }] : undefined,
    anchors: { head: { x: 83, y: 49, s: 0.75, rot: 15 }, back: { x: 60, y: 59, s: 0.9 }, wings: { x: 56, y: 66, s: 0.95 } },
  };
}

export function wisp(s: WispArt): Drawing {
  const flame = s.shape === 'flame';
  const parts: Part[] = [];
  if (flame) {
    parts.push(
      path('M50,10 C53,20 60,22 64,30 C70,40 72,52 68,62 C64,72 57,78 50,78 C43,78 36,73 32,64 C28,54 30,44 35,36 C37,42 40,44 43,44 C40,34 44,22 50,10 Z', { fill: s.c1, fillOpacity: 0.8 }),
      path('M50,38 C54,46 61,52 60,61 C59,68 55,72 50,72 C45,72 41,68 41,62 C41,54 47,48 50,38 Z', { fill: s.c2 ?? shade(s.c1, 1.25), fillOpacity: 0.9, w: 0.6 }),
      circ(40, 86, 1.6, { fill: s.c1, w: 0.5, detail: true }),
      circ(58, 89, 1.2, { fill: s.c1, w: 0.5, detail: true }),
    );
  } else {
    parts.push(ell(26, 52, 4, 8, { fill: s.c1, fillOpacity: 0.8, mirror: true }, 30));
    parts.push(
      path('M50,16 C66,16 74,30 74,46 C74,58 72,66 68,72 C64,78 66,86 58,90 C60,84 56,80 52,82 C46,85 40,82 36,76 C30,70 26,58 26,46 C26,30 34,16 50,16 Z', { fill: s.c1, fillOpacity: 0.8 }),
    );
    if (s.c3) parts.push(ell(39, 52, 3, 1.8, { fill: s.c3, ink: 'none', mirror: true, detail: true }));
  }
  const ey = flame ? 56 : 44;
  parts.push(ell(44, ey, 2.2, 3.2, { ink: 'solid' }), ell(56, ey, 2.2, 3.2, { ink: 'solid' }));
  const my = ey + 8;
  if (s.mouth === 'o') parts.push(ell(50, my, 2.2, 3, { ink: 'solid' }));
  else if (s.mouth !== 'none') parts.push(path(`M46.5,${my - 1} Q50,${my + 2.5} 53.5,${my - 1}`, { w: 0.8 }));
  return {
    parts,
    glows: s.glow ? [{ x: 50, y: flame ? 52 : 48, r: 34 }] : undefined,
    anchors: { head: { x: 50, y: flame ? 30 : 17, s: 0.9 }, back: { x: 50, y: flame ? 30 : 18, s: 0.9 }, wings: { x: 50, y: 48, s: 1 } },
  };
}
