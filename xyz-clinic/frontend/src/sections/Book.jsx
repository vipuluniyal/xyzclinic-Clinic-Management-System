import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { fmtDate, fmtTime } from '../utils.js';

export default function Book() {
  const [params] = useSearchParams();
  const [docs, setDocs] = useState([]);
  const [doc, setDoc] = useState(null);
  const [dates, setDates] = useState([]);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState('');
  const [form, setForm] = useState({ name: '', phone: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const want = Number(params.get('doctor')) || null;

  useEffect(() => { api.get('/doctors').then((d) => { setDocs(d); setDoc((c) => want || c || d[0]?.id || null); }).catch((e) => setErr(e.message)); }, []);
  useEffect(() => { if (want) setDoc(want); }, [want]);
  useEffect(() => {
    if (!doc) return;
    setTime('');
    api.get(`/dates?doctor_id=${doc}`).then((d) => { setDates(d); setDate(d[0] || ''); }).catch((e) => setErr(e.message));
  }, [doc]);
 const loadSlots = async () => {
  if (!doc || !date) { setSlots([]); return; }
  setSlots(await api.get(`/slots?doctor_id=${doc}&date=${date}`));
};
  useEffect(() => { setTime(''); loadSlots().catch((e) => setErr(e.message)); }, [doc, date]);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (form.name.trim().length < 2) return setErr('Enter the patient’s name.');
    if (form.phone.replace(/\D/g, '').length < 10) return setErr('Enter a valid 10-digit mobile number.');
    if (!time) return setErr('Choose a time slot.');
    setBusy(true);
    try {
      await api.post('/appointments', { doctor_id: doc, date, time, name: form.name, phone: form.phone });
      setDone({ doctor: docs.find((d) => d.id === doc)?.name, date, time, name: form.name, phone: form.phone.replace(/\D/g, '').slice(-10) });
    } catch (ex) {
      setErr(ex.message);
      if (ex.status === 409) { setTime(''); loadSlots().catch(() => {}); }
    } finally { setBusy(false); }
  }

  const reset = () => { setDone(null); setForm({ name: '', phone: '' }); setTime(''); loadSlots().catch(() => {}); };

  return (
    <section id="book"><div className="w">
      <h2>Book an appointment</h2>
      <p className="sub">No account needed. The clinic will confirm your booking by phone or WhatsApp.</p>
      {done ? (
        <div className="ok">
          <strong>Appointment requested</strong>
          <p>{done.name}, {done.doctor} on {fmtDate(done.date)} at {fmtTime(done.time)}. The clinic will confirm by phone or WhatsApp on {done.phone.slice(0, 2)}XXXXXX{done.phone.slice(-2)}.</p>
          <button className="btn outline sm" onClick={reset}>Book another</button>
        </div>
      ) : (
        <form className="two" onSubmit={submit} noValidate>
          <div>
            <label>Doctor</label>
            <div className="pick col">
              {docs.map((d) => <button type="button" key={d.id} aria-pressed={doc === d.id} onClick={() => setDoc(d.id)}>{d.name}</button>)}
            </div>
            <label htmlFor="bd">Date</label>
            <select id="bd" value={date} onChange={(e) => setDate(e.target.value)}>
              {dates.length ? dates.map((d) => <option key={d} value={d}>{fmtDate(d)}</option>) : <option value="">No dates available</option>}
            </select>
            <label>Time <span className="mu">(10 minutes each)</span></label>
            <div className="pick slots">
              {slots.length ? slots.map((t) => <button type="button" key={t} aria-pressed={time === t} onClick={() => setTime(t)}>{fmtTime(t)}</button>)
                : <p className="hint">This doctor has no open slots here. Please call the clinic.</p>}
            </div>
          </div>
          <div>
            <label htmlFor="bn">Patient name</label>
            <input id="bn" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <label htmlFor="bp">Mobile number</label>
            <input id="bp" type="tel" inputMode="numeric" placeholder="98XXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <p className="hint">The clinic will call or WhatsApp you to confirm. We use your name and number only to manage this appointment.</p>
            <p className="err" role="alert">{err}</p>
            <button className="btn wide" disabled={busy}>{busy ? 'Booking…' : 'Confirm appointment'}</button>
          </div>
        </form>
      )}
    </div></section>
  );
}
