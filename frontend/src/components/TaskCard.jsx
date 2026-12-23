import { Link } from 'react-router-dom';
import { Check, Circle, Clock3, Pencil, Trash2 } from 'lucide-react';
const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No due date';
export default function TaskCard({ task, onComplete, onDelete }) {
  return (
    <article
      className={`task-card ${task.status === 'Completed' ? 'is-complete' : ''}`}
    >
      <div className="task-card-main">
        <div className="task-title-row">
          {task.status === 'Completed' ? (
            <Check className="complete-icon" size={19} />
          ) : (
            <Circle className="pending-icon" size={19} />
          )}
          <h3>{task.title}</h3>
        </div>
        <p>{task.description || 'No description added.'}</p>
        <div className="task-meta">
          <span
            className={`status status-${task.status.toLowerCase().replace(' ', '-')}`}
          >
            {task.status}
          </span>
          <span className={`priority priority-${task.priority.toLowerCase()}`}>
            {task.priority} priority
          </span>
          <span className="due">
            <Clock3 size={14} />
            {formatDate(task.dueDate)}
          </span>
        </div>
      </div>
      <div className="task-actions">
        <Link
          className="icon-button"
          to={`/tasks/edit/${task._id}`}
          aria-label="Edit task"
        >
          <Pencil size={16} />
        </Link>
        <button
          className="icon-button danger-icon"
          onClick={() => onDelete(task)}
          aria-label="Delete task"
        >
          <Trash2 size={16} />
        </button>
        {task.status !== 'Completed' && (
          <button
            className="complete-button"
            onClick={() => onComplete(task._id)}
          >
            Mark complete
          </button>
        )}
      </div>
    </article>
  );
}
