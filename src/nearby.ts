import { statusOf, type Status } from './hours';
import type { Kind, Place, Spot } from './places';

/** City center. Used until a location is shared, so no personal spot sits in the public code. */
export const CENTRAL_BOCA: Spot = { lat: 26.3587, lon: -80.0831 };

export interface Row {
  place: Place;
  miles: number;
  status: Status;
}

/** Straight-line miles. */
export function milesBetween(a: Spot, b: Spot): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

export const milesText = (miles: number): string => (miles < 99.5 ? miles.toFixed(1) : Math.round(miles).toLocaleString('en-US'));

const has = (p: Place, kind: Kind | 'All') => kind === 'All' || p.sells.some((g) => g.kind === kind);

/** Places you can visit, nearest first. */
export function nearest(places: Place[], from: Spot, now: Date, kind: Kind | 'All' = 'All'): Row[] {
  return places
    .flatMap((place) => (place.spot && has(place, kind) ? [{ place, miles: milesBetween(from, place.spot), status: statusOf(place.hours, now) }] : []))
    .sort((a, b) => a.miles - b.miles);
}

export const deliveries = (places: Place[], kind: Kind | 'All' = 'All'): Place[] => places.filter((p) => p.type === 'delivery' && has(p, kind));

const MARKET_REACH = 10;

/**
 * The one suggestion on top. `rows` must be nearest first.
 * 1. A market that's on now within 10 miles, because it only runs a few hours a week.
 * 2. The nearest place that's open.
 * 3. Whatever opens next.
 * Places that are only open on a condition (call first, no rain) come after the sure ones.
 */
export function suggest(rows: Row[]): { row: Row; why: 'market' | 'open' | 'next' } | undefined {
  const open = rows.filter((r) => r.status.kind === 'open');
  const market = open.find((r) => r.place.type === 'market' && r.miles <= MARKET_REACH);
  if (market) return { row: market, why: 'market' };
  const shop = open.find((r) => !r.place.onlyIf) ?? open[0];
  if (shop) return { row: shop, why: 'open' };
  let best: { row: Row; at: number } | undefined;
  for (const row of rows) {
    if (row.status.kind !== 'closed' && row.status.kind !== 'holiday') continue;
    const n = row.status.next;
    if (n && (!best || n.day * 1440 + n.minutes < best.at)) best = { row, at: n.day * 1440 + n.minutes };
  }
  return best && { row: best.row, why: 'next' };
}

/** Opens Apple Maps on the iPhone. Uses the street address so Maps shows the right door, or the exact spot for a corner. */
export function directions(p: { address?: string; spot?: Spot }): string {
  const corner = !p.address || !/^\d/.test(p.address);
  const to = corner && p.spot ? `${p.spot.lat},${p.spot.lon}` : p.address!;
  return `https://maps.apple.com/?daddr=${encodeURIComponent(to)}`;
}
