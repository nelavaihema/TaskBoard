import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
export default function EmptyState({ message = 'No tasks found.' }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Plus size={20} />
      </div>
      <h3>{message}</h3>
      <p>Create your first task to get started.</p>
      <Link className="button primary" to="/tasks/new">
        Create task
      </Link>
    </div>
  );
}
