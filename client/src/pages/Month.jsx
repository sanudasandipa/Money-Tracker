import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import InkBar from '../components/InkBar.jsx';
import { CATEGORIES, addDays, fromISO, monthLabel, money, toISO, totals, weekLabel, weekStartOf } from '../utils.js';

export default function Month() {
  const { user } = useAuth();
  const cur = user.currency;
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState('');

  const from = toISO(new Date(ym.y, ym.m, 1));
  const to = toISO(new Date(ym.y, ym.m + 1, 0));

  useEffect(() => {
    setError('');
    api.get(`/expenses?from=${from}&to=${to}`).then((d) => setExpenses(d.expenses)).catch((e) => setError(e.message));
  }, [from, to]);

  const shift = (n) => setYm(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const t = useMemo(() => totals(expenses), [expenses]);

  const weeks = useMemo(() => {
    const m = new Map();
    for (const e of expenses) {
      const k = toISO(weekStartOf(fromISO(e.date)));
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(e);
    }
    return [...m.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([k, list]) => ({ k, ...totals(list) }));
  }, [expenses]);

  return (
    <>
      <h1 className="title">Month</h1>
      <div className="weeknav">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
        <div className="weeknav-label static"><strong>{monthLabel(ym.y, ym.m)}</strong></div>
        <button className="icon-btn" onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      <section className="summary">
        <p className="summary-label">Spent this month</p>
        <p className="summary-total">{money(t.all, cur)}</p>
        <InkBar by={t.by} total={t.all} />
        <ul className="legend">
          {CATEGORIES.map((c) => (
            <li key={c.key}><i style={{ background: c.color }} /><span>{c.label}</span><b>{money(t.by[c.key], '')}</b></li>
          ))}
        </ul>
      </section>

      <section className="day">
        <h3>By week</h3>
        {weeks.length === 0 ? (
          <p className="muted">No purchases in {monthLabel(ym.y, ym.m)}.</p>
        ) : (
          <ul className="weeks">
            {weeks.map((w) => (
              <li key={w.k}>
                <div className="w-head">
                  <span>{weekLabel(fromISO(w.k))}</span>
                  <b className={user.weeklyBudget > 0 && w.all > user.weeklyBudget ? 'over' : ''}>{money(w.all, cur)}</b>
                </div>
                <InkBar by={w.by} total={w.all} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
