// Cloudflare Worker for the site. It serves the built site (./dist) as before, plus a tiny
// visitor counter for the globe on the home page:
//
//   POST /api/visit     count one visit at the visitor's rough location (city level)
//   GET  /api/visitors  the counts per place, for drawing the globe, plus the bot total
//   GET, POST /api/post views and thumbs up/down for a blog post (worker/posts.ts)
//
// Visits that look automated (worker/bots.ts) don't touch the places. They only add to one
// overall bot total.
//
// Privacy: the location comes from Cloudflare's own geo lookup (request.cf). The Worker never
// stores IP addresses, user agents, cookies or one row per visit. Coordinates are rounded to
// 0.1° (about 10 km) and only a running count per rounded place is kept, in D1.
//
// The live site (ponnesh.velagam.co.in) is on GitHub Pages, so it calls this Worker cross-origin
// on workers.dev.
// Branch previews call their own copy on the same origin and write to a separate preview DB.

import { isBot } from './bots';
import { post } from './posts';
import { samePlace } from '../src/lib/same-place';

// Just the bits of the Workers types this file uses, so it needs no extra packages.
interface D1Stmt {
  bind(...values: unknown[]): D1Stmt;
  run(): Promise<unknown>;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(column: string): Promise<T | null>;
}
export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB: { prepare(sql: string): D1Stmt };
}
type CfInfo = {
  latitude?: string; longitude?: string; city?: string; country?: string;
  asn?: number; asOrganization?: string;
};
type Row = { lat: number; lon: number; city: string | null; country: string | null; visits: number };

// Sites allowed to count visits. Anything else (curl, other sites) gets a 403.
// ponneeswaran.github.io now redirects to ponnesh.velagam.co.in, but stays listed in case a page
// was already open there.
const ALLOWED = [
  /^https:\/\/ponnesh\.velagam\.co\.in$/,
  /^https:\/\/ponneeswaran\.github\.io$/,
  /^https:\/\/([a-z0-9-]+\.)?pnatara8\.workers\.dev$/,
];

const allowedOrigin = (req: Request) => {
  const o = req.headers.get('Origin');
  return o && ALLOWED.some((r) => r.test(o)) ? o : null;
};

const json = (body: unknown, init: ResponseInit & { origin?: string | null; maxAge?: number } = {}) => {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', init.maxAge ? `public, max-age=${init.maxAge}` : 'no-store');
  headers.set('Access-Control-Allow-Origin', init.origin ?? '*');
  headers.set('Vary', 'Origin');
  return new Response(JSON.stringify(body), { status: init.status ?? 200, headers });
};

const round1 = (n: number) => Math.round(n * 10) / 10;

// Short in-memory cache so a busy home page doesn't read the whole table on every view.
// (The Cache API does nothing on workers.dev, so this is per isolate.)
let cached: { at: number; body: unknown } | null = null;
const CACHE_MS = 60_000;

async function visit(req: Request, env: Env) {
  const origin = allowedOrigin(req);
  if (!origin) return json({ error: 'forbidden' }, { status: 403 });
  const cf = (req as Request & { cf?: CfInfo }).cf;
  if (isBot(req.headers.get('User-Agent'), cf?.asn, cf?.asOrganization)) {
    await env.DB.prepare(
      'INSERT INTO bots (id, visits) VALUES (1, 1) ON CONFLICT (id) DO UPDATE SET visits = visits + 1',
    ).run();
    return json({ counted: false }, { origin });
  }
  const lat = Number(cf?.latitude);
  const lon = Number(cf?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return json({ counted: false }, { origin });
  }
  const place = {
    lat: round1(lat),
    lon: round1(lon),
    city: cf?.city?.slice(0, 80) ?? null,
    country: cf?.country?.slice(0, 2) ?? null,
  };
  const today = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(
    `INSERT INTO places (lat, lon, city, country, visits, first_seen, last_seen)
     VALUES (?1, ?2, ?3, ?4, 1, ?5, ?5)
     ON CONFLICT (lat, lon) DO UPDATE SET
       visits = visits + 1, last_seen = ?5,
       city = COALESCE(places.city, excluded.city), country = COALESCE(places.country, excluded.country)`,
  ).bind(place.lat, place.lon, place.city, place.country, today).run();
  cached = null;
  // Tell the page where "you" are (the same rounded place that was stored), so it can mark it.
  return json({ counted: true, you: place }, { origin });
}

// Adds up rows that are the same city. Rows come busiest first, so the busiest one sets the dot.
function mergePlaces(rows: Row[]) {
  const merged: Row[] = [];
  for (const row of rows) {
    const same = merged.find((m) => samePlace(m, row));
    if (same) same.visits += row.visits;
    else merged.push({ ...row });
  }
  return merged.sort((a, b) => b.visits - a.visits);
}

async function blogPost(req: Request, env: Env) {
  const origin = allowedOrigin(req);
  if (req.method === 'POST' && !origin) return json({ error: 'forbidden' }, { status: 403 });
  const agent = req.headers.get('User-Agent');
  const cf = (req as Request & { cf?: CfInfo }).cf;
  const totals = await post(req, env, {
    views: !isBot(agent, cf?.asn, cf?.asOrganization),
    // Pressing a button is a person's act, so a vote from an office VPN in a data center counts.
    votes: !isBot(agent),
  });
  return totals ? json(totals, { origin }) : json({ error: 'bad request' }, { status: 400, origin });
}

async function visitors(env: Env) {
  if (!cached || Date.now() - cached.at > CACHE_MS) {
    const { results } = await env.DB.prepare(
      'SELECT lat, lon, city, country, visits FROM places ORDER BY visits DESC LIMIT 2000',
    ).all<Row>();
    const since = await env.DB.prepare('SELECT MIN(first_seen) AS since FROM places').first<string>('since');
    const bots = await env.DB.prepare('SELECT visits FROM bots').first<number>('visits');
    cached = {
      at: Date.now(),
      body: {
        since,
        bots: bots ?? 0,
        // Compact rows: [lat, lon, visits, city, country]
        places: mergePlaces(results).map((r) => [r.lat, r.lon, r.visits, r.city ?? '', r.country ?? '']),
      },
    };
  }
  return json(cached.body, { maxAge: 300 });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        if (req.method === 'OPTIONS') {
          return new Response(null, {
            status: 204,
            headers: {
              'Access-Control-Allow-Origin': allowedOrigin(req) ?? 'null',
              'Access-Control-Allow-Methods': 'GET, POST',
              'Access-Control-Max-Age': '86400',
            },
          });
        }
        if (url.pathname === '/api/visit' && req.method === 'POST') return await visit(req, env);
        if (url.pathname === '/api/visitors' && req.method === 'GET') return await visitors(env);
        if (url.pathname === '/api/post' && (req.method === 'GET' || req.method === 'POST')) return await blogPost(req, env);
        return json({ error: 'not found' }, { status: 404 });
      } catch (err) {
        console.error(err);
        return json({ error: 'unavailable' }, { status: 503, origin: allowedOrigin(req) });
      }
    }
    return env.ASSETS.fetch(req);
  },
};
