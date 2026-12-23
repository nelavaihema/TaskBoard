import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Navbar({ onMenu }) {
  const { user } = useAuth();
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
        <h1>Good morning, {user?.name?.split(' ')[0]}</h1>
      </div>
      <button className="icon-button" aria-label="Notifications">
        <Bell size={19} />
      </button>
    </header>
  );
}
