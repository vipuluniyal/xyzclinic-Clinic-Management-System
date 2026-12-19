async function call(method, url, data) {
  const r = await fetch('/api' + url, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'xyz' },
    body: data ? JSON.stringify(data) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong.'), { status: r.status });
  return j;
}
export const api = {
  get: (u) => call('GET', u),
  post: (u, d) => call('POST', u, d),
  put: (u, d) => call('PUT', u, d),
  patch: (u, d) => call('PATCH', u, d),
  del: (u) => call('DELETE', u),
};
