// Writes src/data/india-borders.json: India as India's own government draws it (all of Jammu & Kashmir
// and Ladakh, including Gilgit-Baltistan and Aksai Chin, and Arunachal Pradesh), with that land taken out
// of its neighbours. Indian law requires maps of India to match the Survey of India's, and the
// world-atlas shapes don't. Not part of the build: run it by hand only if the map data changes.
//
//   npm install --no-save polygon-clipping topojson-server topojson-simplify
//   node scripts/india-map.mjs ne_10m_admin_0_countries_ind.geojson
//
// The input is Natural Earth's public domain "India point of view" file:
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(process.env.TOOLS ?? import.meta.url);
const local = createRequire(import.meta.url);
const clip = require('polygon-clipping');
const { topology } = require('topojson-server');
const { presimplify, simplify } = require('topojson-simplify');
const { feature } = local('topojson-client');
const world = local('world-atlas/countries-110m.json');

const source = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const india = source.features.find((f) => f.properties.NAME === 'India');
const topo = simplify(presimplify(topology({ india })), 0.02);
const rings = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
// Drop islets that simplify down to nothing.
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0) / 2);
const shape = clip.union(rings(feature(topo, topo.objects.india).geometry).map((p) => [p[0]]).filter((p) => area(p[0]) > 0.02));

// d3 wants outer rings clockwise and holes the other way; polygon-clipping returns the opposite.
const tidy = (polys) => polys.filter((p) => area(p[0]) > 0.02).map((p) => p.map((r) => r.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]).reverse()));
const out = { India: tidy(shape) };
const atlas = feature(world, world.objects.countries).features;
for (const name of ['Pakistan', 'China', 'Bhutan', 'Nepal', 'Bangladesh', 'Myanmar']) {
  const f = atlas.find((x) => x.properties.name === name);
  out[name] = tidy(clip.difference(rings(f.geometry), shape));
}
writeFileSync(new URL('../src/data/india-borders.json', import.meta.url), JSON.stringify(out) + '\n');
