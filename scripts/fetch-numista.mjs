// Fetches the public parts of the Numista collection into data/coins.json.
// Runs in GitHub Actions with the NUMISTA_API_KEY secret. Private fields
// (prices, comments, storage, acquisition details) are never written out.
//
// Catalogue details for each coin type (photos, value, composition) are cached
// in data/numista-types.json, so a daily run only spends API calls on new types.

import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://api.numista.com/v3';
const KEY = process.env.NUMISTA_API_KEY;
const MAX_NEW_TYPES = Number(process.env.NUMISTA_MAX_NEW_TYPES ?? 800);
const COINS_FILE = new URL('../data/coins.json', import.meta.url);
const TYPES_FILE = new URL('../data/numista-types.json', import.meta.url);

if (!KEY) {
  console.error('NUMISTA_API_KEY is not set.');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, token) {
  const headers = { 'Numista-API-Key': KEY, Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { headers });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${path.split('?')[0]}: ${(await res.text()).slice(0, 300)}`);
  }
  return res.json();
}

async function readJson(url, fallback) {
  try {
    return JSON.parse(await readFile(url, 'utf8'));
  } catch {
    return fallback;
  }
}

const describe = (obj) =>
  obj && typeof obj === 'object'
    ? Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v]))
    : typeof obj;

// 1. Token for our own account. The response also tells us our user id.
// When the month's free API quota is spent, Numista answers 429 even here.
// Keep the current snapshot and finish quietly instead of failing every day.
let auth;
try {
  auth = await api('/oauth_token?grant_type=client_credentials&scope=view_collection');
} catch (err) {
  if (String(err.message).startsWith('429')) {
    console.log(`::warning::Numista API quota is used up for this month; keeping the current data. (${err.message})`);
    process.exit(0);
  }
  throw err;
}
const userId = auth.user_id;
console.log(`Authenticated as Numista user ${userId}.`);

// 2. The collection itself.
const collection = await api(`/users/${userId}/collected_items?lang=en`, auth.access_token);
const items = collection.items ?? [];
console.log(`Collection: ${items.length} entries. Top-level keys:`, describe(collection));
if (items[0]) {
  console.log('Entry keys:', describe(items[0]));
  console.log('Collection keys:', describe(items[0].collection));
  const names = new Map();
  for (const i of items) names.set(i.collection?.name ?? '(none)', (names.get(i.collection?.name ?? '(none)') ?? 0) + 1);
  console.log('Collections:', Object.fromEntries(names));
  console.log('Type keys:', describe(items[0].type));
  console.log('Issue keys:', describe(items[0].issue));
}

// 3. Catalogue details for types we haven't cached yet.
const types = await readJson(TYPES_FILE, {});
// Types cached before face values / orientation were stored are fetched once more (one-off, ~700 calls).
const missing = [...new Set(items.map((i) => i.type?.id).filter(Boolean))]
  .filter((id) => !types[id] || !('currency' in types[id]) || !('orientation' in types[id]));
const batch = missing.slice(0, MAX_NEW_TYPES);
console.log(`Types: ${missing.length} not cached, fetching ${batch.length} this run.`);

let logged = false;
for (const id of batch) {
  try {
    const t = await api(`/types/${id}?lang=en`);
    if (!logged) {
      console.log('Type detail keys:', describe(t));
      console.log('Value keys:', describe(t.value), 'Currency keys:', describe(t.value?.currency));
      logged = true;
    }
    types[id] = {
      title: t.title,
      url: t.url,
      category: t.category,
      issuer: t.issuer?.name,
      issuerCode: t.issuer?.code,
      minYear: t.min_year,
      maxYear: t.max_year,
      value: t.value?.text?.trim(),
      valueNumeric: t.value?.numeric_value ?? null,
      currency: t.value?.currency?.full_name ?? t.value?.currency?.name ?? null,
      composition: t.composition?.text,
      weight: t.weight,
      size: t.size,
      obverse: t.obverse?.thumbnail,
      obverseLarge: t.obverse?.picture,
      reverse: t.reverse?.thumbnail,
      reverseLarge: t.reverse?.picture,
      // "coin" (↑↓, turns top-to-bottom), "medal" (↑↑, turns side-to-side), "variable", ...
      orientation: t.orientation ?? null,
    };
  } catch (err) {
    console.warn(`Skipping type ${id}: ${err.message}`);
  }
  await sleep(250);
}

// 4. Public, per-entry data for the site.
const issueYear = (issue) => {
  if (!issue) return undefined;
  if (issue.gregorian_year) return issue.gregorian_year;
  if (issue.year) return issue.year;
  if (issue.min_year && issue.max_year) return issue.min_year === issue.max_year ? issue.min_year : `${issue.min_year}–${issue.max_year}`;
  return undefined;
};

const coins = items.map((i) => {
  const t = types[i.type?.id] ?? {};
  return {
    id: i.id,
    typeId: i.type?.id,
    title: i.type?.title ?? t.title,
    category: i.type?.category ?? t.category,
    issuer: i.type?.issuer?.name ?? t.issuer ?? 'Unknown',
    issuerCode: i.type?.issuer?.code ?? t.issuerCode,
    year: issueYear(i.issue),
    quantity: i.quantity ?? 1,
    grade: i.grade,
    collection: i.collection?.name?.trim(),
    value: t.value?.trim(),
    valueNumeric: t.valueNumeric ?? undefined,
    currency: t.currency ?? undefined,
    composition: t.composition,
    obverse: t.obverse,
    reverse: t.reverse,
    orientation: t.orientation ?? undefined,
    url: t.url ?? (i.type?.id ? `https://en.numista.com/catalogue/pieces${i.type.id}.html` : undefined),
  };
});

const orientations = {};
for (const c of coins) orientations[c.orientation ?? 'unknown'] = (orientations[c.orientation ?? 'unknown'] ?? 0) + 1;
console.log('Orientations:', orientations);

const out = {
  updated: new Date().toISOString(),
  userId,
  stats: {
    entries: coins.length,
    pieces: coins.reduce((n, c) => n + (c.quantity || 1), 0),
    types: new Set(coins.map((c) => c.typeId)).size,
    countries: new Set(coins.map((c) => c.issuer)).size,
  },
  coins,
};

await writeFile(TYPES_FILE, JSON.stringify(types, null, 1) + '\n');
await writeFile(COINS_FILE, JSON.stringify(out, null, 1) + '\n');
console.log('Stats:', out.stats, `Types cached: ${Object.keys(types).length}.`);
