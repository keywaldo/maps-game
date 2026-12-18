/**
 * "Our walk": a "Can you spot…?" hunt, what you've found today, a sticker
 * book, and a memory book of earlier walks.
 */
import { pickPrompts, PROMPTS_BY_ID, seasonAt } from '../hunts';
import { persist, type SaveData, type Walk } from '../save';
import { SPECIES_BY_ID, type Habitat } from '../species';
import type { TimeOfDay } from '../time';
import { currentWalk, distance, duration, finishWalk, worthKeeping } from '../walks';
import { closeOnBack } from './back';
import { ICON } from './icons';
import { imageFor, variantImage } from './journal';
import { fanfare, sayButton, speak, tick, wireSayButtons } from './sound';

type Ctx = {
  save: SaveData;
  /** Where and when you are, so the hunt suits it. */
  here: () => { habitat: Habitat | null; tod: TimeOfDay; lat: number };
  onClose: () => void;
};

const clock = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const day = (t: number) => new Date(t).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

/** Start a hunt if there isn't one going. */
export function ensureHunt(save: SaveData, here: Ctx['here'], now = Date.now(), avoid: string[] = []): void {
  currentWalk(save, now);
  if (save.hunt) return;
  const h = here();
  const prompts = pickPrompts({ habitat: h.habitat, tod: h.tod, season: seasonAt(new Date(now), h.lat) }, Math.random, avoid);
  save.hunt = { prompts, found: prompts.map(() => false), started: now };
  persist(save);
}

/** "Can you spot a bird?" */
const ask = (text: string) => `Can you spot ${text.replace(/ \(.*\)$/, '')}?`;

function findsHtml(w: Walk, save: SaveData, max = 99): string {
  return w.finds
    .slice(0, max)
    .map((f) => {
      const sp = SPECIES_BY_ID.get(f.id);
      if (!sp) return '';
      const count = save.entries[sp.id]?.count ?? 1;
      const src = f.variant ? variantImage(sp) : imageFor(sp, count);
      return `<figure class="find">
        <img alt="" src="${src}">
        ${f.isNew ? '<span class="new hand">New!</span>' : ''}
        ${f.variant ? '<span class="glint" aria-hidden="true"></span>' : ''}
        <figcaption>${sp.name}</figcaption>
      </figure>`;
    })
    .join('');
}

/** Words for reading a walk aloud. */
export function walkSummary(w: Walk): string {
  if (!w.finds.length) return w.stickers ? `We earned ${w.stickers === 1 ? 'a sticker' : `${w.stickers} stickers`}!` : "Nothing found yet. Let's go exploring!";
  const names = [...new Set(w.finds.map((f) => SPECIES_BY_ID.get(f.id)?.name).filter(Boolean))];
  const newOnes = w.finds.filter((f) => f.isNew).length;
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  return (
    `We found ${w.finds.length === 1 ? 'one critter' : `${w.finds.length} critters`}` +
    (newOnes ? `, and ${newOnes === 1 ? 'one was' : `${newOnes} were`} new!` : '!') +
    ` We saw ${list}.` +
    (w.stickers ? ` And we earned ${w.stickers === 1 ? 'a sticker' : `${w.stickers} stickers`}!` : '')
  );
}

export function openWalk(ctx: Ctx): void {
  const { save } = ctx;
  ensureHunt(save, ctx.here);

  const root = document.createElement('div');
  root.className = 'overlay walkpage paper';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Our walk');
  document.body.appendChild(root);

  const render = () => {
    const now = Date.now();
    const w = currentWalk(save, now);
    const hunt = save.hunt!;
    const newOnes = w.finds.filter((f) => f.isNew).length;
    const stickers = save.stickers ?? [];
    const past = save.walks ?? [];

    const tiles = hunt.prompts
      .map((id, i) => {
        const p = PROMPTS_BY_ID.get(id);
        if (!p) return '';
        const found = hunt.found[i];
        return `<div class="hunt-tile${found ? ' found' : ''}">
          <button type="button" class="emoji" data-say="${ask(p.text)}" aria-label="${ask(p.text)}">${p.emoji}</button>
          <span class="htext">${p.text}</span>
          <button type="button" class="btn small spot" data-i="${i}" ${hunt.done ? 'disabled' : ''}>${found ? `${ICON.check} Found!` : 'Found it!'}</button>
        </div>`;
      })
      .join('');

    root.innerHTML = `
      <header class="jhead">
        <div>
          <h1 class="hand">Our walk</h1>
          <p class="sub">Started at ${clock(w.start)} · ${duration(now - w.start)} · ${distance(w.metres)}</p>
        </div>
        <button class="icon-btn close" type="button" aria-label="Close">${ICON.close}</button>
      </header>

      <section class="hunt">
        <h2 class="hand name-row">Can you spot…? ${sayButton(`Can you spot… ${hunt.prompts.map((id) => PROMPTS_BY_ID.get(id)?.text.replace(/ \(.*\)$/, '')).join('… ')}?`, 'Read the hunt aloud')}</h2>
        <div class="tiles">${tiles}</div>
        ${
          hunt.done
            ? `<div class="earned">
                <span class="sticker big">${PROMPTS_BY_ID.get(stickers[0]?.prompt ?? '')?.emoji ?? '⭐'}</span>
                <p class="hand">You found them all!<br>A sticker for your book.</p>
                <button type="button" class="btn small again">Another hunt</button>
              </div>`
            : '<p class="muted hint">Look around together, then tap <b>Found it!</b></p>'
        }
      </section>

      <section class="today">
        <h2 class="hand name-row">Found on this walk ${sayButton(walkSummary(w), 'Read our walk aloud')}</h2>
        ${
          w.finds.length
            ? `<p class="sub">${w.finds.length} critter${w.finds.length > 1 ? 's' : ''}${newOnes ? ` · ${newOnes} new` : ''}</p><div class="finds">${findsHtml(w, save)}</div>`
            : '<p class="muted">Nothing yet. Walk up to a critter on the map and sketch it!</p>'
        }
        ${worthKeeping(w) ? '<button type="button" class="btn finish">Finish our walk</button>' : ''}
      </section>

      <section class="stickers">
        <h2 class="hand">Sticker book</h2>
        ${
          stickers.length
            ? `<div class="sheet">${stickers
                .map((st, i) => `<span class="sticker" style="--r:${((i * 37) % 13) - 6}deg" title="${day(st.at)}">${PROMPTS_BY_ID.get(st.prompt)?.emoji ?? '⭐'}</span>`)
                .join('')}</div>`
            : '<p class="muted">Finish a hunt to earn your first sticker.</p>'
        }
      </section>

      ${
        past.length
          ? `<section class="past">
              <h2 class="hand">Earlier walks</h2>
              ${past
                .map(
                  (pw) => `<article class="past-walk">
                    <p><b>${day(pw.start)}</b> · ${clock(pw.start)} · ${duration(pw.last - pw.start)} · ${distance(pw.metres)}</p>
                    <p class="muted">${pw.finds.length} critter${pw.finds.length === 1 ? '' : 's'}${pw.finds.some((f) => f.isNew) ? ` · ${pw.finds.filter((f) => f.isNew).length} new` : ''}${pw.stickers ? ` · ${pw.stickers} sticker${pw.stickers > 1 ? 's' : ''}` : ''} ${sayButton(walkSummary(pw), 'Read this walk aloud')}</p>
                    ${pw.finds.length ? `<div class="finds small">${findsHtml(pw, save, 8)}</div>` : ''}
                  </article>`,
                )
                .join('')}
            </section>`
          : ''
      }`;

    wireSayButtons(root);
    root.querySelector('.close')!.addEventListener('click', close);
    root.querySelectorAll<HTMLButtonElement>('.hunt-tile .emoji').forEach((b) => b.addEventListener('click', () => speak(b.dataset.say ?? '')));
    root.querySelectorAll<HTMLButtonElement>('.spot').forEach((b) =>
      b.addEventListener('click', () => {
        if (hunt.done) return;
        const i = Number(b.dataset.i);
        hunt.found[i] = !hunt.found[i]; // tap again to undo a slip
        if (hunt.found[i]) tick();
        if (hunt.found.every(Boolean)) {
          hunt.done = true;
          const prize = hunt.prompts[Math.floor(Math.random() * hunt.prompts.length)];
          save.stickers = [{ prompt: prize, at: Date.now() }, ...(save.stickers ?? [])];
          w.stickers++;
          w.last = Date.now();
          fanfare();
          setTimeout(() => speak('Hooray! You found them all. Here is a sticker for your book!', true), 700);
        } else if (hunt.found[i]) {
          speak('Well spotted!', true);
        }
        persist(save);
        render();
      }),
    );
    root.querySelector('.again')?.addEventListener('click', () => {
      const old = hunt.prompts;
      delete save.hunt;
      ensureHunt(save, ctx.here, Date.now(), old);
      render();
    });
    root.querySelector('.finish')?.addEventListener('click', () => {
      const done = finishWalk(save, Date.now());
      persist(save);
      fanfare();
      if (done) setTimeout(() => speak(`What a walk! ${walkSummary(done)}`, true), 700);
      ensureHunt(save, ctx.here);
      render();
      root.querySelector('.past')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const close = () => {
    release();
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
    ctx.onClose();
  };
  const release = closeOnBack(close);
  render();
  requestAnimationFrame(() => root.classList.add('open'));
}
