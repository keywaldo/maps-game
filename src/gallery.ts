// Dev-only page (/gallery.html): every specimen in every drawing mode.
// Options: ?only=id,id  &size=240
import { specimenUrl } from './art';
import { SPECIES } from './species';

const q = new URLSearchParams(location.search);
const only = q.get('only')?.split(',');
const size = Number(q.get('size') ?? 104);
const grid = document.getElementById('grid')!;
if (size > 104) grid.style.gridTemplateColumns = `repeat(auto-fill, minmax(${size * 3 + 30}px, 1fr))`;
for (const s of SPECIES.filter((s) => !only || only.includes(s.id))) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML =
    `<div class="row">` +
    (['sketch', 'painted', 'silhouette'] as const)
      .map((m) => `<img alt="" style="width:${size}px;height:${size}px" src="${specimenUrl(s.id, s.art, m, size > 150 ? 1.2 : 1.5, s.num)}">`)
      .join('') +
    `</div><div class="name">No. ${s.num} · ${s.name} <i>(${s.art.plan})</i></div>`;
  grid.appendChild(card);
}
