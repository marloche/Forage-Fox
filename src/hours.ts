import type { Hours, Slot } from './places';

// Everything here runs on Florida time, whatever time zone the phone is in.
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
});

const DAY = 86_400_000;

/** A calendar day as a plain number, so days can be counted without time zones or clock changes. */
type DayNumber = number;

interface FloridaTime {
  day: DayNumber;
  minutes: number;
}

export type Status =
  | { kind: 'open'; until: number }
  | { kind: 'closed'; next?: { day: DayNumber; minutes: number; inDays: number } }
  | { kind: 'holiday'; next?: { day: DayNumber; minutes: number; inDays: number } }
  | { kind: 'unknown' };

export function floridaTime(now: Date): FloridaTime {
  const p = Object.fromEntries(clock.formatToParts(now).map((x) => [x.type, Number(x.value)]));
  return { day: Date.UTC(p.year!, p.month! - 1, p.day!) / DAY, minutes: p.hour! * 60 + p.minute! };
}

const parts = (day: DayNumber) => {
  const d = new Date(day * DAY);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), weekday: d.getUTCDay() };
};

const two = (n: number) => String(n).padStart(2, '0');
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

function easter(y: number): string {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return `${two(Math.floor(n / 31))}-${two((n % 31) + 1)}`;
}

/** Days when stores change their hours. No source lists them all, so these days never show as open. */
export function isHoliday(day: DayNumber): boolean {
  const { y, m, d, weekday } = parts(day);
  const md = `${two(m)}-${two(d)}`;
  if (['01-01', '07-04', '12-24', '12-25', '12-31'].includes(md) || md === easter(y)) return true;
  if (m === 5 && weekday === 1 && d > 24) return true; // Memorial Day
  if (m === 9 && weekday === 1 && d <= 7) return true; // Labor Day
  return m === 11 && weekday === 4 && d > 21 && d <= 28; // Thanksgiving
}

function inSeason(season: Hours['season'], day: DayNumber): boolean {
  if (!season) return true;
  const { y, m, d } = parts(day);
  const md = `${two(m)}-${two(d)}`;
  if (season.from.length > 5) return `${y}-${md}` >= season.from && `${y}-${md}` <= season.to;
  // A season that runs over New Year, such as October to May, has its end before its start.
  return season.from <= season.to ? md >= season.from && md <= season.to : md >= season.from || md <= season.to;
}

function slotsOn(hours: Hours, day: DayNumber): Slot[] {
  const { d, weekday } = parts(day);
  if (!inSeason(hours.season, day)) return [];
  if (hours.weeks && !hours.weeks.includes(Math.ceil(d / 7))) return [];
  return hours.slots.filter((s) => s.days.includes(weekday)).sort((a, b) => mins(a.open) - mins(b.open));
}

function nextOpening(hours: Hours, t: FloridaTime) {
  for (let inDays = 0; inDays <= 370; inDays++) {
    const day = t.day + inDays;
    if (isHoliday(day)) continue;
    const slot = slotsOn(hours, day).find((s) => inDays > 0 || mins(s.open) > t.minutes);
    if (slot) return { day, minutes: mins(slot.open), inDays };
  }
  return undefined;
}

export function statusOf(hours: Hours | undefined, now: Date): Status {
  if (!hours?.slots.length) return { kind: 'unknown' };
  const t = floridaTime(now);
  const today = slotsOn(hours, t.day);
  if (today.length && isHoliday(t.day)) return { kind: 'holiday', next: nextOpening(hours, t) };
  const slot = today.find((s) => mins(s.open) <= t.minutes && t.minutes < mins(s.close));
  return slot ? { kind: 'open', until: mins(slot.close) } : { kind: 'closed', next: nextOpening(hours, t) };
}

function clockText(minutes: number): string {
  if (minutes === 720) return 'noon';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h % 12 || 12}${m ? `:${two(m)}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function statusText(s: Status, onlyIf?: string): string {
  if (s.kind === 'open') return `Open until ${clockText(s.until)}${onlyIf ? `, ${onlyIf}` : ''}`;
  if (s.kind === 'unknown') return 'Hours unknown, call to check';
  if (s.kind === 'holiday') return 'Holiday hours, call to check';
  if (!s.next) return 'Season over, check for new dates';
  const { day, minutes, inDays } = s.next;
  const { m, d, weekday } = parts(day);
  const date = inDays === 0 ? 'today' : inDays === 1 ? 'tomorrow' : inDays < 7 ? DAYS[weekday] : `${MONTHS[m - 1]} ${d}`;
  return `Opens ${date}, ${clockText(minutes)}`;
}
