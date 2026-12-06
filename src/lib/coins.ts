import data from '../../data/coins.json';
import types from '../../data/numista-types.json';

export interface Coin {
  id: number;
  typeId?: number;
  title?: string;
  category?: string;
  issuer: string;
  issuerCode?: string;
  year?: number | string;
  quantity: number;
  grade?: string;
  collection?: string;
  value?: string;
  composition?: string;
  obverse?: string;
  reverse?: string;
  url?: string;
}

export interface CoinData {
  updated: string | null;
  stats: { entries: number; pieces: number; types: number; countries: number };
  coins: Coin[];
}

export const coinData = data as unknown as CoinData;

export const gradeLabels: Record<string, string> = {
  g: 'Good',
  vg: 'Very good',
  f: 'Fine',
  vf: 'Very fine',
  xf: 'Extremely fine',
  au: 'About uncirculated',
  unc: 'Uncirculated',
};

/** Countries (issuers) with how many entries each, most first. */
export function countries(coins: Coin[]) {
  const counts = new Map<string, number>();
  for (const c of coins) counts.set(c.issuer, (counts.get(c.issuer) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Collections (Numista folders/themes) with how many entries each, most first. */
export function collections(coins: Coin[]) {
  const counts = new Map<string, number>();
  for (const c of coins) if (c.collection) counts.set(c.collection, (counts.get(c.collection) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** The side to show first: the reverse, where the design usually is. */
export function face(c: Coin) {
  return c.reverse || c.obverse;
}

/** A small set of coins with photos, rotating each day so the home page changes. */
export function featured(coins: Coin[], n = 4) {
  const withPhotos = coins.filter((c) => face(c));
  if (withPhotos.length <= n) return withPhotos;
  const day = Math.floor(Date.now() / 86_400_000);
  const step = Math.max(1, Math.floor(withPhotos.length / n));
  return Array.from({ length: n }, (_, i) => withPhotos[(day * 7 + i * step) % withPhotos.length]);
}


const typeCache = types as Record<string, { obverseLarge?: string; reverseLarge?: string; weight?: number; size?: number }>;

/** Large photos and physical details come from the cached catalogue, so no extra API calls. */
export function details(c: Coin) {
  const t = (c.typeId && typeCache[String(c.typeId)]) || {};
  return {
    obverseLarge: t.obverseLarge ?? c.obverse,
    reverseLarge: t.reverseLarge ?? c.reverse,
    weight: t.weight,
    size: t.size,
  };
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'collection';

export interface Cabinet {
  name: string;
  slug: string;
  coins: Coin[];
  pieces: number;
  countries: number;
}

/** One cabinet per Numista collection, biggest first, with coins ordered by country then year. */
export function cabinets(coins: Coin[]): Cabinet[] {
  const groups = new Map<string, Coin[]>();
  for (const c of coins) {
    const name = c.collection || 'Uncategorised';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(c);
  }
  const used = new Set<string>();
  return [...groups]
    .map(([name, list]) => {
      let slug = slugify(name);
      while (used.has(slug)) slug += '-2';
      used.add(slug);
      const sorted = [...list].sort(
        (a, b) => a.issuer.localeCompare(b.issuer) || String(a.year ?? '').localeCompare(String(b.year ?? '')),
      );
      return {
        name,
        slug,
        coins: sorted,
        pieces: list.reduce((n, c) => n + (c.quantity || 1), 0),
        countries: new Set(list.map((c) => c.issuer)).size,
      };
    })
    .sort((a, b) => b.coins.length - a.coins.length || a.name.localeCompare(b.name));
}

/** A few coins with photos to show through a cabinet's glass, spread across the cabinet. */
export function preview(list: Coin[], n = 5) {
  const withPhotos = list.filter((c) => face(c));
  if (withPhotos.length <= n) return withPhotos;
  const step = withPhotos.length / n;
  return Array.from({ length: n }, (_, i) => withPhotos[Math.floor(i * step)]);
}
