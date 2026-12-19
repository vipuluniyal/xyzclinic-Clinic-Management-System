import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { fmtDays, fmtWindows, fmtDate, fmtTime, todayStr } from '../utils.js';

export default function Doctors() {
  const { user } = useAuth();
  const [docs, setDocs] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/doctors').then(setDocs).catch((e) => setErr(e.message)); }, []);

  return (
    <section id="doctors"><div className="w">
      <h2>Our doctors</h2>
      <p className="sub">All three are physician consultants and see adult patients for general and long-term conditions.</p>
      {err && <p className="err">{err}</p>}
      <div className="grid">
        {(docs || []).map((d) => (
          <div className="card" key={d.id}>
            <div className="avatar">{d.initials}</div>
            <h3>{d.name}</h3>
            <p>{d.specialty}</p>
            <p className="mt">{fmtDays(d.days)} · {fmtWindows(d.windows)} · 10-minute slots</p>
            <p className="next">Next available: {d.next ? `${d.next.date === todayStr() ? 'Today' : fmtDate(d.next.date)}, ${fmtTime(d.next.time)}` : 'none in the next two weeks'}</p>
            {d.leaves.length > 0 && <p className="leave">On leave: {d.leaves.map(fmtDate).join(', ')}</p>}
            {!user && <p className="mt"><Link className="btn outline sm" to={`/book?doctor=${d.id}`}>Book with this doctor</Link></p>}
          </div>
        ))}
      </div>
    </div></section>
  );
}
