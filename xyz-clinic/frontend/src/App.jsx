import { Routes, Route } from 'react-router-dom';
import PublicSite from './pages/PublicSite.jsx';
import StaffPortal from './staff/StaffPortal.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/staff" element={<StaffPortal />} />
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}
