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

import { INK, PAPER, r2, shade, type Attrs, type Drawing, type Part } from './shapes';
import type { ArtSpec } from './specs';
import { bee, beetle, caterpillar, dragonfly, frog, mushroom, moth, newt, snail } from './insects';
import { blob, crab, fish, flower, jelly, spider, worm } from './creatures';
import { accessories } from './extras';
import { bird, mouse, slug, wisp } from './animals';

export { INK, PAPER } from './shapes';
export type * from './specs';

export type RenderMode = 'sketch' | 'painted' | 'silhouette';

function body(spec: ArtSpec): Drawing {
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
    case 'blob': return blob(spec);
    case 'spider': return spider(spec);
    case 'crab': return crab(spec);
    case 'fish': return fish(spec);
    case 'worm': return worm(spec);
    case 'jelly': return jelly(spec);
    case 'flower': return flower(spec);
    case 'bird': return bird(spec);
    case 'mouse': return mouse(spec);
    case 'slug': return slug(spec);
    case 'wisp': return wisp(spec);
  }
}

/** The body plus any mythical extras, with every glow given its colour. */
function draw(spec: ArtSpec): Drawing {
  const d = body(spec);
  const extra = accessories(spec, d.anchors);
  const glows = [...(d.glows ?? []).map((g) => ({ ...g, color: g.color ?? spec.glow })), ...extra.glows].filter((g) => g.color);
  return { parts: [...extra.behind, ...d.parts, ...extra.front], glows, anchors: d.anchors };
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
      } else if (p.paint && inkMode === 'line') {
        // inked brush strokes (stems, horns, tentacles) keep their weight
        out.push(wrap(`<${p.tag} ${base} fill="none" stroke="${INK}" stroke-width="${r2(Math.max(sw * 1.4, p.paint.width * 0.8))}" stroke-linecap="round" stroke-linejoin="round"/>`));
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
    drawing.glows?.length && mode !== 'silhouette'
      ? `<g filter="url(#${uid}-blur)"${opts.animate ? ' class="wash"' : ''}>${drawing.glows
          .map((g) => `<circle cx="${r2(g.x)}" cy="${r2(g.y)}" r="${r2(g.r)}" fill="${g.color}" opacity="${mode === 'painted' ? 0.75 : 0.35}"/>`)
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

// ---------------------------------------------------------------------------
// Colouring in

/**
 * The drawing as a colouring page: ink lines over white shapes, each shape
 * filled with the colour chosen for its part number (mirrored halves share
 * one number, so both wings colour together). With `interactive`, shapes
 * carry data-i so taps can find them, and stripes you haven't coloured yet
 * are invisible but still tappable.
 */
export function renderColouring(
  spec: ArtSpec,
  colours: Record<string, string>,
  opts: { uid?: string; seed?: number; ink?: number; interactive?: boolean } = {},
): string {
  const uid = opts.uid ?? 'c';
  const ink = opts.ink ?? 1.3;
  const drawing = draw(spec);
  const out: string[] = [];
  drawing.parts.forEach((p, i) => {
    const base = attrs(p.a);
    const tag = (extra: string) => `<${p.tag} ${base} ${extra}/>`;
    const data = opts.interactive ? ` data-i="${i}"` : '';
    const both = (inner: (tf: string | undefined) => string) => {
      out.push(inner(p.t));
      if (p.mirror) out.push(inner(p.t ? `${MIRROR} ${p.t}` : MIRROR));
    };
    const wrap = (tf: string | undefined, inner: string) => (tf ? `<g transform="${tf}">${inner}</g>` : inner);
    const c = colours[i];
    if (p.fill) {
      // see-through parts (wing membranes) stay see-through
      const fo = (p.fillOpacity ?? 1) < 0.6 ? ` fill-opacity="${Math.max(p.fillOpacity ?? 0, c ? 0.55 : 0.3)}"` : '';
      both((tf) => wrap(tf, tag(`fill="${c ?? PAPER}"${fo}${c ? ` stroke="${shade(c, 0.75)}" stroke-width="${r2(ink)}"` : ''}${data}`)));
    }
    if (p.paint && (c || opts.interactive)) {
      const w = Math.max(p.paint.width, 4);
      both((tf) =>
        wrap(tf, tag(`fill="none" stroke="${c ?? 'transparent'}" stroke-width="${r2(w)}" stroke-linecap="round"${c ? ' stroke-opacity="0.9"' : ''}${data}${opts.interactive ? ' pointer-events="stroke"' : ''}`)),
      );
    }
    const inkMode = p.ink ?? 'line';
    const sw = r2(ink * (p.w ?? 1));
    if (inkMode === 'line') {
      both((tf) => wrap(tf, tag(`fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"`)));
    } else if (inkMode === 'solid') {
      both((tf) => wrap(tf, tag(`fill="${INK}" stroke="${INK}" stroke-width="${r2(sw * 0.4)}" pointer-events="none"`)));
    }
  });
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">` +
    `<defs><filter id="${uid}-wob" filterUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${opts.seed ?? 3}" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter></defs>` +
    `<g filter="url(#${uid}-wob)">${out.join('')}</g></svg>`
  );
}

/** Part numbers that can be coloured in. */
export function colourableParts(spec: ArtSpec): number[] {
  return draw(spec)
    .parts.map((p, i) => (p.fill || p.paint ? i : -1))
    .filter((i) => i >= 0);
}

const colourCache = new Map<string, string>();

/** Your colouring as an <img> data URL. */
export function colouringUrl(key: string, spec: ArtSpec, colours: Record<string, string>, seed = 3): string {
  const k = `${key}|${JSON.stringify(colours)}`;
  let url = colourCache.get(k);
  if (!url) {
    url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderColouring(spec, colours, { seed, ink: 1.15 }));
    if (colourCache.size > 40) colourCache.clear();
    colourCache.set(k, url);
  }
  return url;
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
