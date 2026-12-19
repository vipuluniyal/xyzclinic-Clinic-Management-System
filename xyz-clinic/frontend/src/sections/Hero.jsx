import { Link } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import { useAuth } from '../AuthContext.jsx';

const QUICK = [['doctors', 'Meet the doctors', 'Three physician consultants, one team.', 'users'],
  ['services', 'Our services', 'What we treat and offer.', 'stethoscope'],
  ['rates', 'Rate list', 'Clear fees before you visit.', 'rupee'],
  ['contact', 'Find the clinic', 'Address, phone and map.', 'pin']];

export default function Hero() {
  const { user } = useAuth();
  return (
    <div className="w hero" id="home">
      <img className="hero-art" src="/doctors.jpg" alt="" aria-hidden="true" />
      <h1>Three physicians. One clinic. Care you can book in a minute.</h1>
      <p>Dr. X, Dr. Y and Dr. Z see patients in the clinic. Choose your doctor, pick a time, and skip the phone calls.</p>
      <div className="row">
        {!user && <Link className="btn" to="/book"><Badge name="calendar" size={26} />Book an appointment</Link>}
        <Link className="btn outline" to="/contact"><Badge name="pin" size={26} />Find the clinic</Link>
      </div>
      <div className="grid ql">
        {QUICK.map(([to, t, d, i]) => (
          <Link key={to} to={'/' + to} className="card link">
            <h3><Badge name={i} size={30} />{t}</h3><p>{d}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
