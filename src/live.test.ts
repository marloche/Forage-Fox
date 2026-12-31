import { afterEach, describe, expect, it, vi } from 'vitest';
import { blur, query, read, searchAround } from './live';
import { milesBetween } from './nearby';

const HOME = { lat: 26.351234, lon: -80.087654 };
const node = (id: number, tags: Record<string, string>, lat = 26.4, lon = -80.1) => ({ type: 'node', id, lat, lon, tags });

afterEach(() => vi.unstubAllGlobals());

describe('search around me', () => {
  it('only sends a location rounded to about a mile', () => {
    const b = blur(HOME);
    expect(milesBetween(HOME, b)).toBeLessThan(1);
    expect(query(HOME)).toContain(`${b.lat.toFixed(3)},${b.lon.toFixed(3)}`);
    expect(query(HOME)).not.toContain('26.3512');
    expect(query({ lat: b.lat + 0.004, lon: b.lon - 0.004 })).toBe(query(b)); // neighbors send the same thing
  });
  it('sorts results and leaves out nameless ones, doubles and places already listed', () => {
    const found = read(
      [
        node(1, { name: 'Far Farm', shop: 'farm' }, 26.5),
        node(2, { name: 'Near Butcher', shop: 'butcher', opening_hours: 'Mo-Sa 09:00-17:00' }, 26.36),
        node(3, { shop: 'farm' }),
        node(4, { name: 'Near Butcher', shop: 'butcher' }, 26.3601),
        node(5, { name: "Captain Clay's", shop: 'seafood' }, 26.46894, -80.06971), // the old address
        node(6, { name: 'Boca Fish Co', shop: 'seafood' }, 26.3705, -80.0783), // next to Boca Green Market, not the same place
        { type: 'way', id: 7, center: { lat: 26.41, lon: -80.1 }, tags: { name: 'Swap Shop', amenity: 'marketplace' } },
      ],
      HOME,
    );
    expect(found.map((f) => [f.name, f.what])).toEqual([
      ['Near Butcher', 'Butcher'],
      ['Boca Fish Co', 'Fish shop'],
      ['Swap Shop', 'Market'],
      ['Far Farm', 'Farm shop'],
    ]);
  });
  it('fails out loud instead of showing an empty list', async () => {
    const answer = (r: Partial<Response>) => vi.stubGlobal('fetch', vi.fn(async () => r));
    answer({ ok: false, status: 504 });
    await expect(searchAround(HOME)).rejects.toThrow('504');
    answer({ ok: true, json: async () => ({ elements: [], remark: 'runtime error: Query timed out' }) });
    await expect(searchAround(HOME)).rejects.toThrow('timed out');
    answer({ ok: true, json: async () => ({ elements: [] }) });
    await expect(searchAround(HOME)).resolves.toEqual([]);
  });
});
