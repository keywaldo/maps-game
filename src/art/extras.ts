/**
 * Mythical extras (horns, crowns, halos, sprouts, crystals, wings, sparkles)
 * that can be added to any body plan. Each is drawn once in local
 * coordinates around (0, 0) and placed on the creature's anchor points,
 * flipped for the second side, so they fit creatures facing any way.
 */
import { circ, ell, path, r2, shade, type Anchor, type Anchors, type Glow, type Part } from './shapes';
import type { Extras } from './specs';

const GOLD = '#e2b84f';
const IVORY = '#efe2c0';
const LEAF = '#6f9c4e';

/** Put local-coordinate parts at an anchor; `both` adds a flipped copy. */
function place(parts: Part[], a: Anchor, both = false): Part[] {
  const s = r2(a.s);
  const put = (p: Part, flip: boolean): Part => ({
    ...p,
    t: `translate(${r2(a.x)} ${r2(a.y)})${a.rot ? ` rotate(${a.rot})` : ''} scale(${flip ? -s : s} ${s})`,
    w: r2((p.w ?? 1) / Math.max(0.6, s)),
  });
  const out = parts.map((p) => put(p, false));
  if (both) out.push(...parts.map((p) => put(p, true)));
  return out;
}

function horns(kind: NonNullable<Extras['horns']>, color: string | undefined, head: Anchor): Part[] {
  switch (kind) {
    case 'small': {
      const c = color ?? IVORY;
      return place([path('M-9,3 C-12,-3 -14,-8 -12,-13 C-9,-9 -6,-5 -4,2 Z', { fill: c, w: 0.9 })], head, true);
    }
    case 'curly': {
      const c = color ?? IVORY;
      return place(
        [
          path('M-3,-2 C-8,-10 -17,-9.5 -18.5,-2 C-19.5,4 -13.5,7 -10.5,3 C-8.5,0 -11,-3.5 -13,-1.5', { paint: { color: c, width: 3.8 }, w: 0.9 }),
          path('M-6.5,-6.5 L-7.5,-4.2 M-11,-7.8 L-11,-5.4 M-15.6,-5.6 L-13.6,-4.2', { w: 0.4, detail: true }),
        ],
        head,
        true,
      );
    }
    case 'antlers': {
      const c = color ?? '#b08a5a';
      const brush = { paint: { color: c, width: 3 }, w: 0.9 };
      return place(
        [
          path('M-4,1 C-7,-6 -12,-12 -15,-23', brush),
          path('M-8.5,-8 C-6,-12 -4,-15 -3,-19', brush),
          path('M-12.5,-15 C-16,-16 -19,-18 -21,-21', brush),
        ],
        head,
        true,
      );
    }
    case 'unicorn': {
      const c = color ?? IVORY;
      return place(
        [
          path('M-3.6,2 L0,-21 L3.6,2 Z', { fill: c, w: 0.9 }),
          path('M-2.9,-2.5 L2.7,-5 M-2.1,-8.5 L2,-10.8 M-1.3,-14 L1.2,-15.6', { w: 0.45, detail: true }),
        ],
        head,
      );
    }
  }
}

function crown(head: Anchor): Part[] {
  return place(
    [
      path('M-9,3 L-10.5,-9 L-5,-3.5 L0,-12 L5,-3.5 L10.5,-9 L9,3 Z', { fill: GOLD, w: 0.9 }),
      circ(0, -1, 1.8, { fill: '#c4493a', w: 0.5 }),
      circ(-5.5, 0, 1.2, { fill: '#5b8fbf', w: 0.5, detail: true }),
      circ(5.5, 0, 1.2, { fill: '#5b8fbf', w: 0.5, detail: true }),
      circ(0, -12.5, 1, { fill: GOLD, w: 0.5, detail: true }),
    ],
    { ...head, y: head.y - 1 },
  );
}

function halo(head: Anchor): { parts: Part[]; glow: Glow } {
  const y = head.y - 9 * head.s;
  return {
    parts: place([ell(0, 0, 11, 3.3, { paint: { color: GOLD, width: 2.2 }, w: 0.7 })], { ...head, y }),
    glow: { x: head.x, y, r: 14 * head.s, color: '#f3d77a' },
  };
}

function sprout(kind: NonNullable<Extras['sprout']>, color: string | undefined, at: Anchor): Part[] {
  const stem = path('M0,1 C-1,-5 1,-9 0,-14', { paint: { color: LEAF, width: 1.8 }, w: 0.8 });
  switch (kind) {
    case 'leaf': {
      const c = color ?? LEAF;
      return place(
        [
          stem,
          path('M0,-8 C-4,-12.5 -10,-13 -12.5,-9.5 C-8.5,-6 -4,-6 0,-8 Z', { fill: c, w: 0.8 }),
          path('M0,-12 C4,-17 10,-17.5 12.5,-14 C8.5,-10.5 4,-10.5 0,-12 Z', { fill: shade(c, 1.08), w: 0.8 }),
          path('M-1,-8.4 L-10,-9.6 M1,-12.4 L10,-14', { w: 0.4, detail: true }),
        ],
        at,
      );
    }
    case 'flower': {
      const c = color ?? '#e9a6c0';
      const petals: Part[] = [];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        petals.push(circ(r2(Math.cos(a) * 3.8), r2(-17 + Math.sin(a) * 3.8), 3.2, { fill: c, w: 0.7 }));
      }
      return place(
        [stem, path('M0,-6 C-4,-9 -8,-8 -9,-5 C-6,-3 -3,-4 0,-6 Z', { fill: LEAF, w: 0.7 }), ...petals, circ(0, -17, 2.2, { fill: GOLD, w: 0.6 })],
        at,
      );
    }
    case 'mushroom': {
      const c = color ?? '#c4493a';
      return place(
        [
          path('M-3,1 C-3.2,-2 -2.8,-4.5 -2.5,-6.5 L2.5,-6.5 C2.8,-4.5 3.2,-2 3,1 Z', { fill: '#f1e6cf', w: 0.8 }),
          path('M-12,-5.5 C-12,-17 12,-17 12,-5.5 Q0,-3.5 -12,-5.5 Z', { fill: c, w: 0.9 }),
          circ(-5, -10, 1.6, { fill: '#fff8ea', ink: 'none', detail: true }),
          circ(3, -12.5, 1.8, { fill: '#fff8ea', ink: 'none', detail: true }),
          circ(7, -8, 1.2, { fill: '#fff8ea', ink: 'none', detail: true }),
          circ(-1, -7.5, 0.9, { fill: '#fff8ea', ink: 'none', detail: true }),
        ],
        at,
      );
    }
  }
}

function crystals(color: string, at: Anchor): { parts: Part[]; glow: Glow } {
  const c2 = shade(color, 1.15);
  return {
    parts: place(
      [
        path('M-8,2 L-12.5,-7 L-11,-10.5 L-7.5,-8 L-4.5,1 Z', { fill: c2, fillOpacity: 0.88, w: 0.8 }),
        path('M8,2 L12,-5 L10.5,-8.5 L7.2,-6.4 L4.5,1 Z', { fill: c2, fillOpacity: 0.88, w: 0.8 }),
        path('M-3.6,2 L-2.6,-13 L0,-18.5 L2.6,-13 L3.6,2 Z', { fill: color, fillOpacity: 0.9, w: 0.9 }),
        path('M0,-18.5 L0,1 M-2.6,-13 L0,-10 L2.6,-13 M-11,-10.5 L-8.6,-3 M10.5,-8.5 L8.4,-2', { w: 0.4, detail: true }),
      ],
      at,
    ),
    glow: { x: at.x, y: at.y - 8 * at.s, r: 16 * at.s, color },
  };
}

function wings(kind: NonNullable<Extras['wings']>, color: string | undefined, at: Anchor): Part[] {
  switch (kind) {
    case 'fairy': {
      const c = color ?? '#cfe6ee';
      return place(
        [
          ell(-20, -13, 18, 9, { fill: c, fillOpacity: 0.5, w: 0.8 }, -32),
          ell(-16, 5, 12, 7, { fill: c, fillOpacity: 0.5, w: 0.8 }, 26),
          path('M-2,-2 C-12,-9 -24,-15 -34,-22 M-14,-9 L-21,-5 M-2,1 C-9,3 -17,7 -24,10', { w: 0.4, detail: true }),
        ],
        at,
        true,
      );
    }
    case 'feather': {
      const c = color ?? '#f2ead6';
      return place(
        [
          path(
            'M-2,-2 C-6,-17 -19,-30 -35,-31 Q-40,-25 -34.5,-21.5 Q-38,-15.5 -31.5,-13.5 Q-33,-7.5 -26.5,-6.5 Q-26,-1 -19,-0.5 Q-13,3.5 -2,4 Z',
            { fill: c, w: 0.9 },
          ),
          path('M-6,-4 C-12,-16 -21,-25 -32,-28 M-9,-2 C-16,-10 -24,-16 -31,-18 M-9,1 C-15,-4 -21,-8 -27,-9', { w: 0.4, detail: true }),
        ],
        at,
        true,
      );
    }
    case 'bat': {
      const c = color ?? '#6b5a6e';
      return place(
        [
          path(
            'M-2,-4 L-15,-17 L-37,-12 C-32.5,-7 -32.5,-2 -34,4 C-29.5,1 -26.5,2 -25,7 C-22,3 -18.5,3 -16,7.5 C-13,2 -7,0 -2,2 Z',
            { fill: c, w: 0.9 },
          ),
          path('M-15,-17 L-33.5,3.6 M-15,-17 L-25,6.6 M-15,-17 L-16,7', { w: 0.45, detail: true }),
        ],
        at,
        true,
      );
    }
  }
}

function hat(kind: NonNullable<Extras['hat']>, color: string | undefined, head: Anchor): Part[] {
  if (kind === 'top') {
    const c = color ?? '#3b3440';
    return place(
      [
        path('M-6.5,0 L-6,-14 C-6,-15.6 6,-15.6 6,-14 L6.5,0 Z', { fill: c, w: 0.9 }),
        path('M-6.3,-3.5 L6.3,-3.5', { ink: 'none', paint: { color: '#b0463a', width: 2.2 } }),
        ell(0, 0, 10.5, 2.6, { fill: shade(c, 0.9), w: 0.9 }),
      ],
      { ...head, y: head.y + 1 },
    );
  }
  const c = color ?? '#4a3d66';
  return place(
    [
      path('M-8,-1 C-6,-8 -2,-16 2,-24 C3,-26.5 6.5,-27 8.5,-24.5 C5.5,-24 4.5,-20 5,-16 C6,-10 7,-5 8,-1 Z', { fill: c, w: 0.9 }),
      path('M-7.4,-3.6 C-2,-5 3,-5 7.6,-3.6', { ink: 'none', paint: { color: '#c9a24a', width: 1.8 } }),
      ell(0, 0, 13, 3, { fill: shade(c, 0.9), w: 0.9 }),
    ],
    { ...head, y: head.y + 1 },
  );
}

const SPARKLE = 'M0,-4.5 Q0.7,-0.7 4.5,0 Q0.7,0.7 0,4.5 Q-0.7,0.7 -4.5,0 Q-0.7,-0.7 0,-4.5 Z';

function sparkles(color: string): Part[] {
  const spots: [number, number, number][] = [[15, 17, 1], [85, 22, 0.75], [11, 70, 0.7], [89, 76, 0.95]];
  return spots.map(([x, y, s]) => ({ ...path(SPARKLE, { fill: color, w: 0.6 / s }), t: `translate(${x} ${y}) scale(${s})` }));
}

/** Everything a spec's extras add: wings go behind the body, the rest in front. */
export function accessories(spec: Extras, anchors: Anchors | undefined): { behind: Part[]; front: Part[]; glows: Glow[] } {
  const behind: Part[] = [];
  const front: Part[] = [];
  const glows: Glow[] = [];
  const head = anchors?.head ?? { x: 50, y: 25, s: 1 };
  const back = anchors?.back ?? head;
  const wingAt = anchors?.wings ?? { x: 50, y: 50, s: 1 };

  if (spec.wings) behind.push(...wings(spec.wings, spec.wingColor, wingAt));
  if (spec.crystals) {
    const c = crystals(spec.crystals, back);
    front.push(...c.parts);
    glows.push(c.glow);
  }
  if (spec.sprout) front.push(...sprout(spec.sprout, spec.sproutColor, spec.crystals ? head : back));
  if (spec.horns) front.push(...horns(spec.horns, spec.hornColor, spec.horns === 'unicorn' ? (anchors?.nose ?? head) : head));
  if (spec.crown) front.push(...crown(head));
  if (spec.hat) front.push(...hat(spec.hat, spec.hatColor, head));
  if (spec.halo) {
    const h = halo(head);
    front.push(...h.parts);
    glows.push(h.glow);
  }
  if (spec.sparkles) front.push(...sparkles(spec.sparkles));
  return { behind, front, glows };
}

