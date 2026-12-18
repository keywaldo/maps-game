import { renderSpecimen, specimenUrl } from '../art';
import { mulberry32 } from '../rng';
import { stageFor, toNextStage, type HowSeen, type ObserveResult } from '../save';
import type { Habitat, Rarity, Species } from '../species';
import { variantArt, variantName } from '../variants';
import { closeOnBack } from './back';
import { lookImage, peekImage, tintClass } from './journal';
import { createMotion, gaitFor, SPEED, type Pose } from './motion';
import { critterSound, jingle, sayButton, speak, wireSayButtons } from './sound';

const STIR: Record<Habitat, string[]> = {
  town: ['Something moves along the garden wall…', 'A rustle by the flower boxes…', 'Something small crosses the path…'],
  meadow: ['Something stirs in the long grass…', 'The clover shivers…', 'A flutter among the wildflowers…'],
  woodland: ['Something shifts in the leaf litter…', 'A rustle under the ferns…', 'Something moves along a mossy log…'],
  waterside: ["A ripple at the water's edge…", 'Something stirs among the reeds…', 'A small splash by the bank…'],
};

/** How long it has to stay in your glass to finish the sketch: rarer critters take more patience. */
const TRACK_MS: Record<Rarity, number> = { common: 2200, uncommon: 2800, rare: 3400, elusive: 4200 };
/** Keep it in view this much of the time (once you've raised your glass) for a fine sketch. */
export const FINE_SHARE = 0.8;

/** Glass radius, how far above your fingertip it sits, and the critter's size, in px. */
const LENS_R = 54;
const LENS_DX = -26;
const LENS_DY = -82;
const FIG = 84;
const MAG = 1.3;
/** The drawing inks itself in once you've caught it. */
const INK_MS = 1300;

let uidCounter = 0;

export function openObservation(opts: {
  species: Species;
  habitat: Habitat;
  /** Sightings of this species before this one. */
  count: number;
  /** Stable per-spawn number, to vary the flavour text and the critter's moves. */
  seed: number;
  variant: boolean;
  record: (how: HowSeen) => ObserveResult;
  onClose: (observed: boolean) => void;
}): void {
  const { species: sp, variant } = opts;
  const uid = `obs${++uidCounter}`;
  const stir = STIR[opts.habitat][opts.seed % STIR[opts.habitat].length];
  const look = lookImage(sp, opts.count, variant);
  const tint = tintClass(sp, variant);

  const root = document.createElement('div');
  root.className = 'overlay observe';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Observation');
  root.innerHTML = `
    <div class="card paper" tabindex="-1">
      <p class="stir hand">${stir}</p>
      <div class="stage">
        <div class="field hab-${opts.habitat}">
          ${doodles(opts.habitat, opts.seed)}
          <div class="fig${variant ? ' variant' : ''}"><img alt="" class="${tint}" src="${look}">${variant ? '<span class="glint" aria-hidden="true"></span>' : ''}</div>
          <div class="glass" hidden>
            <div class="lens"><img alt="" class="mag ${tint}" src="${peekImage(sp, opts.count, variant)}"></div>
            <svg class="rim" viewBox="-60 -60 120 120" aria-hidden="true">
              <circle r="${LENS_R + 1}" class="frame"/>
              <circle r="${LENS_R + 1}" class="arc" pathLength="1" transform="rotate(-90)"/>
            </svg>
            <span class="handle"></span>
          </div>
        </div>
        <div class="sketch" hidden style="--dur:${INK_MS}ms"></div>
      </div>
      <div class="track" aria-hidden="true"><span class="bar"></span></div>
      <p class="status" aria-live="polite">Touch and hold to raise your glass, then keep it over the critter.</p>
      <div class="reveal" hidden>
        <div class="num">No. ${String(sp.num).padStart(2, '0')}</div>
        <h2 class="hand name-row">${sp.name} ${sayButton(`${sp.name}. ${sp.note}`, `Read about the ${sp.name}`)}</h2>
        <p class="latin">${sp.latin}</p>
        <p class="news"></p>
      </div>
      <div class="actions">
        <button class="btn-link leave" type="button">Leave it be</button>
      </div>
    </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));
  wireSayButtons(root);
  // it makes its own little noise as you find it
  critterSound(sp.art, sp.mythical || variant);

  const card = root.querySelector<HTMLElement>('.card')!;
  const field = root.querySelector<HTMLElement>('.field')!;
  const fig = root.querySelector<HTMLElement>('.fig')!;
  const glass = root.querySelector<HTMLElement>('.glass')!;
  const mag = root.querySelector<HTMLElement>('.mag')!;
  const arc = root.querySelector<SVGCircleElement>('.arc')!;
  const bar = root.querySelector<HTMLElement>('.bar')!;
  const status = root.querySelector<HTMLElement>('.status')!;
  const leave = root.querySelector<HTMLButtonElement>('.leave')!;

  const rect = field.getBoundingClientRect();
  const box = { w: rect.width || 320, h: rect.height || 260, pad: FIG / 2 };
  const { gait, facing } = gaitFor(sp.art);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.6 : 1;
  const motion = createMotion(gait, facing, box, SPEED[sp.rarity] * calm, mulberry32(opts.seed));
  const need = TRACK_MS[sp.rarity] / 1000;

  let pointer: { x: number; y: number } | null = null;
  let keyHeld = false;
  let raised = 0; // seconds with the glass up
  let held = 0; // seconds with the critter in the glass
  let done = false;
  let raf = 0;
  let last = performance.now();
  let lastSay = '';

  const say = (text: string) => {
    if (text !== lastSay) status.textContent = lastSay = text;
  };

  const place = (p: Pose) => {
    const t = `translate(${p.x - FIG / 2}px, ${p.y - FIG / 2}px) rotate(${p.angle}deg) scaleX(${p.flip ? -1 : 1})`;
    fig.style.transform = t;
    fig.style.opacity = String(p.opacity);
  };

  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const p = motion.step(dt);
    place(p);

    const up = !!pointer || keyHeld;
    let inView = false;
    if (pointer) {
      const lx = pointer.x + LENS_DX;
      const ly = pointer.y + LENS_DY;
      glass.style.transform = `translate(${lx}px, ${ly}px)`;
      inView = p.opacity > 0.3 && Math.hypot(p.x - lx, p.y - ly) <= LENS_R;
      // the glass magnifies whatever is under it
      const mx = LENS_R + (p.x - lx) * MAG - (FIG * MAG) / 2;
      const my = LENS_R + (p.y - ly) * MAG - (FIG * MAG) / 2;
      mag.style.transform = `translate(${mx}px, ${my}px) rotate(${p.angle}deg) scaleX(${p.flip ? -1 : 1})`;
      mag.style.opacity = String(p.opacity);
    } else if (keyHeld) {
      inView = p.opacity > 0.3; // keyboard: no glass to steer, so it just counts
    }
    if (up) {
      raised += dt;
      if (inView) held += dt;
    }
    const progress = Math.min(1, held / need);
    arc.style.strokeDashoffset = String(1 - progress);
    bar.style.transform = `scaleX(${progress})`;
    glass.classList.toggle('on', inView);
    if (up) say(inView ? 'Sketching… keep it in your glass.' : 'Find it again with your glass.');
    else if (raised > 0) say('Hold up your glass again to keep sketching.');

    if (progress >= 1) finish();
    else raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  const toField = (ev: PointerEvent) => {
    const r = field.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };
  const down = (ev: PointerEvent) => {
    if (done || (ev.target as Element).closest('button')) return;
    ev.preventDefault();
    card.setPointerCapture(ev.pointerId);
    pointer = toField(ev);
    glass.hidden = false;
  };
  const move = (ev: PointerEvent) => {
    if (pointer && !done) pointer = toField(ev);
  };
  const up = () => {
    pointer = null;
    glass.hidden = true;
  };
  card.addEventListener('pointerdown', down);
  card.addEventListener('pointermove', move);
  card.addEventListener('pointerup', up);
  card.addEventListener('pointercancel', up);
  card.addEventListener('contextmenu', (e) => e.preventDefault());
  card.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target === card) {
      e.preventDefault();
      keyHeld = true;
    }
  });
  card.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') keyHeld = false;
  });

  const close = (observed: boolean) => {
    release();
    cancelAnimationFrame(raf);
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
    opts.onClose(observed);
  };
  // the back button works like "Leave it be" (or "Back to the map" once it's sketched)
  const release = closeOnBack(() => close(done));

  function finish() {
    done = true;
    pointer = null;
    keyHeld = false;
    const fine = raised > 0 && held / raised >= FINE_SHARE;
    navigator.vibrate?.(fine ? [20, 60, 20] : 25);
    jingle(fine || variant);
    const result = opts.record({ variant, fine });

    // the field fades away and your sketch inks itself in
    glass.hidden = true;
    root.classList.add('caught');
    const after = stageFor(sp, result.entry.count);
    const mode = variant || after !== 'sketched' ? 'painted' : 'sketch';
    const art = variant ? variantArt(sp.id, sp.art) : sp.art;
    const sketch = root.querySelector<HTMLElement>('.sketch')!;
    sketch.innerHTML = `
      <img class="hint" alt="" src="${specimenUrl(sp.id, sp.art, 'silhouette')}">
      <div class="drawing">${sp.image ? `<img class="custom ${tint}" src="${sp.image}" alt="">` : renderSpecimen(art, { mode, ink: 1.25, uid, animate: true, seed: sp.num })}</div>`;
    sketch.hidden = false;
    requestAnimationFrame(() => sketch.classList.add('drawing'));
    if (fine) sketch.insertAdjacentHTML('beforeend', '<span class="stamp hand">Fine sketch</span>');

    const stirEl = root.querySelector('.stir')!;
    stirEl.textContent = variant ? `A ${variantName(sp.id, sp.art).toLowerCase()} variant!` : result.isNew ? 'A new species!' : 'Observed!';
    const said = variant
      ? `A ${variantName(sp.id, sp.art).toLowerCase()} ${sp.name}!`
      : result.isNew
        ? `A new one! ${sp.name}!`
        : `${sp.name}!`;
    setTimeout(() => speak(`${said}${fine ? ' A fine sketch!' : ''}`, true), 650);
    say('');
    setTimeout(() => {
      sketch.classList.remove('drawing');
      sketch.classList.add('done');
      if (fine) sketch.classList.add('fine');
      const reveal = root.querySelector<HTMLElement>('.reveal')!;
      reveal.querySelector('.news')!.innerHTML = news(sp, result, { variant, fine });
      reveal.hidden = false;
      leave.textContent = 'Back to the map';
      leave.classList.replace('btn-link', 'btn');
      leave.focus({ preventScroll: true });
    }, INK_MS);
  }

  leave.addEventListener('click', () => close(done));
  card.focus({ preventScroll: true });
}

function news(sp: Species, r: ObserveResult, how: { variant: boolean; fine: boolean }): string {
  const lines: string[] = [];
  if (how.variant) {
    const name = variantName(sp.id, sp.art).toLowerCase();
    lines.push(
      r.newVariant
        ? `<b>A rare colour variant.</b> Its ${name} plate has been added to your journal.`
        : `Another ${name} variant: that's ${r.entry.variants} now.`,
    );
  }
  if (r.isNew) lines.push(`Added to your field journal as <b>No. ${String(sp.num).padStart(2, '0')}</b>.`);
  else lines.push(`Sighting number <b>${r.entry.count}</b>.`);
  if (how.fine) {
    lines.push(r.firstFine ? '<b>A fine sketch!</b> You kept it steady in your glass. Marked in your journal.' : '<b>A fine sketch!</b> You kept it steady in your glass.');
  }
  if (r.after !== r.before && !r.isNew) {
    if (r.after === 'painted') lines.push('You know it well enough now to paint it: your journal plate is in colour.');
    if (r.after === 'studied') lines.push('<b>Study complete!</b> New field notes added to your journal.');
  } else if (r.isNew && r.after === 'painted') {
    lines.push('A rare find: painted from the very first sighting.');
  }
  const next = toNextStage(sp, r.entry.count);
  if (next) {
    const what = next.stage === 'painted' ? 'paint it' : 'complete your study';
    lines.push(`<span class="muted">${next.left} more sighting${next.left > 1 ? 's' : ''} to ${what}.</span>`);
  }
  return lines.join('<br>');
}

/** A few faint pencil marks so the field looks like somewhere: grass, leaves, ripples or cobbles. */
function doodles(habitat: Habitat, seed: number): string {
  const rnd = mulberry32(seed ^ 0x5eed);
  const marks: string[] = [];
  const at = () => [Math.round(8 + rnd() * 304), Math.round(10 + rnd() * 240)];
  for (let i = 0; i < 14; i++) {
    const [x, y] = at();
    const s = (0.8 + rnd() * 0.6).toFixed(2);
    const r = Math.round(rnd() * 360);
    const g = `transform="translate(${x} ${y}) rotate(${habitat === 'woodland' ? r : 0}) scale(${s})"`;
    if (habitat === 'meadow') marks.push(`<path ${g} d="M0,0 Q-1,-5 -5,-9 M0,0 Q0,-6 1,-12 M0,0 Q1,-4 5,-8"/>`);
    else if (habitat === 'woodland')
      marks.push(i % 3 ? `<path ${g} d="M-7,0 Q0,-6 7,0 Q0,6 -7,0 Z M-7,0 L7,0"/>` : `<path ${g} d="M-10,2 L10,-2 M3,-1 L7,-6"/>`);
    else if (habitat === 'waterside') marks.push(i % 4 ? `<path ${g} d="M-12,0 Q-6,-4 0,0 T12,0"/>` : `<path ${g} d="M0,0 L-2,-16 M3,0 L4,-12"/>`);
    else marks.push(`<rect ${g} x="-9" y="-6" width="18" height="12" rx="4"/>`);
  }
  return `<svg class="doodles" viewBox="0 0 320 260" preserveAspectRatio="none" aria-hidden="true">${marks.join('')}</svg>`;
}
