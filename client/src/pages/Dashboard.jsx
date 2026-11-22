import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import WeekNav from '../components/WeekNav.jsx';
import InkBar from '../components/InkBar.jsx';
import ExpenseSheet from '../components/ExpenseSheet.jsx';
import { CATEGORIES, addDays, catOf, dayLabel, money, toISO, totals, weekStartOf } from '../utils.js';

export default function Dashboard() {
  const { user } = useAuth();
  const cur = user.currency;
  const [weekStart, setWeekStart] = useState(weekStartOf());
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(null); // { expense? }

  const from = toISO(weekStart);
  const to = toISO(addDays(weekStart, 6));

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setExpenses((await api.get(`/expenses?from=${from}&to=${to}`)).expenses);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => { load(); }, [load]);

  const { by, all } = useMemo(() => totals(expenses), [expenses]);
  const budget = user.weeklyBudget || 0;
  const left = budget - all;

  const groups = useMemo(() => {
    const m = new Map();
    for (const e of expenses) {
      if (!m.has(e.date)) m.set(e.date, []);
      m.get(e.date).push(e);
    }
    return [...m.entries()];
  }, [expenses]);

  const todayISO = toISO(new Date());
  const defaultDate = todayISO >= from && todayISO <= to ? todayISO : from;

  return (
    <>
      <WeekNav weekStart={weekStart} onChange={setWeekStart} />

      <section className="summary">
        <p className="summary-label">Spent this week</p>
        <p className="summary-total">{money(all, cur)}</p>
        <InkBar by={by} total={all} />
        {budget > 0 ? (
          <p className={'summary-left' + (left < 0 ? ' over' : '')}>
            {left >= 0 ? `${money(left, cur)} left of your ${money(budget, cur)} plan` : `${money(-left, cur)} over your ${money(budget, cur)} plan`}
          </p>
        ) : (
          <p className="summary-left muted">Set a weekly plan in Account to track what’s left.</p>
        )}
        <ul className="legend">
          {CATEGORIES.map((c) => (
            <li key={c.key}>
              <i style={{ background: c.color }} />
              <span>{c.label}</span>
              <b>{money(by[c.key], '')}</b>
            </li>
          ))}
        </ul>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      {loading ? (
        <p className="muted center">Loading…</p>
      ) : groups.length === 0 ? (
        <div className="empty-state">
          <p><strong>Nothing written down yet.</strong></p>
          <p>Add your first purchase for this week.</p>
          <button className="btn primary" onClick={() => setSheet({})}>Add purchase</button>
        </div>
      ) : (
        groups.map(([date, items]) => (
          <section key={date} className="day">
            <h3>
              {dayLabel(date)}
              <span>{money(items.reduce((s, e) => s + e.amount, 0), cur)}</span>
            </h3>
            <ul className="entries">
              {items.map((e) => (
                <li key={e._id}>
                  <button onClick={() => setSheet({ expense: e })}>
                    <i style={{ background: catOf(e.category).color }} aria-hidden="true" />
                    <span className="e-item">
                      {e.item}
                      <small>{catOf(e.category).label}</small>
                    </span>
                    <b>{money(e.amount, cur)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <button className="fab" onClick={() => setSheet({})} aria-label="Add purchase">+</button>

      {sheet && (
        <ExpenseSheet
          expense={sheet.expense}
          defaultDate={defaultDate}
          currency={cur}
          onClose={() => setSheet(null)}
          onSaved={() => { setSheet(null); load(); }}
        />
      )}
    </>
  );
}
