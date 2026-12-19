import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { WD, fmtDate, todayStr } from '../utils.js';

const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function Availability() {
  const [days, setDays] = useState([]);
  const [w, setW] = useState([['', ''], ['', '']]);
  const [leaves, setLeaves] = useState([]);
  const [newLeave, setNewLeave] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [note, setNote] = useState('');

  const load = () => api.get('/staff/availability').then((a) => {
    setDays(a.days); setLeaves(a.leaves);
    setW([a.windows[0] || ['', ''], a.windows[1] || ['', '']]);
  });
  useEffect(() => { load(); }, []);

  async function save() {
    setErr(''); setMsg('');
    const windows = w.filter((x) => x[0] || x[1]);
    try {
      await api.put('/staff/availability', { days, windows });
      setMsg('Saved. Patients see the new times now.');
    } catch (e) { setErr(e.message); }
  }
  async function addLeave() {
    if (!newLeave) return;
    setNote('');
    try {
      const r = await api.post('/staff/leaves', { date: newLeave });
      if (r.affected) setNote(`${r.affected} existing appointment(s) on ${fmtDate(newLeave)} need to be rescheduled. Ask reception to contact those patients.`);
      setNewLeave(''); load();
    } catch (e) { setNote(e.message); }
  }
  const setTime = (i, j, v) => setW(w.map((x, k) => (k === i ? x.map((y, l) => (l === j ? v : y)) : x)));

  return (
    <>
      <div className="card">
        <h3>My availability</h3>
        <p className="mu">Patients see these days and times on the website and can book 10-minute slots inside them. You can edit only your own availability.</p>
        <label>Working days</label>
        <div className="row">
          {ORDER.map((d) => (
            <label key={d} className="check">
              <input type="checkbox" checked={days.includes(d)} onChange={(e) => setDays(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} />{WD[d]}
            </label>
          ))}
        </div>
        <div className="row end">
          <div><label htmlFor="s1">Session 1 from</label><input id="s1" type="time" value={w[0][0]} onChange={(e) => setTime(0, 0, e.target.value)} /></div>
          <div><label htmlFor="e1">to</label><input id="e1" type="time" value={w[0][1]} onChange={(e) => setTime(0, 1, e.target.value)} /></div>
          <div><label htmlFor="s2">Session 2 from (optional)</label><input id="s2" type="time" value={w[1][0]} onChange={(e) => setTime(1, 0, e.target.value)} /></div>
          <div><label htmlFor="e2">to</label><input id="e2" type="time" value={w[1][1]} onChange={(e) => setTime(1, 1, e.target.value)} /></div>
        </div>
        <p className="err">{err}</p>
        <p><button className="btn" onClick={save}>Save availability</button> <span className="mu sm">{msg}</span></p>
      </div>

      <div className="card">
        <h3>Leave days</h3>
        <p className="mu">Patients cannot book on these dates.</p>
        <div className="row end">
          <div><label htmlFor="ld">Date</label><input id="ld" type="date" min={todayStr()} value={newLeave} onChange={(e) => setNewLeave(e.target.value)} /></div>
          <button className="btn outline" onClick={addLeave}>Add leave</button>
        </div>
        <p className="hint">{note}</p>
        <div className="row">
          {leaves.length ? leaves.map((d) => (
            <span className="chip" key={d}>{fmtDate(d)}
              <button aria-label={`Remove leave ${fmtDate(d)}`} onClick={() => api.del(`/staff/leaves/${d}`).then(load)}>×</button></span>
          )) : <span className="hint">No leave days set.</span>}
        </div>
      </div>
    </>
  );
}
