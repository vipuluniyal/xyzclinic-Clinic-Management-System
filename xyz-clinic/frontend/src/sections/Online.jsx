import { Link } from 'react-router-dom';

export default function Online() {
  return (
    <section id="online"><div className="w">
      <h2>Online consultation <span className="chip">Coming soon</span></h2>
      <p className="sub">Video consultations are coming soon. For now, please book a clinic visit or call us.</p>
      <Link className="btn" to="/book">Book a clinic visit</Link>
    </div></section>
  );
}
