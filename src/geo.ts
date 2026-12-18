export type LatLng = { lat: number; lng: number };

const EARTH_RADIUS_M = 6371008.8;
const EARTH_CIRCUMFERENCE_M = 40075016.686;

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/** Great-circle distance in meters. */
export function distanceM(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Web-Mercator tile coordinates (fractional) for a point at zoom z. */
export function toTile(p: LatLng, z: number): { x: number; y: number } {
  const n = 2 ** z;
  const lat = toRad(Math.max(-85.0511, Math.min(85.0511, p.lat)));
  return {
    x: ((p.lng + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2) * n,
  };
}

/** Inverse of toTile. */
export function fromTile(x: number, y: number, z: number): LatLng {
  const n = 2 ** z;
  return {
    lng: (x / n) * 360 - 180,
    lat: toDeg(Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n)))),
  };
}

/** Ground width of one Web-Mercator tile at latitude/zoom, in meters. */
export function tileSizeM(lat: number, z: number): number {
  return (EARTH_CIRCUMFERENCE_M * Math.cos(toRad(lat))) / 2 ** z;
}

/** A ring of points approximating a circle, for drawing on the map. */
export function circlePolygon(center: LatLng, radiusM: number, steps = 64): [number, number][] {
  const coords: [number, number][] = [];
  const dLat = toDeg(radiusM / EARTH_RADIUS_M);
  const dLng = dLat / Math.cos(toRad(center.lat));
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    coords.push([center.lng + dLng * Math.cos(t), center.lat + dLat * Math.sin(t)]);
  }
  return coords;
}
