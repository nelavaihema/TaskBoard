import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const greetingFor = (hour) => {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};
export default function Navbar({ onMenu }) {
  const { user } = useAuth();
  const greeting = greetingFor(new Date().getHours());
  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu"
        onClick={onMenu}
        aria-label="Open menu"
      >
        <Menu size={21} />
      </button>
      <div>
        <p className="eyebrow">Workspace / Today</p>
        <h1>
          {greeting}, {user?.name?.split(' ')[0]}
        </h1>
      </div>
      <button className="icon-button" aria-label="Notifications">
        <Bell size={19} />
      </button>
    </header>
  );
}
