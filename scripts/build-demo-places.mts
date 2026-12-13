// One-off: picks the fewest real UK postcodes so that any UK postcode is within 10 miles of one of them,
// and writes them to scripts/demo-places.json for seed-production.mts. Uses postcodes.io only.
//
//   node scripts/build-demo-places.mts
//
// How: collect every postcode district (outcode) centroid, greedily cover them within 8 miles,
// then test against random real postcodes and add any that are still more than 10 miles away.
import { writeFileSync } from "node:fs";
import { distanceMiles } from "../src/lib/geo.ts";

type Pt = { lat: number; lng: number };
type Place = Pt & { postcode: string; town: string };
const API = "https://api.postcodes.io";
const UK = new Set(["England", "Scotland", "Wales", "Northern Ireland"]);

async function get(path: string) {
  for (let i = 0; ; i++) {
    const res = await fetch(API + path);
    if (res.ok) return (await res.json()).result;
    if (res.status === 404 || i === 4) return null;
    await new Promise((r) => setTimeout(r, 500 * (i + 1)));
  }
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>) {
  const out: R[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i]); } }));
  return out;
}

// 1. Every outcode centroid: reverse-geocode a 25 km grid over the UK with a 25 km search radius.
const grid: Pt[] = [];
for (let lat = 49.9; lat <= 60.9; lat += 0.225)
  for (let lng = -8.3; lng <= 1.9; lng += 25 / (111 * Math.cos((lat * Math.PI) / 180))) grid.push({ lat, lng });
const outcodes = new Map<string, Pt & { town: string }>();
await pool(grid, 8, async (p) => {
  for (const o of (await get(`/outcodes?lat=${p.lat}&lon=${p.lng}&radius=25000&limit=100`)) ?? [])
    if (o.country?.some((c: string) => UK.has(c)) && o.latitude != null)
      outcodes.set(o.outcode, { lat: o.latitude, lng: o.longitude, town: o.admin_district?.[0] ?? o.outcode });
});
console.log(`${grid.length} grid points, ${outcodes.size} outcodes`);

// 2. Greedy cover: keep picking the centroid that covers the most still-uncovered centroids within 8 miles.
const targets = [...outcodes.values()];
const near = targets.map((a) => targets.flatMap((b, j) => (distanceMiles(a, b) <= 8 ? [j] : [])));
const covered = new Set<number>();
const centres: (Pt & { town: string })[] = [];
while (covered.size < targets.length) {
  let best = -1, bestGain = -1;
  near.forEach((js, i) => { const gain = js.filter((j) => !covered.has(j)).length; if (gain > bestGain) { best = i; bestGain = gain; } });
  centres.push(targets[best]);
  near[best].forEach((j) => covered.add(j));
}
console.log(`${centres.length} centres after greedy cover`);

// 3. Snap each centre to its nearest real postcode.
const places: Place[] = [];
await pool(centres, 8, async (c) => {
  const pc = (await get(`/postcodes?lat=${c.lat}&lon=${c.lng}&limit=1&widesearch=true`))?.[0];
  if (pc) places.push({ postcode: pc.postcode, town: pc.admin_district ?? c.town, lat: pc.latitude, lng: pc.longitude });
});

// 4. Check two random real postcodes in every outcode (so sparse rural areas get tested too);
//    any more than 10 miles from every place becomes a place itself. Repeat until a pass finds none.
const nearest = (p: Pt) => Math.min(...places.map((q) => distanceMiles(p, q)));
const codes = [...outcodes.keys()];
for (let round = 1; round <= 12; round++) {
  const sample = (await pool([...codes, ...codes], 8, (c) => get(`/random/postcodes?outcode=${c}`))).filter((p) => p && UK.has(p.country));
  let misses = 0;
  for (const m of sample)
    if (nearest({ lat: m.latitude, lng: m.longitude }) > 10) {
      misses++;
      places.push({ postcode: m.postcode, town: m.admin_district ?? m.postcode, lat: m.latitude, lng: m.longitude });
    }
  console.log(`round ${round}: ${sample.length - misses}/${sample.length} sampled postcodes within 10 miles`);
  if (!misses) break;
}

places.sort((a, b) => b.lat - a.lat);
writeFileSync(new URL("./demo-places.json", import.meta.url), JSON.stringify(places, null, 1) + "\n");
console.log(`wrote ${places.length} places`);
