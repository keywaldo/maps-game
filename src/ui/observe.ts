import { renderSpecimen, specimenUrl } from '../art';
import { stageFor, toNextStage, type ObserveResult } from '../save';
import type { Habitat, Rarity, Species } from '../species';

const STIR: Record<Habitat, string[]> = {
  town: ['Something moves along the garden wall…', 'A rustle by the flower boxes…', 'Something small crosses the path…'],
  meadow: ['Something stirs in the long grass…', 'The clover shivers…', 'A flutter among the wildflowers…'],
  woodland: ['Something shifts in the leaf litter…', 'A rustle under the ferns…', 'Something moves along a mossy log…'],
  waterside: ["A ripple at the water's edge…", 'Something stirs among the reeds…', 'A small splash by the bank…'],
};

/** How long you hold to finish the sketch: rarer critters take more patience. */
const HOLD_MS: Record<Rarity, number> = { common: 1500, uncommon: 2000, rare: 2600, elusive: 3300 };

let uidCounter = 0;

export function openObservation(opts: {
  species: Species;
  habitat: Habitat;
  /** Sightings of this species before this one. */
  count: number;
  /** Stable per-spawn number, to vary the flavour text. */
  seed: number;
  record: () => ObserveResult;
  onClose: (observed: boolean) => void;
}): void {
  const { species: sp } = opts;
  const after = stageFor(sp, opts.count + 1);
  const mode = after === 'sketched' ? 'sketch' : 'painted';
  const dur = HOLD_MS[sp.rarity];
  const uid = `obs${++uidCounter}`;
  const stir = STIR[opts.habitat][opts.seed % STIR[opts.habitat].length];

  const drawing = sp.image
    ? `<img class="custom" src="${sp.image}" alt="">`
    : renderSpecimen(sp.art, { mode, ink: 1.25, uid, animate: true, seed: sp.num });

  const root = document.createElement('div');
  root.className = 'overlay observe';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Observation');
  root.innerHTML = `
    <div class="card paper">
      <p class="stir hand">${stir}</p>
      <div class="sketch" style="--dur:${dur}ms">
        <img class="hint" alt="" src="${specimenUrl(sp.id, sp.art, 'silhouette')}">
        <div class="drawing">${drawing}</div>
      </div>
      <div class="reveal" hidden>
        <div class="num">No. ${String(sp.num).padStart(2, '0')}</div>
        <h2 class="hand">${sp.name}</h2>
        <p class="latin">${sp.latin}</p>
        <p class="news"></p>
      </div>
      <div class="actions">
        <button class="btn hold" type="button"><span class="fill"></span><span class="label">Hold to sketch</span></button>
        <button class="btn-link leave" type="button">Leave it be</button>
      </div>
    </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));

  const sketch = root.querySelector<HTMLElement>('.sketch')!;
  const hold = root.querySelector<HTMLButtonElement>('.hold')!;
  const fill = hold.querySelector<HTMLElement>('.fill')!;
  const label = hold.querySelector<HTMLElement>('.label')!;
  const leave = root.querySelector<HTMLButtonElement>('.leave')!;

  let held = 0;
  let holding = false;
  let last = 0;
  let done = false;
  let raf = 0;

  const close = (observed: boolean) => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
    opts.onClose(observed);
  };

  const tick = (t: number) => {
    if (!holding || done) return;
    held += t - last;
    last = t;
    const p = Math.min(1, held / dur);
    fill.style.transform = `scaleX(${p})`;
    if (sp.image) sketch.style.setProperty('--p', String(p));
    if (p >= 1) finish();
    else raf = requestAnimationFrame(tick);
  };

  const press = (e: Event) => {
    if (done) return;
    e.preventDefault();
    holding = true;
    sketch.classList.add('drawing');
    label.textContent = 'Sketching…';
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  function release() {
    if (!holding || done) return;
    holding = false;
    sketch.classList.remove('drawing');
    cancelAnimationFrame(raf);
    label.textContent = 'Keep holding to finish';
  }

  function finish() {
    done = true;
    holding = false;
    sketch.classList.remove('drawing');
    sketch.classList.add('done');
    navigator.vibrate?.(25);
    const result = opts.record();
    const reveal = root.querySelector<HTMLElement>('.reveal')!;
    reveal.querySelector('.news')!.innerHTML = news(sp, result);
    reveal.hidden = false;
    root.querySelector('.stir')!.textContent = result.isNew ? 'A new species!' : 'Observed!';
    hold.remove();
    leave.textContent = 'Back to the map';
    leave.classList.replace('btn-link', 'btn');
  }

  hold.addEventListener('pointerdown', press);
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e);
  });
  hold.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') release();
  });
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  leave.addEventListener('click', () => close(done));
  hold.focus({ preventScroll: true });
}

function news(sp: Species, r: ObserveResult): string {
  const lines: string[] = [];
  if (r.isNew) lines.push(`Added to your field journal as <b>No. ${String(sp.num).padStart(2, '0')}</b>.`);
  else lines.push(`Sighting number <b>${r.entry.count}</b>.`);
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
