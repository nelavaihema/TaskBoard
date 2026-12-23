import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import api from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskFilter from '../components/TaskFilter';
import TaskSearch from '../components/TaskSearch';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import ConfirmDialog from '../components/ConfirmDialog';
export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks', {
        params: { status: filter, search },
      });
      setTasks(data.tasks);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);
  useEffect(() => {
    const timer = setTimeout(load, 180);
    return () => clearTimeout(timer);
  }, [load]);
  const complete = async (id) => {
    try {
      const { data } = await api.patch(`/tasks/${id}/complete`);
      setTasks((items) =>
        items.map((task) => (task._id === id ? data.task : task))
      );
      toast.success('Task completed');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not update task');
    }
  };
  const remove = async () => {
    try {
      await api.delete(`/tasks/${selected._id}`);
      setTasks((items) => items.filter((task) => task._id !== selected._id));
      toast.success('Task deleted');
    } catch {
      toast.error('Could not delete task');
    } finally {
      setSelected(null);
    }
  };
  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your workspace</p>
          <h2>My tasks</h2>
          <p className="muted">Keep the important things moving.</p>
        </div>
        <Link className="button primary" to="/tasks/new">
          <Plus size={17} />
          New task
        </Link>
      </div>
      <div className="toolbar">
        <TaskSearch value={search} onChange={setSearch} />
        <TaskFilter value={filter} onChange={setFilter} />
      </div>
      {loading ? (
        <Loader label="Loading tasks" />
      ) : tasks.length ? (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onComplete={complete}
              onDelete={setSelected}
            />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
      <ConfirmDialog
        open={Boolean(selected)}
        title="Delete this task?"
        message="This action cannot be undone."
        onCancel={() => setSelected(null)}
        onConfirm={remove}
      />
    </section>
  );
}
