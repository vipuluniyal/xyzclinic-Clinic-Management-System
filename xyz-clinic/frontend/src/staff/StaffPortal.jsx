import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Badge from '../components/Badge.jsx';
import { useAuth } from '../AuthContext.jsx';
import Login from './Login.jsx';
import Appointments from './Appointments.jsx';
import RatesEditor from './RatesEditor.jsx';
import Availability from './Availability.jsx';
import ActivityLog from './ActivityLog.jsx';

const IDLE_MS = 10 * 60 * 1000;

export default function StaffPortal() {
  const { user, loading, logout } = useAuth();
  const [tab, setTab] = useState('ap');

  // Sign out after 10 minutes without activity (the server enforces this too).
  useEffect(() => {
    if (!user) return;
    let t;
    const reset = () => { clearTimeout(t); t = setTimeout(logout, IDLE_MS); };
    const evs = ['click', 'keydown', 'mousemove', 'touchstart'];
    evs.forEach((e) => window.addEventListener(e, reset));
    reset();
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, [user]);

  const isDoc = user?.role === 'doctor';
  const tabs = [['ap', 'Appointments', 'calendar'], ...(isDoc ? [['rt', 'Rates', 'rupee'], ['av', 'My availability', 'clock'], ['lg', 'Activity log', 'list']] : [])];

  return (
    <>
      <Header />
      <main className="w staff-page">
        {loading ? null : !user ? <Login /> : (
          <div className="shell">
            <aside className="side">
              <div><div className="sw">{user.name}</div><span className="chip">{isDoc ? 'Doctor and admin' : 'Receptionist'}</span></div>
              <div className="tabs">
                {tabs.map(([k, label, icon]) => (
                  <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}><Badge name={icon} size={26} />{label}</button>
                ))}
              </div>
              <button className="out" onClick={logout}><Badge name="out" size={26} />Sign out</button>
            </aside>
            <div className="pane">
              {tab === 'ap' && <Appointments />}
              {tab === 'rt' && isDoc && <RatesEditor />}
              {tab === 'av' && isDoc && <Availability />}
              {tab === 'lg' && isDoc && <ActivityLog />}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
