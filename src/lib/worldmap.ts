// Builds the world map for the coins page at build time: SVG paths for every
// country, shaded by how many coins come from it. Nothing heavy ships to the browser.
import { feature } from 'topojson-client';
import { geoEqualEarth, geoPath, geoArea, geoCentroid } from 'd3-geo';
import world from 'world-atlas/countries-110m.json';
import worldDetailed from 'world-atlas/countries-50m.json';
import indiaBorders from '../data/india-borders.json';
import type { Coin } from './coins';

// Numista issuer names (year ranges stripped) that differ from the map's country names.
// Historical issuers are placed on the present-day country that covers their territory.
const ALIASES: Record<string, string> = {
  'Bosnia and Herzegovina': 'Bosnia and Herz.',
  'Cape Verde': 'Cabo Verde',
  Ceylon: 'Sri Lanka',
  "China, People's Republic of": 'China',
  'Chola dynasty': 'India',
  'Cook Islands': 'Cook Is.',
  'Czech Republic': 'Czechia',
  'Dominican Republic': 'Dominican Rep.',
  'French Polynesia': 'Fr. Polynesia',
  'Gambia, The': 'Gambia',
  'Germany, Federal Republic of': 'Germany',
  'Gwalior, Princely state of': 'India',
  'Hyderabad, Princely state of': 'India',
  'Indore, Princely state of': 'India',
  'India - British': 'India',
  'India, Portuguese': 'India',
  'Malaya and British Borneo': 'Malaysia',
  'North Macedonia': 'Macedonia',
  'North Yemen': 'Yemen',
  'Republic of the Congo (Léopoldville)': 'Dem. Rep. Congo',
  'Russian Federation': 'Russia',
  'South Vietnam': 'Vietnam',
  'Southern Rhodesia': 'Zimbabwe',
  'Soviet Union': 'Russia',
  'São Tomé and Príncipe': 'São Tomé and Principe',
  'United States': 'United States of America',
  'Vatican City': 'Vatican',
  'Western Sahara': 'W. Sahara',
  Yugoslavia: 'Serbia',
  Zaire: 'Dem. Rep. Congo',
};

// Friendlier display names for a few map labels.
const DISPLAY: Record<string, string> = {
  'United States of America': 'United States',
  'Bosnia and Herz.': 'Bosnia and Herzegovina',
  'Dem. Rep. Congo': 'DR Congo',
  'Dominican Rep.': 'Dominican Republic',
  'Fr. Polynesia': 'French Polynesia',
  'Cook Is.': 'Cook Islands',
  'W. Sahara': 'Western Sahara',
  Macedonia: 'North Macedonia',
};

const stripYears = (s: string) => s.replace(/\s*\(\d{3,4}\s*-\s*(\d{3,4}|date)\)\s*$/, '').trim();

export function regionFor(issuer: string, names: Set<string>): string | undefined {
  const base = stripYears(issuer);
  const name = ALIASES[base] ?? ALIASES[issuer] ?? base;
  return names.has(name) ? name : undefined;
}

export const displayName = (region: string) => DISPLAY[region] ?? region;

// India and its neighbours use borders that follow India's official map (scripts/india-map.mjs).
// Indian law requires that of any map of India, so don't go back to the world-atlas shapes for these.
const withIndiaBorders = (f: any) => {
  const coordinates = (indiaBorders as Record<string, number[][][][]>)[f.properties.name];
  return coordinates ? { ...f, geometry: { type: 'MultiPolygon', coordinates } } : f;
};

export function buildMap(coins: Coin[]) {
  // Coarse shapes keep the page light; the detailed set only supplies names and
  // positions for small countries that the coarse set leaves out.
  const coarse = (feature(world as any, (world as any).objects.countries) as any).features
    .filter((f: any) => f.properties.name !== 'Antarctica')
    .map(withIndiaBorders);
  const detailed = (feature(worldDetailed as any, (worldDetailed as any).objects.countries) as any).features
    .filter((f: any) => f.properties.name !== 'Antarctica');
  const features = coarse;
  const coarseNames = new Set<string>(coarse.map((f: any) => f.properties.name));
  const names = new Set<string>(detailed.map((f: any) => f.properties.name));

  const counts = new Map<string, number>();
  const unmapped = new Map<string, number>();
  const regionOf = new Map<string, string>();
  for (const c of coins) {
    const n = c.quantity || 1;
    const r = regionFor(c.issuer, names);
    if (r) {
      counts.set(r, (counts.get(r) ?? 0) + n);
      regionOf.set(c.issuer, r);
    } else {
      unmapped.set(c.issuer, (unmapped.get(c.issuer) ?? 0) + n);
    }
  }

  const width = 960;
  const height = 470;
  const projection = geoEqualEarth().fitExtent([[4, 4], [width - 4, height - 4]], { type: 'FeatureCollection', features } as any);
  const path = geoPath(projection).digits(0);

  // Finer steps where the shape has to be right.
  const finePath = geoPath(projection).digits(1);

  const level = (n: number) => (n >= 50 ? 4 : n >= 10 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0);
  const countries = features.map((f: any) => {
    const name: string = f.properties.name;
    const count = counts.get(name) ?? 0;
    return { name, label: displayName(name), count, level: level(count), d: (name in indiaBorders ? finePath : path)(f) ?? '' };
  });

  // Small countries vanish at this scale, so give the ones with coins a dot.
  const dots = detailed
    .filter((f: any) => counts.has(f.properties.name) && (!coarseNames.has(f.properties.name) || geoArea(f) < 0.0004))
    .map((f: any) => {
      const [x, y] = projection(geoCentroid(f)) ?? [0, 0];
      const name = f.properties.name;
      const count = counts.get(name)!;
      return { name, label: displayName(name), count, level: level(count), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    });

  return {
    width,
    height,
    countries,
    dots,
    regionOf,
    unmapped: [...unmapped].sort((a, b) => b[1] - a[1]),
    countriesWithCoins: counts.size,
  };
}
