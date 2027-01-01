import { existsSync, readdirSync } from 'node:fs';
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
  valueNumeric?: number;
  currency?: string;
  composition?: string;
  obverse?: string;
  reverse?: string;
  /** Numista die axis: "coin" turns top-to-bottom, "medal" side-to-side. */
  orientation?: string;
  url?: string;
}

export interface CoinData {
  updated: string | null;
  stats: { entries: number; pieces: number; types: number; countries: number };
  coins: Coin[];
}

/** Banknotes, as catalogued by Numista. Coins, tokens and medals are everything else. */
export const isNote = (c: Coin) => c.category === 'banknote';

/**
 * A note's photo address carries a "#note" marker (browsers don't send it to Numista). It is how
 * global.css knows to draw a rounded rectangle instead of a coin's circle, and how Base.astro picks
 * the drawn note when a photo can't load, wherever the photo ends up, including in page scripts.
 */
const markNote = (c: Coin, url?: string) => (url && isNote(c) ? `${url}#note` : url);

/**
 * The owner's own photos, made by scripts/coin-photos.py and stored with the site. Where a coin has one,
 * it replaces Numista's photo of that side. File names: <coin id>-front.webp (obverse) or -back.webp
 * (reverse), each with a "-small" version for the cabinets.
 */
const OWN_DIR = 'public/coin-photos';
const ownFiles = new Set(existsSync(OWN_DIR) ? readdirSync(OWN_DIR) : []);
export const hasOwnPhotos = [...ownFiles].some((f) => f.endsWith('.webp'));
function ownPhoto(c: Coin, side: 'front' | 'back', size: '' | '-small' = '') {
  const file = `${c.id}-${side}${size}.webp`;
  return ownFiles.has(file) ? `/coin-photos/${file}` : undefined;
}

const raw = data as unknown as CoinData;
export const coinData: CoinData = {
  ...raw,
  coins: raw.coins.map((c) => ({
    ...c,
    obverse: markNote(c, ownPhoto(c, 'front', '-small') ?? c.obverse),
    reverse: markNote(c, ownPhoto(c, 'back', '-small') ?? c.reverse),
  })),
};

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

/** Which way the coin turns over: coin alignment flips top-to-bottom (X axis), everything else side-to-side. */
export function flipAxis(c: Coin): 'x' | 'y' {
  return c.orientation === 'coin' ? 'x' : 'y';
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
    obverseLarge: markNote(c, ownPhoto(c, 'front') ?? t.obverseLarge) ?? c.obverse,
    reverseLarge: markNote(c, ownPhoto(c, 'back') ?? t.reverseLarge) ?? c.reverse,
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

/**
 * The hall's shared pool of coin photos, so cabinets can pick a fresh 5 on every visit.
 * Each entry is [reverse, obverse or '', flip axis, delay], with the common Numista photo prefix
 * stripped to keep the page small. `index` maps a coin id to its place in the pool.
 */
export const PHOTO_PREFIX = 'https://en.numista.com/catalogue/photos/';
export function photoPool(coins: Coin[]) {
  const trim = (u?: string) => (u && u.startsWith(PHOTO_PREFIX) ? u.slice(PHOTO_PREFIX.length) : u ?? '');
  const index = new Map<number, number>();
  const pool: [string, string, 'x' | 'y', number][] = [];
  for (const c of coins) {
    const rev = c.reverse || c.obverse;
    if (!rev || index.has(c.id)) continue;
    index.set(c.id, pool.length);
    pool.push([trim(rev), c.reverse && c.obverse ? trim(c.obverse) : '', flipAxis(c), -((c.id * 7) % 16) * 0.5]);
  }
  return { pool, index };
}

// Face values. Numista gives a numeric value in the currency's main unit (10 Paise = 0.1);
// until that is in the data, a rough reading of the value text stands in.
const SUBUNITS: [RegExp, number][] = [
  [/\b(annas?)\b/i, 1 / 16],
  [/\b(jiao|dimes?)\b/i, 0.1],
  [/\b(fils|millimes?|mils?)\b/i, 0.001],
  [/\b(cents?|centimes?|centavos?|centesimi|centesimos?|céntimos?|paise|pice|pence|penny|pfennigs?|rappen|kopecks?|kopeks?|groszy?s?|sen|fen|agorot|öre|ore|penni[aä]?|satang|piastres?|halers?|haleru|stotinki|bani|lipa|kuruş|santims?|senti|sentimo|ban|qəpik|tyiyn|tiyin|chon|jun|kobo|thebe|ngwee|lisente|cents)\b/i, 0.01],
];
const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

export function faceValue(c: Coin): number {
  if (typeof c.valueNumeric === 'number') return c.valueNumeric;
  const text = (c.value ?? '').trim();
  const m = text.match(/^(\d[\d,.]*)?\s*([½¼¾⅓⅔⅛])?/);
  let n = (m?.[1] ? parseFloat(m[1].replace(/,/g, '')) : 0) + (m?.[2] ? FRACTIONS[m[2]] : 0);
  if (!m?.[1] && !m?.[2]) return Number.POSITIVE_INFINITY;
  for (const [re, f] of SUBUNITS) if (re.test(text)) { n *= f; break; }
  return n;
}

/** What a face-value group is called: the value text, e.g. "10 Paise". */
export const valueLabel = (c: Coin) => (c.value ?? '').trim() || 'Unknown value';
const yearNum = (c: Coin) => parseInt(String(c.year ?? ''), 10) || 9999;
const currencyOf = (c: Coin) => c.currency || c.issuer;

export interface ValueGroup {
  key: string;
  label: string;
  currency: string;
  coins: Coin[];
}

/**
 * Coins grouped by face value, smallest first. Different currencies are kept apart and
 * ordered by the first country (alphabetically) that uses them; within a group, by year.
 */
export function byFaceValue(coins: Coin[]): ValueGroup[] {
  const firstIssuer = new Map<string, string>();
  for (const c of coins) {
    const cur = currencyOf(c);
    const prev = firstIssuer.get(cur);
    if (!prev || c.issuer.localeCompare(prev) < 0) firstIssuer.set(cur, c.issuer);
  }
  const sorted = [...coins].sort((a, b) => {
    const ca = currencyOf(a), cb = currencyOf(b);
    return (
      firstIssuer.get(ca)!.localeCompare(firstIssuer.get(cb)!) || ca.localeCompare(cb) ||
      faceValue(a) - faceValue(b) || valueLabel(a).localeCompare(valueLabel(b)) ||
      yearNum(a) - yearNum(b) || (a.title ?? '').localeCompare(b.title ?? '')
    );
  });
  const groups: ValueGroup[] = [];
  for (const c of sorted) {
    const key = `${currencyOf(c)}|${valueLabel(c)}`;
    const last = groups[groups.length - 1];
    if (last?.key === key) last.coins.push(c);
    else groups.push({ key, label: valueLabel(c), currency: currencyOf(c), coins: [c] });
  }
  return groups;
}

/** Where a group's coins come from: the country if they share one, else the currency's short name. */
export function groupOrigin(g: ValueGroup) {
  const issuers = new Set(g.coins.map((c) => c.issuer));
  return issuers.size === 1 ? g.coins[0].issuer : g.currency.replace(/\s*\(.*\)\s*$/, '');
}
