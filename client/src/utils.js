export const CATEGORIES = [
  { key: 'need', label: 'Need', hint: 'Food, loans, bills', color: 'var(--c-need)' },
  { key: 'want', label: 'Want', hint: 'Shopping, treats', color: 'var(--c-want)' },
  { key: 'culture', label: 'Culture', hint: 'Courses, books, hobbies', color: 'var(--c-culture)' },
  { key: 'unexpected', label: 'Unexpected', hint: 'Gifts, repairs, surprises', color: 'var(--c-unexpected)' },
];
export const catOf = (k) => CATEGORIES.find((c) => c.key === k) || CATEGORIES[0];

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d, n) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
};
// Weeks start on Monday
export const weekStartOf = (d = new Date()) => addDays(d, -((d.getDay() + 6) % 7));

const fmt = (d, o) => d.toLocaleDateString(undefined, o);
export const weekLabel = (start) => {
  const end = addDays(start, 6);
  return `${fmt(start, { month: 'short', day: 'numeric' })} – ${fmt(end, { month: 'short', day: 'numeric' })}`;
};
export const dayLabel = (iso) => fmt(fromISO(iso), { weekday: 'short', month: 'short', day: 'numeric' });
export const monthLabel = (y, m) => fmt(new Date(y, m, 1), { month: 'long', year: 'numeric' });

export const money = (n, cur = 'Rs') => `${cur} ${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export function totals(expenses) {
  const by = { need: 0, want: 0, culture: 0, unexpected: 0 };
  let all = 0;
  for (const e of expenses) {
    by[e.category] += e.amount;
    all += e.amount;
  }
  return { by, all };
}
