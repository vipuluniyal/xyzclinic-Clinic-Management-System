import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(''); setBusy(true);
    try { await login(u, p); } catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  }
  return (
    <form className="card login" onSubmit={submit}>
      <h2> login</h2>
      <p className="sub">Receptionists and doctors only.</p>
      <label htmlFor="lu">Username</label>
      <input id="lu" autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} />
      <label htmlFor="lp">Password</label>
      <input id="lp" type="password" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} />
      <p className="err" role="alert">{err}</p>
      <button className="btn wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      <p className="hint">Demo accounts (change before going live): reception / recep@123 · drabhinav, drravi or drkapil / doctor@123</p>
    </form>
  );
}
