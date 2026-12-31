import { describe, expect, it } from 'vitest';
import { floridaTime, isHoliday, statusOf, statusText } from './hours';
import { PLACES } from './places';

const place = (id: string) => PLACES.find((p) => p.id === id)!;
/** Winter times are UTC-5 (-05:00), summer times UTC-4 (-04:00). */
const at = (id: string, iso: string) => {
  const p = place(id);
  return statusText(statusOf(p.hours, new Date(iso)), p.onlyIf);
};

describe('open and closed, in Florida time', () => {
  it('is open during a Sunday market', () => {
    expect(at('boca-farmers-market', '2027-01-03T10:12:00-05:00')).toBe('Open until 1 PM');
  });
  it('opens and closes on the minute', () => {
    expect(at('boca-farmers-market', '2027-01-03T08:59:00-05:00')).toBe('Opens today, 9 AM');
    expect(at('boca-farmers-market', '2027-01-03T09:00:00-05:00')).toBe('Open until 1 PM');
    expect(at('boca-farmers-market', '2027-01-03T12:59:00-05:00')).toBe('Open until 1 PM');
    expect(at('boca-farmers-market', '2027-01-03T13:00:00-05:00')).toBe('Opens Jan 10, 9 AM');
  });
  it('is closed just after a Sunday market ends', () => {
    expect(statusOf(place('boca-farmers-market').hours, new Date('2027-01-03T13:05:00-05:00')).kind).toBe('closed');
  });
  it('never shows an out-of-season market as open', () => {
    expect(at('deerfield-beach-farmers-market', '2027-07-10T10:00:00-04:00')).toBe('Opens Oct 2, 9 AM');
    expect(at('deerfield-beach-farmers-market', '2027-05-29T10:00:00-04:00')).toBe('Open until 1 PM');
    expect(at('boca-green-market', '2027-05-02T10:00:00-04:00')).toBe('Open until 1 PM');
    expect(at('boca-green-market', '2027-05-09T10:00:00-04:00')).toBe('Season over, check for new dates');
  });
  it('never shows unknown hours as open', () => {
    for (let h = 0; h < 24 * 7; h++) {
      const now = new Date(Date.UTC(2027, 0, 4, h));
      expect(statusOf(undefined, now).kind).toBe('unknown');
      expect(statusOf({ slots: [] }, now).kind).toBe('unknown');
    }
    expect(statusText({ kind: 'unknown' })).toBe('Hours unknown, call to check');
  });
  it('knows the first and third Sunday', () => {
    expect(at('parkland-farmers-market', '2027-01-03T10:00:00-05:00')).toBe('Open until 1 PM');
    expect(at('parkland-farmers-market', '2027-01-10T10:00:00-05:00')).toBe('Opens Jan 17, 9 AM');
    expect(at('parkland-farmers-market', '2027-01-17T10:00:00-05:00')).toBe('Open until 1 PM');
    expect(at('parkland-farmers-market', '2027-04-18T14:00:00-04:00')).toBe('Opens Nov 7, 9 AM');
  });
  it('uses the right hours for each day of the week', () => {
    expect(at('easy-meats', '2027-01-05T19:15:00-05:00')).toBe('Open until 7:30 PM');
    expect(at('easy-meats', '2027-01-03T17:00:00-05:00')).toBe('Opens tomorrow, 10 AM');
    expect(at('beauregards', '2027-01-03T10:12:00-05:00')).toBe('Opens Tuesday, 10:30 AM');
  });
  it('says what "open" depends on', () => {
    expect(at('bee-healthy-honey', '2027-01-09T10:00:00-05:00')).toBe('Open until noon, call first');
    expect(at('jog-road-honey-stand', '2027-01-04T10:00:00-05:00')).toBe('Open until 5 PM, if it’s dry');
  });
  it('goes by Florida time wherever the phone is, summer and winter', () => {
    expect(floridaTime(new Date('2027-01-03T14:12:00Z')).minutes).toBe(9 * 60 + 12);
    expect(floridaTime(new Date('2027-07-04T13:12:00Z')).minutes).toBe(9 * 60 + 12);
    expect(at('boca-farmers-market', '2027-01-03T18:12:00+03:00')).toBe('Open until 1 PM');
    expect(floridaTime(new Date('2027-01-04T04:30:00Z')).minutes).toBe(23 * 60 + 30); // still Sunday in Florida
  });
  it('keeps the right day when the clocks change', () => {
    expect(at('boca-farmers-market', '2027-03-14T09:30:00-04:00')).toBe('Open until 1 PM');
    expect(at('boca-farmers-market', '2027-03-13T23:30:00-05:00')).toBe('Opens tomorrow, 9 AM');
  });
});

describe('holidays', () => {
  const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
  it('knows the ones that move', () => {
    for (const d of ['2027-03-28', '2028-04-16', '2027-05-31', '2027-09-06', '2027-11-25']) expect(isHoliday(day(d)), d).toBe(true);
    for (const d of ['2027-03-21', '2027-05-24', '2027-09-13', '2027-11-18', '2027-01-03']) expect(isHoliday(day(d)), d).toBe(false);
  });
  it('never shows a place as open on one', () => {
    for (const p of PLACES) for (let h = 0; h < 24; h++) expect(statusOf(p.hours, new Date(Date.UTC(2027, 0, 1, 5 + h))).kind).not.toBe('open');
    expect(at('wild-fork-boca', '2027-01-01T12:00:00-05:00')).toBe('Holiday hours, call to check');
  });
});
