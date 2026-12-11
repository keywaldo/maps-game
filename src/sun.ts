/**
 * Sunrise, sunset and civil twilight for a date and place, using the standard
 * low-precision solar position formulas (accurate to a minute or two, which is
 * plenty for deciding when the moths come out).
 *
 * Returns NaN times when the sun never crosses that angle (polar day/night).
 */
const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
const J1970 = 2440588;
const J2000 = 2451545;
const J0 = 0.0009;
const OBLIQUITY = RAD * 23.4397;

const toDays = (ms: number) => ms / DAY_MS - 0.5 + J1970 - J2000;
const fromJulian = (j: number) => (j + 0.5 - J1970) * DAY_MS;

export type SunTimes = { dawn: number; sunrise: number; sunset: number; dusk: number };

export function sunTimes(atMs: number, lat: number, lng: number): SunTimes {
  const lw = RAD * -lng;
  const phi = RAD * lat;
  const n = Math.round(toDays(atMs) - J0 - lw / (2 * Math.PI));
  const ds = J0 + lw / (2 * Math.PI) + n;
  const M = RAD * (357.5291 + 0.98560028 * ds); // mean anomaly
  const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + RAD * 102.9372 + Math.PI; // ecliptic longitude
  const dec = Math.asin(Math.sin(OBLIQUITY) * Math.sin(L));
  const transit = (a: number) => J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const noon = transit(ds);

  const at = (deg: number) => {
    const w = Math.acos((Math.sin(deg * RAD) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
    const set = transit(J0 + (w + lw) / (2 * Math.PI) + n);
    return { rise: fromJulian(noon - (set - noon)), set: fromJulian(set) };
  };
  const horizon = at(-0.833);
  const civil = at(-6);
  return { dawn: civil.rise, sunrise: horizon.rise, sunset: horizon.set, dusk: civil.set };
}
