// "Search around me": a live look at OpenStreetMap. Its tags are often wrong, so results are never mixed into the checked list.
import { milesBetween } from './nearby';
import { PLACES, type Spot } from './places';

export interface Found {
  id: string;
  name: string;
  what: string;
  hours?: string;
  spot: Spot;
  miles: number;
}

const SERVER = 'https://overpass-api.de/api/interpreter';
const RADIUS_M = 16_093; // 10 miles
const TIMEOUT_MS = 20_000;

const WHAT: Record<string, string> = {
  farm: 'Farm shop',
  butcher: 'Butcher',
  greengrocer: 'Produce shop',
  cheese: 'Cheese shop',
  dairy: 'Dairy shop',
  seafood: 'Fish shop',
  honey: 'Honey shop',
  marketplace: 'Market',
  health_food: 'Organic food shop',
  supermarket: 'Organic grocery',
};

/** About a mile: 0.015 degrees. The exact location never leaves the phone. */
export const blur = (s: Spot): Spot => ({ lat: Math.round(s.lat / 0.015) * 0.015, lon: Math.round(s.lon / 0.015) * 0.015 });

export function query(from: Spot): string {
  const b = blur(from);
  const at = `(around:${RADIUS_M},${b.lat.toFixed(3)},${b.lon.toFixed(3)})`;
  return (
    '[out:json][timeout:15];(' +
    `nwr${at}[name][shop~"^(farm|butcher|greengrocer|cheese|dairy|seafood|honey)$"];` +
    `nwr${at}[name][amenity=marketplace];` +
    // Most "health food" shops sell supplements, so those and supermarkets only count when tagged organic.
    `nwr${at}[name][shop~"^(health_food|supermarket)$"][organic~"^(yes|only)$"];` +
    ');out tags center 100;'
  );
}

interface Element {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: Spot;
  tags?: Record<string, string>;
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '');

// Town names and the like say nothing about which shop it is.
const VAGUE = new Set(['the', 'boca', 'delray', 'deerfield', 'parkland', 'honey', 'florida']);
const key = (s: string) => plain(s).split(' ').find((w) => w && !VAGUE.has(w));

/** Already on the checked list: the same main word within a mile. OpenStreetMap often keeps a shop's old address. */
const listed = (name: string, spot: Spot) => PLACES.some((p) => p.spot && milesBetween(p.spot, spot) < 1 && key(p.name) === key(name));

export function read(elements: Element[], from: Spot): Found[] {
  const seen = new Set<string>();
  return elements
    .flatMap((e) => {
      const lat = e.lat ?? e.center?.lat;
      const lon = e.lon ?? e.center?.lon;
      const name = e.tags?.name;
      if (lat === undefined || lon === undefined || !name) return [];
      const spot = { lat, lon };
      if (listed(name, spot)) return [];
      const what = WHAT[e.tags?.shop ?? ''] ?? WHAT[e.tags?.amenity ?? ''] ?? 'Shop';
      return [{ id: `${e.type}/${e.id}`, name, what, hours: e.tags?.opening_hours, spot, miles: milesBetween(from, spot) }];
    })
    .sort((a, b) => a.miles - b.miles)
    .filter((f) => {
      const twin = `${plain(f.name)}@${f.spot.lat.toFixed(2)},${f.spot.lon.toFixed(2)}`;
      return !seen.has(twin) && seen.add(twin);
    });
}

export async function searchAround(from: Spot): Promise<Found[]> {
  const res = await fetch(SERVER, { method: 'POST', body: new URLSearchParams({ data: query(from) }), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  const data = (await res.json()) as { elements?: Element[]; remark?: string };
  // Overpass answers 200 with a remark when it ran out of time, so an empty list would be a lie.
  if (!Array.isArray(data.elements) || data.remark) throw new Error(data.remark ?? 'Search failed');
  return read(data.elements, from);
}
