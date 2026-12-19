
import { Link } from 'react-router-dom';

const QUICK_LINKS = [
  ['Home', '/'],
  ['Our Doctors', '/doctors'],
  ['Our Services', '/services'],
  ['Consultation Rates', '/rates'],
  ['Book Appointment', '/book'],
  ['Contact Us', '/contact'],
];

const SERVICES = [
  'Fever and Infections',
  'Diabetes and Thyroid',
  'Blood Pressure and Heart',
  'Stomach and Liver Care',
  'Health Check-ups',
  'Follow-up Care',
];

const ADDRESS =
  import.meta.env.VITE_CLINIC_ADDRESS ||
  'Lane, Street Number 8, Prem Nagar, Ramnagar, Roorkee, Sunhaira, Uttarakhand 247667';

const PHONE = import.meta.env.VITE_CLINIC_PHONE || '+910000000000';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="w">

        <div className="footer-grid">

          {/* Clinic information */}
          <div className="footer-about">
            <Link to="/" className="footer-brand">
              <img src="/logo.png" alt="XYZ Clinic" />
              <span>XYZ Clinic</span>
            </Link>

            <p>
              Your Health, Our Priority.
              Providing quality healthcare with
              care, compassion and commitment.
            </p>

            <p className="footer-tagline">
              Trusted Healthcare for You and Your Family.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-column">
            <h3>Quick Links</h3>
            <ul>
              {QUICK_LINKS.map(([label, path]) => (
                <li key={path}>
                  <Link to={path}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services */}
          <div className="footer-column">
            <h3>Our Services</h3>
            <ul>
              {SERVICES.map((service) => (
                <li key={service}>
                  <Link to="/services">{service}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact and Opening Hours */}
          <div className="footer-column footer-contact">
            <h3>Contact Us</h3>

            <p>
              <strong>Address:</strong>
              <br />
              XYZ Clinic, {ADDRESS}
            </p>

            <p>
              <strong>Phone:</strong>
              <br />
              <a href={`tel:${PHONE}`}>{PHONE}</a>
            </p>

            <a
              className="footer-whatsapp"
              href={`https://wa.me/${PHONE.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
            >
              Contact on WhatsApp
            </a>

            <h3 className="footer-hours-title">Opening Hours</h3>

            <div className="footer-hours">
              <div>
                <span>Monday – Saturday</span>
                <span>As per doctor availability</span>
              </div>

              <div>
                <span>Sunday</span>
                <span className="footer-closed">Closed</span>
              </div>
            </div>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} XYZ Clinic.
            All Rights Reserved.
          </p>

          <p>Your Health, Our Priority.</p>
        </div>

      </div>
    </footer>
  );
}
