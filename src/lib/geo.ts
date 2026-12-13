import type { Place } from "./types";

/** UK postcode → coordinates via postcodes.io (free, no key). Returns null if the postcode doesn't exist. */
export async function lookupPostcode(input: string): Promise<Place | null> {
  const pc = input.trim().toUpperCase();
  if (!pc) return null;
  const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(pc)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Postcode lookup failed (${res.status})`);
  const { result } = await res.json();
  return { postcode: result.postcode, lat: result.latitude, lng: result.longitude };
}

/** Like lookupPostcode, but also takes just the first half (e.g. "E1"), for the user's home area. */
export async function lookupArea(input: string): Promise<Place | null> {
  const full = await lookupPostcode(input);
  if (full) return full;
  const code = input.trim().toUpperCase();
  if (!/^[A-Z]{1,2}\d[A-Z\d]?$/.test(code)) return null;
  const res = await fetch(`https://api.postcodes.io/outcodes/${code}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Postcode lookup failed (${res.status})`);
  const { result } = await res.json();
  return { postcode: result.outcode, lat: result.latitude, lng: result.longitude };
}

/** Straight-line distance in miles (haversine). */
export function distanceMiles(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}
