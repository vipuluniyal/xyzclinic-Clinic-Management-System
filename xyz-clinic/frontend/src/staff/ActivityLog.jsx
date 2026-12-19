import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function ActivityLog() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get('/staff/log').then(setRows); }, []);
  return (
    <div className="card scroll">
      <table>
        <thead><tr><th>Time</th><th>User</th><th>Action</th></tr></thead>
        <tbody>
          {rows.length ? rows.map((r) => <tr key={r.id}><td>{r.created_at}</td><td>{r.user_name}</td><td>{r.action}</td></tr>)
            : <tr><td colSpan="3">No activity yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
