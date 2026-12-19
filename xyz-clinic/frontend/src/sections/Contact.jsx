import Badge from '../components/Badge.jsx';

const ADDRESS = import.meta.env.VITE_CLINIC_ADDRESS || 'Lane, Street Number 8, Prem Nagar, Ramnagar, Roorkee, Sunhaira, Uttarakhand 247667';
const PHONE = import.meta.env.VITE_CLINIC_PHONE || '+910000000000';
const MAP = import.meta.env.VITE_MAP_EMBED_URL;

export default function Contact() {
  return (
    <section id="contact"><div className="w">
      <h2>Find us</h2>
      <p className="sub">XYZ Clinic, {ADDRESS}. 
        Mon–Sat, hours vary by doctor.</p>
      <div className="two">
        <div>
          <div className="row">
            <a className="btn" href={`tel:${PHONE}`}><Badge name="phone" size={26} />Call the clinic</a>
            <a className="btn outline" href={`https://wa.me/${PHONE.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><Badge name="chat" size={26} />WhatsApp</a>
          </div>
          <p className="mu">Phone: {PHONE}<br />Sunday closed. Emergencies: call the number above.</p>
        </div>
        {MAP
          ? <iframe className="map" title="Clinic location" src={"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3459.6747263871184!2d77.8716172!3d29.8736532!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390eb3fe6a1b6f15%3A0x3b593b2d32c115c3!2sArk%20clinic%20roorkee!5e0!3m2!1sen!2sin!4v1796997115975!5m2!1sen!2sin" } loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          : <div className="map ph">Set VITE_MAP_EMBED_URL in frontend/.env to show the Google Map here.</div>}
      </div>
    </div></section>
  );
}
