const DAY = 86400000;
const utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t) => new Date(t).toISOString().slice(0, 10);

export function todayIn(timeZone = 'Asia/Dhaka', now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
export const daysBetween = (from, to) => Math.round((utc(to) - utc(from)) / DAY);

// Next time this date happens, today included. 29 Feb falls on 28 Feb in ordinary years.
export function nextOccurrence(date, repeats, today) {
  if (!repeats) return date;
  const [, m, d] = date.split('-').map(Number);
  const inYear = (y) => {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return iso(Date.UTC(y, m - 1, Math.min(d, last)));
  };
  const year = Number(today.slice(0, 4));
  const first = date > inYear(year) ? date : inYear(year);
  return first >= today ? first : inYear(year + 1);
}
export function upcoming(occasions, today) {
  return occasions
    .map((o) => ({ ...o, next: nextOccurrence(o.date, o.repeats, today) }))
    .map((o) => ({ ...o, days: daysBetween(today, o.next) }))
    .filter((o) => o.days >= 0)
    .sort((a, b) => a.days - b.days);
}
export const pretty = (s) => new Date(utc(s)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
