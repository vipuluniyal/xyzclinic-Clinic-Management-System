import Badge from '../components/Badge.jsx';

const SERVICES = [
  ['therm', 'Fever and infections', 'Viral fever, typhoid, dengue, chest and urinary infections.'],
  ['drop', 'Diabetes and thyroid', 'Sugar control, monitoring and medicine adjustment.'],
  ['heart', 'Blood pressure and heart', 'BP checks, cholesterol, ECG and lifestyle advice.'],
  ['pill', 'Stomach and liver', 'Acidity, gas, jaundice and fatty liver care.'],
  ['clip', 'Health check-ups', 'Basic and full packages with a written report.'],
  ['refresh', 'Follow-up care', 'Reviews for long-term conditions, records kept together.'],
];

export default function Services() {
  return (
    <section id="services"><div className="w">
      <h2>Services</h2>
      <p className="sub">What we treat and what we offer.</p>
      <div className="grid">
        {SERVICES.map(([i, t, d]) => (
          <div className="card" key={t}><h3><Badge name={i} size={32} />{t}</h3><p>{d}</p></div>
        ))}
      </div>
    </div></section>
  );
}
