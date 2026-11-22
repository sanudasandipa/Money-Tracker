import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import WeekNav from '../components/WeekNav.jsx';
import InkBar from '../components/InkBar.jsx';
import { addDays, money, toISO, totals, weekStartOf } from '../utils.js';

const EMPTY = { unnecessary: '', overPlan: '', overPlanNote: '', nextChange: '' };

export default function Review() {
  const { user } = useAuth();
  const cur = user.currency;
  const [weekStart, setWeekStart] = useState(weekStartOf());
  const [sum, setSum] = useState({ by: {}, all: 0 });
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState('loading'); // loading | idle | saving | saved
  const [error, setError] = useState('');

  const wk = toISO(weekStart);

  useEffect(() => {
    let alive = true;
    setState('loading');
    setError('');
    Promise.all([api.get(`/expenses?from=${wk}&to=${toISO(addDays(weekStart, 6))}`), api.get(`/reviews/${wk}`)])
      .then(([ex, rv]) => {
        if (!alive) return;
        setSum(totals(ex.expenses));
        setForm({ ...EMPTY, ...(rv.review || {}) });
        setState('idle');
      })
      .catch((e) => alive && (setError(e.message), setState('idle')));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wk]);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setState('idle'); };
  const budget = user.weeklyBudget || 0;
  const diff = sum.all - budget;

  const save = async (e) => {
    e.preventDefault();
    setState('saving');
    setError('');
    try {
      const { unnecessary, overPlan, overPlanNote, nextChange } = form;
      await api.put(`/reviews/${wk}`, { unnecessary, overPlan, overPlanNote, nextChange });
      setState('saved');
    } catch (err) {
      setError(err.message);
      setState('idle');
    }
  };

  return (
    <>
      <h1 className="title">Weekly review</h1>
      <WeekNav weekStart={weekStart} onChange={setWeekStart} />

      <form className="review" onSubmit={save}>
        <section className="q">
          <h3>How much did I spend this week?</h3>
          <p className="sinhala">මේ සතියේ කීයක් වියදම් කළාද?</p>
          <p className="big">{money(sum.all, cur)}</p>
          <InkBar by={sum.by} total={sum.all} />
        </section>

        <section className="q">
          <h3>What were my unnecessary expenses?</h3>
          <p className="sinhala">අනවශ්‍ය වියදම් මොනවාද?</p>
          <textarea rows={3} maxLength={1000} value={form.unnecessary} onChange={(e) => set('unnecessary', e.target.value)} placeholder="Things I could have skipped…" disabled={state === 'loading'} />
        </section>

        <section className="q">
          <h3>Did I spend more than I planned?</h3>
          <p className="sinhala">මම plan කළාට වඩා වියදම් කළාද?</p>
          {budget > 0 && (
            <p className={'hint-line' + (diff > 0 ? ' over' : '')}>
              {diff > 0 ? `You’re ${money(diff, cur)} over your plan.` : `You’re ${money(-diff, cur)} under your plan.`}
            </p>
          )}
          <div className="seg" role="group" aria-label="Spent more than planned">
            {['yes', 'no'].map((v) => (
              <button type="button" key={v} className={form.overPlan === v ? 'on' : ''} aria-pressed={form.overPlan === v} onClick={() => set('overPlan', form.overPlan === v ? '' : v)}>
                {v === 'yes' ? 'Yes' : 'No'}
              </button>
            ))}
          </div>
          <textarea rows={2} maxLength={1000} value={form.overPlanNote} onChange={(e) => set('overPlanNote', e.target.value)} placeholder="Why? (optional)" disabled={state === 'loading'} />
        </section>

        <section className="q">
          <h3>What can I change next week?</h3>
          <p className="sinhala">ඊළඟ සතියේ මට මොනවද වෙනස් කරන්න පුළුවන්?</p>
          <textarea rows={3} maxLength={1000} value={form.nextChange} onChange={(e) => set('nextChange', e.target.value)} placeholder="One or two small changes…" disabled={state === 'loading'} />
        </section>

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary block" disabled={state === 'loading' || state === 'saving'}>
          {state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved' : 'Save review'}
        </button>
      </form>
    </>
  );
}
