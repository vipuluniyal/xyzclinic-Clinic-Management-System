import { Link, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Badge from './Badge.jsx';
import { useAuth } from '../AuthContext.jsx';


const NAV = [['doctors', 'Doctors', 'users'], ['services', 'Services', 'stethoscope'], ['rates', 'Rates', 'rupee'],
  ['online', 'Online', 'video'], ['contact', 'Contact', 'pin']];

export default function Header() {
  const { user } = useAuth();
   const [dxyzMode, setDxyzMode] = useState(
    () => localStorage.getItem('xyz-theme') === 'dxyz'
  );

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      dxyzMode ? 'dxyz' : 'light'
    );

    localStorage.setItem(
      'xyz-theme',
      dxyzMode ? 'dxyz' : 'light'
    );
  }, [dxyzMode]);
  return (
    <header className="hdr">
      <div className="w bar">
        <Link to="/" className="brand" aria-label="XYZ Clinic home">
          <img src="/xyz clinic logo.png" alt="XYZ Clinic logo" />
        </Link>
        <nav>
          {NAV.map(([id, label, icon]) => (
            <NavLink
  key={id}
  to={'/' + id}
  className={({ isActive }) => 'nl h public-nav' + (isActive ? ' on' : '')}
>
  <Badge name={icon} size={24} />
  {label}
</NavLink>
          ))}
          <Link to="/staff" className="nl">
            <Badge name="user" size={20} />
            {user ? <span className="who">{user.name}<small>{user.role === 'doctor' ? 'Doctor and admin' : 'Receptionist'}</small></span> : ' login'}
          </Link>
          {!user && (
            <Link to="/book" className="btn light sm"><Badge name="calendar" size={20} />Book now</Link>
          )}
          <button
  type="button"
  className="theme-toggle"
  onClick={() => setDxyzMode(prev => !prev)}
  aria-label={dxyzMode ? 'Switch to light mode' : 'Switch to dxyz mode'}
  title={dxyzMode ? 'Switch to light mode' : 'Switch to dxyz mode'}
>
  <i className={dxyzMode ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}></i>
</button>
        </nav>
      </div>
    </header>
  );
}
