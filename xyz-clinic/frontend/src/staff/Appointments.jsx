import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { fmtDate, fmtTime, todayStr } from '../utils.js';

const STATUSES = ['Pending', 'Confirmed', 'Arrived', 'Done', 'Cancelled'];

export default function Appointments() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api.get('/staff/appointments').then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const today = rows.filter((r) => r.appt_date === todayStr() && r.status !== 'Cancelled').length;
  const pending = rows.filter((r) => r.status === 'Pending').length;
  const isRec = user.role === 'receptionist';

  async function setStatus(id, status) {
    setErr('');
    try { await api.patch(`/staff/appointments/${id}`, { status }); } catch (e) { setErr(e.message); }
    load();
  }

  return (
    <>
      <div className="grid stats">
        <div className="card"><p>Today</p><h3>{today} appointments</h3></div>
        <div className="card"><p>Awaiting confirmation</p><h3>{pending} pending</h3></div>
      </div>
      {isRec && <WalkIn onAdded={load} />}
      {err && <p className="err">{err}</p>}
      <div className="card scroll">
        <table>
          <thead><tr><th>When</th><th>Patient</th>{isRec && <th>Doctor</th>}<th>Type</th><th>Status</th></tr></thead>
          <tbody>
            {rows.length ? rows.map((r) => (
              <tr key={r.id}>
                <td>{fmtDate(r.appt_date)}, {fmtTime(r.appt_time)}</td>
                <td>{r.patient_name}<br /><span className="mu sm">{r.patient_phone}</span></td>
                {isRec && <td>{r.doctor_name}</td>}
                <td>{r.source === 'walkin' ? 'Walk-in' : 'Online'}</td>
                <td>
                  <select className="auto" aria-label={`Status for ${r.patient_name}`} value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            )) : <tr><td colSpan="5">No appointments.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

function WalkIn({ onAdded }) {
  const [docs, setDocs] = useState([]);
  const [doc, setDoc] = useState('');
  const [slots, setSlots] = useState([]);
  const [f, setF] = useState({ time: '', name: '', phone: '' });
  const [err, setErr] = useState('');

  useEffect(() => { api.get('/doctors').then((d) => { setDocs(d); setDoc(d[0]?.id || ''); }); }, []);
  const loadSlots = () => doc ? api.get(`/slots?doctor_id=${doc}&date=${todayStr()}`).then((s) => { setSlots(s); setF((x) => ({ ...x, time: s[0] || '' })); }) : null;
  useEffect(() => { loadSlots(); }, [doc]);

  async function add(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/staff/appointments', { doctor_id: Number(doc), time: f.time, name: f.name, phone: f.phone });
      setF({ time: '', name: '', phone: '' });
      loadSlots(); onAdded();
    } catch (ex) { setErr(ex.message); }
  }

  return (
    <form className="card" onSubmit={add}>
      <h3>Add a walk-in (today)</h3>
      <div className="row end">
        <div><label>Doctor</label><select value={doc} onChange={(e) => setDoc(e.target.value)}>{docs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        <div><label>Time</label><select value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>{slots.map((t) => <option key={t} value={t}>{fmtTime(t)}</option>)}</select></div>
        <div><label>Name</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label>Mobile</label><input inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <button className="btn">Add</button>
      </div>
      <p className="err">{err}</p>
    </form>
  );
}
