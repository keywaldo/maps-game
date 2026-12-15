// Dev-only page (/gallery.html): every specimen in every drawing mode.
// Options: ?only=id,id  &from=35  &to=80  &mythical=yes|no  &modes=painted  &size=240
//          &variants=yes (adds each species' colour variant, painted, at the end of the row)
import { specimenUrl } from './art';
import { SPECIES } from './species';
import { variantArt, variantName } from './variants';

const q = new URLSearchParams(location.search);
const only = q.get('only')?.split(',');
const from = Number(q.get('from') ?? 1);
const to = Number(q.get('to') ?? 9999);
const myth = q.get('mythical');
const modes = (q.get('modes')?.split(',') ?? ['sketch', 'painted', 'silhouette']) as ('sketch' | 'painted' | 'silhouette')[];
const size = Number(q.get('size') ?? 104);
const variants = q.get('variants') === 'yes';
const grid = document.getElementById('grid')!;
const cols = modes.length + (variants ? 1 : 0);
if (size > 104 || cols !== 3) grid.style.gridTemplateColumns = `repeat(auto-fill, minmax(${size * cols + 30}px, 1fr))`;
for (const s of SPECIES.filter((s) => (!only || only.includes(s.id)) && s.num >= from && s.num <= to && (!myth || (myth === 'yes') === !!s.mythical))) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML =
    `<div class="row">` +
    modes
      .map((m) => `<img alt="" style="width:${size}px;height:${size}px" src="${specimenUrl(s.id, s.art, m, size > 150 ? 1.2 : 1.5, s.num)}">`)
      .join('') +
    (variants
      ? `<img alt="" style="width:${size}px;height:${size}px" src="${specimenUrl(`${s.id}~v`, variantArt(s.id, s.art), 'painted', size > 150 ? 1.2 : 1.5, s.num)}">`
      : '') +
    `</div><div class="name">No. ${s.num} · ${s.name}${s.mythical ? ' ✦' : ''} <i>(${s.art.plan})</i>${variants ? ` · ${variantName(s.id, s.art)}` : ''}</div>`;
  grid.appendChild(card);
}
