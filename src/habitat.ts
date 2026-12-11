/**
 * What kind of place a point is: read off the map itself.
 *
 *   water within ~30 m, or marsh   → waterside
 *   woods                          → woodland
 *   grass, parks, fields, gardens  → meadow
 *   buildings / built-up land near → town
 *   nothing mapped at all          → meadow (open country)
 *
 * It needs the map tiles for that spot to be on screen and loaded, so the
 * caller asks again later if this returns null.
 */
import type { Map as MLMap, PointLike } from 'maplibre-gl';
import type { LatLng } from './geo';
import { HABITAT_LAYERS } from './mapStyle';
import type { Habitat } from './species';

const WATER_REACH_M = 30;
const TOWN_REACH_M = 50;

function metersPerPixel(map: MLMap, lat: number): number {
  return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / (512 * 2 ** map.getZoom());
}

export function habitatAt(map: MLMap, p: LatLng): Habitat | null {
  if (!map.isStyleLoaded() || map.getZoom() < 14.5) return null;
  const pt = map.project([p.lng, p.lat]);
  const canvas = map.getCanvas();
  if (pt.x < 0 || pt.y < 0 || pt.x > canvas.clientWidth || pt.y > canvas.clientHeight) return null;

  const mpp = metersPerPixel(map, p.lat);
  const box = (m: number): [PointLike, PointLike] => {
    const r = Math.max(3, m / mpp);
    return [
      [pt.x - r, pt.y - r],
      [pt.x + r, pt.y + r],
    ];
  };

  if (map.queryRenderedFeatures(box(WATER_REACH_M), { layers: HABITAT_LAYERS.water }).length) return 'waterside';

  const here = new Set(
    map
      .queryRenderedFeatures(pt, { layers: [...HABITAT_LAYERS.wetland, ...HABITAT_LAYERS.wood, ...HABITAT_LAYERS.green] })
      .map((f) => f.layer.id),
  );
  if (HABITAT_LAYERS.wetland.some((id) => here.has(id))) return 'waterside';
  if (HABITAT_LAYERS.wood.some((id) => here.has(id))) return 'woodland';
  if (HABITAT_LAYERS.green.some((id) => here.has(id))) return 'meadow';

  if (map.queryRenderedFeatures(box(TOWN_REACH_M), { layers: HABITAT_LAYERS.town }).length) return 'town';
  return 'meadow';
}
