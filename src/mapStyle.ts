/**
 * A field-journal map style for MapLibre, drawn from OpenFreeMap's free
 * OpenStreetMap vector tiles (no account or API key needed).
 *
 * Some fill layers double as the "habitat sensor" (see habitat.ts), so their
 * ids are exported and must stay visible.
 */
import type { StyleSpecification, Map as MLMap } from 'maplibre-gl';

export const C = {
  paper: '#efe4cc',
  ink: '#5a4630',
  inkSoft: '#8a7356',
  road: '#f8f1e1',
  water: '#b5cbcf',
  waterEdge: '#7f9da5',
  wood: '#b7c58e',
  grass: '#d2d9a7',
  park: '#d6dcaa',
  farmland: '#e5dcb2',
  wetland: '#c3d1ae',
  sand: '#eddcae',
  building: '#e2d3b3',
  buildingEdge: '#b49f7c',
  town: '#eadcc0',
};

export const HABITAT_LAYERS = {
  water: ['water', 'waterway'],
  wetland: ['landcover-wetland'],
  wood: ['landcover-wood'],
  green: ['landcover-grass', 'landcover-farmland', 'park', 'landuse-green', 'landcover-sand'],
  town: ['building', 'landuse-town'],
};

const OMT = 'openmaptiles';
const z = (stops: [number, number][], base = 1.5) =>
  ['interpolate', ['exponential', base], ['zoom'], ...stops.flat()] as unknown as number;

const notTunnel = ['!=', ['get', 'brunnel'], 'tunnel'];
const isLine = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false];

function road(id: string, classes: string[], casing: [number, number][], fill: [number, number][], minzoom = 0) {
  const filter = ['all', isLine, notTunnel, ['match', ['get', 'class'], classes, true, false]];
  return [
    {
      id: `${id}-casing`, type: 'line', source: OMT, 'source-layer': 'transportation', minzoom, filter,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': C.inkSoft, 'line-width': z(casing), 'line-blur': 0.4 },
    },
    {
      id, type: 'line', source: OMT, 'source-layer': 'transportation', minzoom, filter,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': C.road, 'line-width': z(fill) },
    },
  ];
}

export function journalStyle(): StyleSpecification {
  const layers: unknown[] = [
    { id: 'background', type: 'background', paint: { 'background-color': C.paper } },

    // --- land -------------------------------------------------------------
    {
      id: 'landuse-town', type: 'fill', source: OMT, 'source-layer': 'landuse',
      filter: ['match', ['get', 'class'], ['residential', 'commercial', 'retail', 'industrial', 'garages', 'railway', 'school', 'university', 'college', 'hospital', 'kindergarten', 'library', 'bus_station', 'neighbourhood', 'quarter', 'suburb'], true, false],
      paint: { 'fill-color': C.town, 'fill-opacity': 0.45 },
    },
    {
      id: 'landcover-farmland', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'farmland'],
      paint: { 'fill-color': C.farmland, 'fill-opacity': 0.8 },
    },
    {
      id: 'landcover-sand', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'sand'],
      paint: { 'fill-color': C.sand, 'fill-opacity': 0.9 },
    },
    {
      id: 'park', type: 'fill', source: OMT, 'source-layer': 'park',
      filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false],
      paint: { 'fill-color': C.park, 'fill-opacity': 0.75 },
    },
    {
      id: 'landuse-green', type: 'fill', source: OMT, 'source-layer': 'landuse',
      filter: ['match', ['get', 'class'], ['cemetery', 'pitch', 'playground', 'stadium', 'zoo', 'theme_park', 'track'], true, false],
      paint: { 'fill-color': C.grass, 'fill-opacity': 0.7 },
    },
    {
      id: 'landcover-grass', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'grass'],
      paint: { 'fill-color': C.grass, 'fill-opacity': 0.85 },
    },
    {
      id: 'landcover-grass-tufts', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'grass'],
      paint: { 'fill-pattern': 'tufts', 'fill-opacity': 0.55 },
    },
    {
      id: 'park-tufts', type: 'fill', source: OMT, 'source-layer': 'park',
      filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false],
      paint: { 'fill-pattern': 'tufts', 'fill-opacity': 0.4 },
    },
    {
      id: 'landcover-wetland', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wetland'],
      paint: { 'fill-color': C.wetland, 'fill-opacity': 0.9 },
    },
    {
      id: 'landcover-wetland-reeds', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wetland'],
      paint: { 'fill-pattern': 'reeds', 'fill-opacity': 0.6 },
    },
    {
      id: 'landcover-wood', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wood'],
      paint: { 'fill-color': C.wood, 'fill-opacity': 0.9 },
    },
    {
      id: 'landcover-wood-trees', type: 'fill', source: OMT, 'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wood'],
      paint: { 'fill-pattern': 'trees', 'fill-opacity': 0.75 },
    },

    // --- water ------------------------------------------------------------
    {
      id: 'waterway', type: 'line', source: OMT, 'source-layer': 'waterway', filter: notTunnel,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': C.waterEdge,
        'line-width': ['interpolate', ['linear'], ['zoom'], 14, ['match', ['get', 'class'], 'river', 3, 1.2], 19, ['match', ['get', 'class'], 'river', 14, 4]],
      },
    },
    {
      id: 'water', type: 'fill', source: OMT, 'source-layer': 'water', filter: notTunnel,
      paint: { 'fill-color': C.water },
    },
    {
      id: 'water-waves', type: 'fill', source: OMT, 'source-layer': 'water', filter: notTunnel,
      paint: { 'fill-pattern': 'waves', 'fill-opacity': 0.6 },
    },
    {
      id: 'water-edge', type: 'line', source: OMT, 'source-layer': 'water', filter: notTunnel,
      paint: { 'line-color': C.waterEdge, 'line-width': z([[14, 0.8], [19, 2]]), 'line-blur': 0.3 },
    },

    // --- buildings ----------------------------------------------------------
    {
      id: 'building', type: 'fill', source: OMT, 'source-layer': 'building', minzoom: 14,
      paint: { 'fill-color': C.building, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0.3, 16, 0.85] },
    },
    {
      id: 'building-edge', type: 'line', source: OMT, 'source-layer': 'building', minzoom: 15.5,
      paint: { 'line-color': C.buildingEdge, 'line-width': 0.8, 'line-opacity': 0.8 },
    },

    // --- paths & roads --------------------------------------------------------
    {
      id: 'path', type: 'line', source: OMT, 'source-layer': 'transportation', minzoom: 14,
      filter: ['all', isLine, notTunnel, ['match', ['get', 'class'], ['path', 'track'], true, false]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': C.inkSoft, 'line-width': z([[14, 0.8], [19, 2.6]]), 'line-dasharray': [2, 1.6] },
    },
    ...road('road-service', ['service'], [[14, 1.4], [19, 11]], [[14, 0.6], [19, 9]], 14),
    ...road('road-minor', ['minor'], [[14, 2.6], [19, 19]], [[14, 1.4], [19, 16]]),
    ...road('road-mid', ['secondary', 'tertiary'], [[14, 4], [19, 26]], [[14, 2.6], [19, 22]]),
    ...road('road-major', ['motorway', 'trunk', 'primary'], [[14, 5], [19, 32]], [[14, 3.4], [19, 28]]),
    {
      id: 'rail', type: 'line', source: OMT, 'source-layer': 'transportation',
      filter: ['all', isLine, notTunnel, ['match', ['get', 'class'], ['rail', 'transit'], true, false]],
      paint: { 'line-color': C.ink, 'line-width': z([[14, 0.8], [19, 2]]), 'line-dasharray': [5, 2] },
    },

    // --- labels -------------------------------------------------------------
    ...(['point', 'line'] as const).map((placement) => ({
      id: `water-name-${placement}`, type: 'symbol', source: OMT, 'source-layer': 'water_name',
      filter: ['match', ['geometry-type'], placement === 'line' ? ['LineString', 'MultiLineString'] : ['Point', 'MultiPoint'], true, false],
      layout: {
        'text-field': ['get', 'name'], 'text-font': ['Noto Sans Italic'], 'text-size': 13,
        'symbol-placement': placement, 'text-letter-spacing': 0.1,
      },
      paint: { 'text-color': '#4f6d76', 'text-halo-color': C.water, 'text-halo-width': 1.2 },
    })),
    {
      id: 'road-name', type: 'symbol', source: OMT, 'source-layer': 'transportation_name', minzoom: 15.5,
      filter: ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'minor', 'trunk'], true, false],
      layout: {
        'text-field': ['get', 'name'], 'text-font': ['Noto Sans Italic'], 'symbol-placement': 'line',
        'text-size': ['interpolate', ['linear'], ['zoom'], 15.5, 10, 19, 14],
      },
      paint: { 'text-color': C.ink, 'text-halo-color': C.road, 'text-halo-width': 1.4 },
    },
  ];

  return {
    version: 8,
    name: 'Underfoot field journal',
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      [OMT]: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
        attribution:
          '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>',
      },
    },
    layers: layers as StyleSpecification['layers'],
  };
}

// ---------------------------------------------------------------------------
// Little hand-drawn pattern tiles (trees in woods, tufts in grass, waves on water).

type Painter = (g: CanvasRenderingContext2D, s: number) => void;

const PATTERNS: Record<string, { size: number; paint: Painter }> = {
  trees: {
    size: 56,
    paint: (g) => {
      const tree = (x: number, y: number, h: number) => {
        g.beginPath();
        g.moveTo(x - h * 0.45, y);
        g.quadraticCurveTo(x - h * 0.5, y - h * 0.75, x, y - h);
        g.quadraticCurveTo(x + h * 0.5, y - h * 0.75, x + h * 0.45, y);
        g.closePath();
        g.fillStyle = 'rgba(96,120,64,0.55)';
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + h * 0.25);
        g.stroke();
      };
      tree(14, 22, 13);
      tree(42, 46, 11);
      tree(40, 15, 9);
      tree(15, 50, 8);
    },
  },
  tufts: {
    size: 48,
    paint: (g) => {
      const tuft = (x: number, y: number) => {
        g.beginPath();
        g.moveTo(x - 3, y - 4);
        g.lineTo(x - 1, y);
        g.moveTo(x, y - 5);
        g.lineTo(x, y);
        g.moveTo(x + 3, y - 4);
        g.lineTo(x + 1, y);
        g.stroke();
      };
      tuft(10, 14);
      tuft(34, 30);
      tuft(16, 42);
      tuft(40, 8);
    },
  },
  reeds: {
    size: 40,
    paint: (g) => {
      for (const [x, y] of [[8, 16], [26, 34], [30, 12]]) {
        g.beginPath();
        g.moveTo(x - 4, y);
        g.lineTo(x + 4, y);
        g.moveTo(x - 2, y);
        g.lineTo(x - 3, y - 7);
        g.moveTo(x + 1, y);
        g.lineTo(x + 2, y - 8);
        g.stroke();
      }
    },
  },
  waves: {
    size: 64,
    paint: (g) => {
      g.strokeStyle = 'rgba(70,104,114,0.55)';
      const wave = (x: number, y: number) => {
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 3, y - 3, x + 6, y);
        g.quadraticCurveTo(x + 9, y + 3, x + 12, y);
        g.stroke();
      };
      wave(8, 16);
      wave(38, 40);
      wave(14, 52);
    },
  },
};

/** Supplies pattern images on demand (the map's missing-image resolver). */
export function addPatternImage(map: MLMap, id: string): void {
  const p = PATTERNS[id];
  if (!p || map.hasImage(id)) return;
  const ratio = 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = p.size * ratio;
  const g = canvas.getContext('2d')!;
  g.scale(ratio, ratio);
  g.strokeStyle = 'rgba(80,62,40,0.6)';
  g.lineWidth = 1;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  p.paint(g, p.size);
  map.addImage(id, g.getImageData(0, 0, canvas.width, canvas.height), { pixelRatio: ratio });
}
