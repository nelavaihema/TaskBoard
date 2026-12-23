import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardStats from '../components/DashboardStats';
import TaskCard from '../components/TaskCard';
import Loader from '../components/Loader';
export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get('/tasks')
      .then(({ data }) => setTasks(data.tasks))
      .catch(() => toast.error('Could not load dashboard'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <Loader label="Preparing your dashboard" />;
  const counts = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'Pending').length,
    progress: tasks.filter((t) => t.status === 'In Progress').length,
    completed: tasks.filter((t) => t.status === 'Completed').length,
  };
  const upcoming = tasks
    .filter((t) => t.dueDate && t.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);
  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Dashboard</h2>
          <p className="muted">A clear view of what is happening next.</p>
        </div>
        <Link className="button primary" to="/tasks/new">
          <Plus size={17} />
          New task
        </Link>
      </div>
      <DashboardStats counts={counts} />
      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Activity</p>
              <h3>Recent tasks</h3>
            </div>
            <Link to="/tasks">
              View all <ArrowUpRight size={15} />
            </Link>
          </div>
          {tasks.length ? (
            tasks
              .slice(0, 3)
              .map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onComplete={() => {}}
                  onDelete={() => {}}
                />
              ))
          ) : (
            <p className="muted">No tasks yet. Start with one small step.</p>
          )}
        </div>
        <div className="panel upcoming">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Coming up</p>
              <h3>Upcoming due dates</h3>
            </div>
            <CalendarDays size={19} />
          </div>
          {upcoming.length ? (
            upcoming.map((task) => (
              <div className="upcoming-item" key={task._id}>
                <span className="date-chip">
                  {new Date(task.dueDate).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </span>
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.priority} priority</p>
                </div>
              </div>
            ))
          ) : (
            <p className="muted">Nothing due soon.</p>
          )}
        </div>
      </div>
    </section>
  );
}
