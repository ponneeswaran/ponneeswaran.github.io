// Cloudflare's location for one city can shift slightly between visits, and the rounded
// coordinates then land on two neighbouring rows (Mumbai at 19.0 and at 19.1). Rows with the
// same city name that are close together are the same place. The distance check keeps apart
// cities that only share a name, such as the many Springfields in the US.
// Used by both the counter (worker/index.ts) and the globe (VisitorGlobe.astro).
export type Spot = { lat: number; lon: number; city: string | null; country: string | null };

const NEAR = 0.5; // degrees, about 50 km

export const samePlace = (a: Spot, b: Spot) =>
  (a.lat === b.lat && a.lon === b.lon) ||
  (!!a.city && a.city === b.city && a.country === b.country &&
    Math.abs(a.lat - b.lat) <= NEAR && Math.abs(a.lon - b.lon) <= NEAR);
