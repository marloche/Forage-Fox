import { describe, expect, it } from 'vitest';
import { CENTRAL_BOCA, deliveries, directions, milesBetween, nearest, suggest } from './nearby';
import { PLACES, type Place } from './places';

const WEST = { lat: 26.3464, lon: -80.1564 };
const SUNDAY = new Date('2027-01-03T10:12:00-05:00');
const ids = (rows: { place: Place }[]) => rows.map((r) => r.place.id);

describe('distance', () => {
  it('measures known distances', () => {
    expect(milesBetween({ lat: 0, lon: 0 }, { lat: 1, lon: 0 })).toBeCloseTo(69.09, 1);
    expect(milesBetween(CENTRAL_BOCA, CENTRAL_BOCA)).toBe(0);
  });
  it('sorts nearest first from any starting point', () => {
    for (const from of [CENTRAL_BOCA, WEST, { lat: 26.53, lon: -80.09 }]) {
      const miles = nearest(PLACES, from, SUNDAY).map((r) => r.miles);
      expect(miles).toEqual([...miles].sort((a, b) => a - b));
    }
    expect(ids(nearest(PLACES, CENTRAL_BOCA, SUNDAY)).slice(0, 4)).toEqual(['beauregards', 'boca-green-market', 'whole-foods-boca', 'boca-farmers-market']);
    expect(ids(nearest(PLACES, WEST, SUNDAY)).slice(0, 3).sort()).toEqual(['easy-meats', 'sprouts-hillsboro', 'wild-fork-boca']);
  });
  it('filters by food and keeps deliveries apart', () => {
    const honey = nearest(PLACES, CENTRAL_BOCA, SUNDAY, 'Honey');
    expect(honey.length).toBeGreaterThan(3);
    expect(honey.every((r) => r.place.sells.some((g) => g.kind === 'Honey'))).toBe(true);
    expect(ids(nearest(PLACES, CENTRAL_BOCA, SUNDAY))).not.toContain('florida-based');
    expect(deliveries(PLACES).map((p) => p.id)).toEqual(['florida-based']);
    expect(deliveries(PLACES, 'Honey')).toEqual([]);
  });
});

describe('the suggestion', () => {
  const from = (spot: typeof WEST, iso: string, kind?: 'Honey') => {
    const s = suggest(nearest(PLACES, spot, new Date(iso), kind));
    return s && [s.row.place.id, s.why];
  };
  it('puts a market that is on now ahead of a closer shop', () => {
    expect(from(WEST, '2027-01-03T10:12:00-05:00')).toEqual(['boca-farmers-market', 'market']);
  });
  it('only does that within 10 miles', () => {
    expect(from({ lat: 26.6, lon: -80.09 }, '2027-01-03T10:12:00-05:00')?.[1]).toBe('open');
  });
  it('picks the nearest open shop when no market is on', () => {
    expect(from(CENTRAL_BOCA, '2027-01-06T12:00:00-05:00')).toEqual(['beauregards', 'open']);
  });
  it('picks what opens next when everything is closed', () => {
    expect(from(CENTRAL_BOCA, '2027-01-06T03:00:00-05:00')).toEqual(['sprouts-deerfield', 'next']);
  });
  it('looks past a holiday', () => {
    expect(from(CENTRAL_BOCA, '2027-01-01T12:00:00-05:00')).toEqual(['sprouts-deerfield', 'next']);
  });
  it('follows the filter', () => {
    expect(from(CENTRAL_BOCA, '2027-01-04T12:00:00-05:00', 'Honey')).toEqual(['jog-road-honey-stand', 'open']);
  });
  it('has nothing to say about an empty list', () => expect(suggest([])).toBeUndefined());
});

describe('the place list', () => {
  it('has a source and a checked date for every place', () => {
    for (const p of PLACES) {
      expect(p.source, p.id).toMatch(/^https:\/\//);
      expect(p.website, p.id).toMatch(/^https:\/\//);
      expect(p.checked, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.sells.length, p.id).toBeGreaterThan(0);
      if (p.phone) expect(p.phone, p.id).toMatch(/^\d{3}-\d{3}-\d{4}$/);
    }
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
  });
  it('keeps every place you can visit within about 15 miles', () => {
    for (const p of PLACES.filter((x) => x.type !== 'delivery')) {
      expect(p.address, p.id).toBeTruthy();
      expect(milesBetween(CENTRAL_BOCA, p.spot!), p.id).toBeLessThan(15);
    }
  });
  it('has sane hours', () => {
    for (const p of PLACES) for (const s of p.hours?.slots ?? []) {
      expect(s.open, p.id).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(s.close > s.open, p.id).toBe(true);
    }
  });
  it('sends Directions to the street address, or the exact spot for a corner', () => {
    const by = (id: string) => directions(PLACES.find((p) => p.id === id)!);
    expect(by('beauregards')).toBe('https://maps.apple.com/?daddr=497%20NE%2020th%20St%2C%20Boca%20Raton%2C%20FL%2033431');
    expect(by('jog-road-honey-stand')).toBe('https://maps.apple.com/?daddr=26.48699%2C-80.14721');
  });
});
