import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Rates() {
  const [rates, setRates] = useState([]);
  useEffect(() => { api.get('/rates').then(setRates).catch(() => {}); }, []);
  return (
    <section id="rates"><div className="w">
      <h2>Rate list</h2>
      <p className="sub">Sample rates. The doctors update these from the staff portal.</p>
      <div className="card scroll">
        <table>
          <thead><tr><th>Service</th><th className="r">Fee</th></tr></thead>
          <tbody>{rates.map((r) => <tr key={r.id}><td>{r.name}</td><td className="r strong">₹{r.fee}</td></tr>)}</tbody>
        </table>
      </div>
    </div></section>
  );
}
