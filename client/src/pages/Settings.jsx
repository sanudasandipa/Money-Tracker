import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const [prof, setProf] = useState({ name: user.name, weeklyBudget: user.weeklyBudget || '', currency: user.currency });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ profile: '', password: '' });
  const [err, setErr] = useState({ profile: '', password: '' });

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg((m) => ({ ...m, profile: '' }));
    setErr((x) => ({ ...x, profile: '' }));
    try {
      const d = await api.put('/auth/me', { name: prof.name, weeklyBudget: Number(prof.weeklyBudget) || 0, currency: prof.currency });
      setUser(d.user);
      setMsg((m) => ({ ...m, profile: 'Saved' }));
    } catch (e2) {
      setErr((x) => ({ ...x, profile: e2.message }));
    }
  };

  const savePw = async (e) => {
    e.preventDefault();
    setMsg((m) => ({ ...m, password: '' }));
    setErr((x) => ({ ...x, password: '' }));
    try {
      await api.put('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setMsg((m) => ({ ...m, password: 'Password changed' }));
    } catch (e2) {
      setErr((x) => ({ ...x, password: e2.message }));
    }
  };

  return (
    <>
      <h1 className="title">Account</h1>
      <p className="muted">{user.email}</p>

      <form className="card" onSubmit={saveProfile}>
        <h2>Your plan</h2>
        <label className="field"><span>Name</span><input value={prof.name} onChange={(e) => setProf({ ...prof, name: e.target.value })} maxLength={60} required /></label>
        <div className="row">
          <label className="field"><span>Weekly plan</span><input type="number" inputMode="decimal" min="0" step="0.01" value={prof.weeklyBudget} onChange={(e) => setProf({ ...prof, weeklyBudget: e.target.value })} placeholder="0" /></label>
          <label className="field"><span>Currency</span><input value={prof.currency} onChange={(e) => setProf({ ...prof, currency: e.target.value })} maxLength={6} required /></label>
        </div>
        {err.profile && <p className="error" role="alert">{err.profile}</p>}
        {msg.profile && <p className="ok" role="status">{msg.profile}</p>}
        <button className="btn primary block">Save changes</button>
      </form>

      <form className="card" onSubmit={savePw}>
        <h2>Change password</h2>
        <label className="field"><span>Current password</span><input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></label>
        <label className="field"><span>New password</span><input type="password" autoComplete="new-password" minLength={8} maxLength={72} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /><small className="hint">At least 8 characters with a letter and a number.</small></label>
        {err.password && <p className="error" role="alert">{err.password}</p>}
        {msg.password && <p className="ok" role="status">{msg.password}</p>}
        <button className="btn primary block">Change password</button>
      </form>

      <button className="btn ghost block" onClick={logout}>Log out</button>
    </>
  );
}
