import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import TaskForm from '../components/TaskForm';
export default function CreateTask() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const submit = async (values) => {
    setSubmitting(true);
    try {
      await api.post('/tasks', values);
      toast.success('Task created');
      navigate('/tasks');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not create task');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <section className="form-page">
      <p className="eyebrow">New focus</p>
      <h2>Create a task</h2>
      <p className="muted">Give the next important thing a clear shape.</p>
      <TaskForm onSubmit={submit} submitting={submitting} />
    </section>
  );
}
