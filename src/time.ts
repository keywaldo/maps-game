import { sunTimes } from './sun';
import type { LatLng } from './geo';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export const TIME_LABEL: Record<TimeOfDay, string> = {
  dawn: 'Dawn',
  day: 'Day',
  dusk: 'Dusk',
  night: 'Night',
};

const HOUR = 60 * 60 * 1000;

/** Time of day from the real sun position at this place, so night critters
 *  come out when it's actually dark (5pm in winter, 10pm in summer). */
export function timeOfDay(at: number, where: LatLng): TimeOfDay {
  const { dawn, sunrise, sunset, dusk } = sunTimes(at, where.lat, where.lng);

  if (![dawn, sunrise, sunset, dusk].every((v) => Number.isFinite(v))) {
    // Polar day/night: the sun never crosses the horizon. Fall back to the clock.
    return clockTimeOfDay(new Date(at).getHours());
  }

  // Times are for the solar day nearest `at`; before dawn or after dusk is night.
  if (at < dawn) return 'night';
  if (at < sunrise + 1 * HOUR) return 'dawn';
  if (at < sunset - 1 * HOUR) return 'day';
  if (at < dusk + 0.5 * HOUR) return 'dusk';
  return 'night';
}

export function clockTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}
