import { Users, Stethoscope, IndianRupee, Video, CalendarDays, MapPin, Phone, MessageCircle, Clock, List, User,
  LogOut, Thermometer, Droplet, HeartPulse, Pill, ClipboardCheck, RefreshCw } from 'lucide-react';

const ICONS = { users: Users, stethoscope: Stethoscope, rupee: IndianRupee, video: Video, calendar: CalendarDays,
  pin: MapPin, phone: Phone, chat: MessageCircle, clock: Clock, list: List, user: User, out: LogOut,
  therm: Thermometer, drop: Droplet, heart: HeartPulse, pill: Pill, clip: ClipboardCheck, refresh: RefreshCw };

// Every icon sits inside a circle (border-radius 50%) with the #8D9059 background.
export default function Badge({ name, size = 28 }) {
  const I = ICONS[name];
  return (
    <span className="badge" style={{ width: size, height: size }} aria-hidden="true">
      <I size={Math.round(size * 0.66)} strokeWidth={2} />
    </span>
  );
}
