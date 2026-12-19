import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/me').then((r) => setUser(r.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => setUser((await api.post('/login', { username, password })).user);
  const logout = async () => { try { await api.post('/logout'); } catch {} setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}
