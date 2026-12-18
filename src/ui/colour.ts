/**
 * Colour it in: a colouring page of a critter you've found. Pick a crayon,
 * tap a part, and it fills with colour. Purple snails are allowed.
 */
import { renderColouring } from '../art';
import { CRAYONS } from '../crayons';
import { persist, type SaveData } from '../save';
import type { Species } from '../species';
import { closeOnBack } from './back';
import { ICON } from './icons';
import { dab, fanfare, sayButton, speak, wireSayButtons } from './sound';

let uidCounter = 0;

export function openColouring(sp: Species, save: SaveData, onClose: () => void): void {
  const entry = save.entries[sp.id];
  if (!entry) return;
  const colours: Record<string, string> = { ...(entry.colours ?? {}) };
  let crayon = CRAYONS[Math.floor(Math.random() * CRAYONS.length)].c;
  const uid = `col${++uidCounter}`;

  const root = document.createElement('div');
  root.className = 'overlay colouring paper';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', `Colour in the ${sp.name}`);
  root.innerHTML = `
    <header class="phead">
      <button class="icon-btn back" type="button" aria-label="Back">${ICON.back}</button>
      <h2 class="hand">Colour it in!</h2>
      ${sayButton(`Colour in the ${sp.name}! Pick a crayon, then tap the picture.`)}
    </header>
    <div class="canvas"></div>
    <div class="crayons" role="radiogroup" aria-label="Crayons">
      ${CRAYONS.map((k) => `<button type="button" class="crayon" role="radio" style="--c:${k.c}" data-c="${k.c}" aria-label="${k.name}"></button>`).join('')}
      <button type="button" class="crayon rubber" role="radio" data-c="" aria-label="rubber"></button>
    </div>
    <div class="row">
      <button type="button" class="btn small clear">Start again</button>
      <button type="button" class="btn small done">All done!</button>
    </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));
  wireSayButtons(root);

  const canvas = root.querySelector<HTMLElement>('.canvas')!;
  const draw = () => {
    canvas.innerHTML = renderColouring(sp.art, colours, { uid, seed: sp.num, interactive: true });
  };
  draw();

  const pick = (c: string) => {
    crayon = c;
    root.querySelectorAll<HTMLButtonElement>('.crayon').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.c === c)));
  };
  pick(crayon);
  root.querySelectorAll<HTMLButtonElement>('.crayon').forEach((b) =>
    b.addEventListener('click', () => {
      pick(b.dataset.c ?? '');
      const name = CRAYONS.find((k) => k.c === b.dataset.c)?.name;
      speak(name ?? 'rubber', true);
    }),
  );

  const keep = () => {
    if (Object.keys(colours).length) entry.colours = { ...colours };
    else delete entry.colours;
    persist(save);
  };

  // Small fingers miss: a tap on a line or just outside a part colours the
  // nearest part within reach.
  const partAt = (x: number, y: number): SVGElement | null => {
    const hit = (px: number, py: number) => document.elementFromPoint(px, py)?.closest<SVGElement>('.canvas [data-i]') ?? null;
    const direct = hit(x, y);
    if (direct) return direct;
    const reach = canvas.clientWidth * 0.045;
    for (const r of [reach / 2, reach])
      for (let a = 0; a < 8; a++) {
        const p = hit(x + r * Math.cos((a * Math.PI) / 4), y + r * Math.sin((a * Math.PI) / 4));
        if (p) return p;
      }
    return null;
  };

  canvas.addEventListener('click', (ev) => {
    const part = partAt(ev.clientX, ev.clientY);
    if (!part) return;
    const i = part.dataset.i!;
    if (crayon) colours[i] = crayon;
    else delete colours[i];
    dab();
    draw();
    keep();
  });

  root.querySelector('.clear')!.addEventListener('click', () => {
    for (const k of Object.keys(colours)) delete colours[k];
    draw();
    keep();
  });

  const close = () => {
    release();
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
    onClose();
  };
  const release = closeOnBack(close);
  root.querySelector('.back')!.addEventListener('click', close);
  root.querySelector('.done')!.addEventListener('click', () => {
    if (Object.keys(colours).length) {
      fanfare();
      speak(`What a beautiful ${sp.name}!`, true);
    }
    close();
  });
}
