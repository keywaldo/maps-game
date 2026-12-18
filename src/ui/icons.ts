import type { Habitat } from '../species';
import type { TimeOfDay } from '../time';

const svg = (body: string, size = 20) =>
  `<svg class="icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const HABITAT_ICON: Record<Habitat, string> = {
  town: '<path d="M4 20V10l8-6 8 6v10"/><path d="M10 20v-5h4v5"/><path d="M3 20h18"/>',
  meadow: '<path d="M12 21v-8"/><circle cx="12" cy="9" r="2"/><path d="M12 5.5c1.5-2 3.5-1 3 1M8.5 9c-2-1.5-1-3.5 1-3M15.5 9c2 1.5 1 3.5-1 3M12 12.5c-1.5 2-3.5 1-3-1"/><path d="M12 17c-2-2-4-2-5-1M12 18c2-2 4-2 5-1"/>',
  woodland: '<path d="M12 3c-4 4-6 8-6 11h12c0-3-2-7-6-11z"/><path d="M12 14v7"/><path d="M9 21h6"/>',
  waterside: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
};

const TIME_ICON: Record<TimeOfDay, string> = {
  dawn: '<path d="M7 17a5 5 0 0 1 10 0"/><path d="M3 17h18"/><path d="M12 6v3M5 10l2 2M19 10l-2 2"/><path d="M10 4l2-2 2 2"/>',
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  dusk: '<path d="M7 17a5 5 0 0 1 10 0"/><path d="M3 17h18"/><path d="M12 6v3M5 10l2 2M19 10l-2 2"/><path d="M10 20l2 2 2-2"/>',
  night: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><path d="M17 4v2M16 5h2"/>',
};

export const habitatIcon = (h: Habitat, size?: number) => svg(HABITAT_ICON[h], size);
export const timeIcon = (t: TimeOfDay, size?: number) => svg(TIME_ICON[t], size);

export const ICON = {
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 22),
  back: svg('<path d="M15 5l-7 7 7 7"/>', 22),
  locate: svg('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', 24),
  book: svg('<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/><path d="M6.5 8h2.5M6.5 11h2.5M15 8h2.5M15 11h2.5"/>', 30),
  star: svg('<path d="M12 3.5l2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L12 16.3l-5.1 2.8L8 13.4 3.8 9.5l5.7-.7z"/>', 14),
  speaker: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>', 22),
  boots: svg('<path d="M6 3.5c1.6 0 2.6 1.8 2.6 4.4S7.6 13 6 13 3.4 10.5 3.4 7.9 4.4 3.5 6 3.5z"/><path d="M4.2 15.2h3.6l-.4 2.6c-.2 1.2-2.6 1.2-2.8 0z"/><path d="M17.5 8c1.6 0 2.6 1.8 2.6 4.4S19.1 17.5 17.5 17.5s-2.6-2.5-2.6-5.1S15.9 8 17.5 8z"/><path d="M15.7 19.7h3.6l-.4 1.5c-.2 1-2.6 1-2.8 0z"/>', 30),
  crayon: svg('<path d="M4 20l2.2-6.2L15.8 4.2a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8l-9.6 9.6z"/><path d="M6.2 13.8l4 4M14.2 5.8l4 4"/>', 22),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7"/>', 26),
  starFilled: `<svg class="icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 3.5l2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L12 16.3l-5.1 2.8L8 13.4 3.8 9.5l5.7-.7z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
};
