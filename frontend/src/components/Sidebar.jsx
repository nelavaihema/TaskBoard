import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListTodo, LogOut, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const leave = () => {
    logout();
    navigate('/login');
  };
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <span className="brand-mark">T</span>
        <span>TaskFlow</span>
        <button className="icon-button close-menu" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <p className="nav-label">Manage</p>
      <nav>
        <NavLink to="/dashboard" onClick={onClose}>
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>
        <NavLink to="/tasks" onClick={onClose}>
          <ListTodo size={18} />
          My tasks
        </NavLink>
      </nav>
      <NavLink className="new-task" to="/tasks/new" onClick={onClose}>
        <Plus size={18} />
        New task
      </NavLink>
      <button className="logout" onClick={leave}>
        <LogOut size={18} />
        Log out
      </button>
    </aside>
  );
}
