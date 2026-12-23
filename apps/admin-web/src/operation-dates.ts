// Bulletin timestamps use the browser's local clock. Player searches use calendar
// days in Beijing and must never be shifted by parsing a date as a UTC instant.
const pad = (v: number) => String(v).padStart(2, '0');
export const localTime = (time?: number) =>
  time !== undefined && Number.isFinite(time)
    ? new Date(time - new Date(time).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ')
    : '';
export const beijingDay = (time: number) => new Date(time + 8 * 3600000).toISOString().slice(0, 10);
export const currentSecond = () => Math.floor(Date.now() / 1000) * 1000;

export function parseDateText(text: string, withTime = false) {
  const input = text
    .trim()
    .replace(/[年/.]/g, '-')
    .replace('月', '-')
    .replace('日', ' ')
    .replace(/：/g, ':')
    .trim();
  const parsed =
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/.exec(input) ??
    /^(\d{4})(\d{2})(\d{2})(?:[ T]?(\d{2})(\d{2})(\d{2})?)?$/.exec(input);
  if (!parsed || (!withTime && parsed[4])) return;
  const [year, month, date, h = 0, m = 0, s = 0] = parsed
    .slice(1)
    .map((v) => (v === undefined ? 0 : Number(v)));
  if (
    year < 1970 ||
    month < 1 ||
    month > 12 ||
    date < 1 ||
    date > new Date(Date.UTC(year, month, 0)).getUTCDate() ||
    h > 23 ||
    m > 59 ||
    s > 59
  )
    return;
  const day = [year, pad(month), pad(date)].join('-');
  if (!withTime) return day;
  const full = day + ' ' + [h, m, s].map(pad).join(':');
  // Nonexistent local times (e.g. when clocks jump forward) must not silently move.
  if (localTime(new Date(year, month - 1, date, h, m, s).getTime()) === full) return full;
}

export function monthDays(month: string) {
  const first = new Date(month + '-01T00:00:00Z');
  const offset = (first.getUTCDay() + 6) % 7;
  return Array.from(
    { length: 42 },
    (_, i) => new Date(first.getTime() + (i - offset) * 86400000).toISOString().split('T')[0],
  );
}
export function shiftMonth(month: string, amount: number) {
  const d = new Date(month + '-01T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + amount);
  return d.toISOString().slice(0, 7);
}
export function validSearchDates(from: string, to: string, now = Date.now()) {
  if (!from && !to) return true;
  return (
    !!from &&
    !!to &&
    parseDateText(from) === from &&
    parseDateText(to) === to &&
    from >= beijingDay(now - 120 * 86400000) &&
    to <= beijingDay(now) &&
    from <= to
  );
}
