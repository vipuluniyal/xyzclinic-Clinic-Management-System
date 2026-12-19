import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function RatesEditor() {
  const [rates, setRates] = useState([]);
  const [msg, setMsg] = useState('');
  useEffect(() => { api.get('/rates').then(setRates); }, []);

  async function save() {
    setMsg('');
    try {
      await api.put('/staff/rates', { rates: rates.map((r) => ({ id: r.id, fee: Number(r.fee) })) });
      setMsg('Saved. The public rate list is updated.');
    } catch (e) { setMsg(e.message); }
  }
  return (
    <div className="card">
      <h3>Edit rates</h3>
      <p className="mu">Changes appear on the public rate list straight away.</p>
      <table><tbody>
        {rates.map((r, i) => (
          <tr key={r.id}>
            <td>{r.name}</td>
            <td className="fee"><input type="number" min="0" aria-label={`Fee for ${r.name}`} value={r.fee}
              onChange={(e) => setRates(rates.map((x, j) => (j === i ? { ...x, fee: e.target.value } : x)))} /></td>
          </tr>
        ))}
      </tbody></table>
      <p><button className="btn" onClick={save}>Save rates</button> <span className="mu sm">{msg}</span></p>
    </div>
  );
}
