import { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
const defaults = {
  title: '',
  description: '',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '',
};
export default function TaskForm({
  initialValues = defaults,
  onSubmit,
  submitting,
  edit = false,
}) {
  const [form, setForm] = useState({
    ...defaults,
    ...initialValues,
    dueDate: initialValues.dueDate ? initialValues.dueDate.slice(0, 10) : '',
  });
  const [error, setError] = useState('');
  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return setError('Give your task a title.');
    if (form.title.length > 100)
      return setError('Title cannot exceed 100 characters.');
    if (form.description.length > 1000)
      return setError('Description cannot exceed 1000 characters.');
    setError('');
    await onSubmit({ ...form, title: form.title.trim() });
  };
  return (
    <form className="task-form" onSubmit={submit}>
      <div className="form-grid">
        <label className="field full">
          <span>Task title</span>
          <input
            name="title"
            value={form.title}
            onChange={change}
            placeholder="e.g. Prepare launch notes"
            maxLength="100"
            autoFocus
          />
        </label>
        <label className="field full">
          <span>
            Description <em>Optional</em>
          </span>
          <textarea
            name="description"
            value={form.description}
            onChange={change}
            placeholder="Add a little context for this task..."
            maxLength="1000"
            rows="5"
          />
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" value={form.status} onChange={change}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </label>
        <label className="field">
          <span>Priority</span>
          <select name="priority" value={form.priority} onChange={change}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <label className="field full">
          <span>
            Due date <em>Optional</em>
          </span>
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={change}
          />
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="form-footer">
        <Link to="/tasks" className="button ghost">
          <ArrowLeft size={17} />
          Cancel
        </Link>
        <button className="button primary" disabled={submitting}>
          <Save size={17} />
          {submitting ? 'Saving...' : edit ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
