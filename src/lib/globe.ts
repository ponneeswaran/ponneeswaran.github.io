// Land for the home page visitor globe, worked out at build time: an even grid of dots
// over the land (about every 2°), sent to the browser as a short list of numbers.
// The browser only spins the dots; no map library ships to the page.
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
import land110 from 'world-atlas/land-110m.json';

const STEP = 2; // degrees between rows; columns widen toward the equator to keep spacing even

// Encoded row by row to keep the page small: [lat, columns, count, ...column indexes, lat, ...].
// The browser turns column i back into longitude -180 + (i + 0.5) * 360 / columns.
export function landDots(): number[] {
  const topo = land110 as any;
  const land = feature(topo, topo.objects.land) as any;
  const out: number[] = [];
  for (let lat = -58; lat <= 84; lat += STEP) {
    const n = Math.max(1, Math.round((360 / STEP) * Math.cos((lat * Math.PI) / 180)));
    const hits: number[] = [];
    for (let i = 0; i < n; i++) {
      if (geoContains(land, [-180 + (i + 0.5) * (360 / n), lat])) hits.push(i);
    }
    if (hits.length) out.push(lat, n, hits.length, ...hits);
  }
  return out;
}
