export const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const fmtTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
export const fmtDate = (d) =>
  new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export function fmtDays(days) {
  const k = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  if (!k.length) return 'No working days';
  const idx = k.map((x) => (x + 6) % 7);
  const run = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  return run && k.length > 2 ? `${WD[k[0]]}–${WD[k[k.length - 1]]}` : k.map((x) => WD[x]).join(', ');
}
export const fmtWindows = (w) => w.map(([s, e]) => `${fmtTime(s)} – ${fmtTime(e)}`).join(', ');
