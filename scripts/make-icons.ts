// Generates public/favicon.svg and the source SVGs for the PNG app icons.
// Run with: npx vite-node scripts/make-icons.ts  (then scripts/render-icons.cjs)
import { writeFileSync, mkdirSync } from 'node:fs';
import { renderSpecimen } from '../src/art';
import { SPECIES_BY_ID } from '../src/species';

const beetle = SPECIES_BY_ID.get('postbox-ladybird')!;
const inner = renderSpecimen(beetle.art, { mode: 'painted', ink: 1.9, uid: 'i', seed: 4 })
  .replace(/^<svg[^>]*>/, '')
  .replace(/<\/svg>$/, '');

const icon = (pad: number, rounded: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">
  <rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="#efe4cc"/>
  <circle cx="50" cy="50" r="${40 - pad / 2}" fill="none" stroke="#a8482e" stroke-width="1.4" stroke-dasharray="3 2.4" opacity=".7"/>
  <g transform="translate(${pad + 6} ${pad + 6}) scale(${(88 - pad * 2) / 100})">${inner}</g>
</svg>`;

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/favicon.svg', icon(4, true));
writeFileSync('scripts/.icon.svg', icon(4, false));
writeFileSync('scripts/.icon-maskable.svg', icon(14, false));
console.log('wrote icon svgs');
