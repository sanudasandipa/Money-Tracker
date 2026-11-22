import { useState } from 'react';
import { api } from '../api.js';
import { CATEGORIES } from '../utils.js';

export default function ExpenseSheet({ expense, defaultDate, currency, onClose, onSaved }) {
  const [form, setForm] = useState({
    date: expense?.date || defaultDate,
    item: expense?.item || '',
    amount: expense?.amount ?? '',
    category: expense?.category || 'need',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = { ...form, amount: Number(form.amount) };
      if (expense) await api.put(`/expenses/${expense._id}`, body);
      else await api.post('/expenses', body);
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this entry?')) return;
    setBusy(true);
    try {
      await api.del(`/expenses/${expense._id}`);
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={save} role="dialog" aria-modal="true" aria-label={expense ? 'Edit entry' : 'Add entry'}>
        <div className="sheet-grip" />
        <h2>{expense ? 'Edit entry' : 'Add purchase'}</h2>

        <label className="field">
          <span>What did you buy?</span>
          <input value={form.item} onChange={(e) => set('item', e.target.value)} maxLength={100} placeholder="e.g. Groceries" required autoFocus={!expense} />
        </label>

        <div className="row">
          <label className="field">
            <span>Amount ({currency})</span>
            <input type="number" inputMode="decimal" min="0.01" step="0.01" value={form.amount} onChange={(e) => set('amount', e.target.value)} placeholder="0" required />
          </label>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} required />
          </label>
        </div>

        <fieldset className="field">
          <legend>Category</legend>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <button type="button" key={c.key} className={'cat' + (form.category === c.key ? ' on' : '')} style={{ '--cat': c.color }} onClick={() => set('category', c.key)} aria-pressed={form.category === c.key}>
                <i />
                <b>{c.label}</b>
                <small>{c.hint}</small>
              </button>
            ))}
          </div>
        </fieldset>

        {error && <p className="error" role="alert">{error}</p>}

        <div className="sheet-actions">
          {expense && (
            <button type="button" className="btn danger" onClick={remove} disabled={busy}>Delete</button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
